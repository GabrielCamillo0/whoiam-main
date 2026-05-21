/**
 * Generate pending Magnific assets: hero + OG → WEBP
 * Requires MAGNIFIC_API_KEY in environment.
 */
import { mkdir, writeFile } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { spawn } from "child_process";

const API_BASE = "https://api.magnific.com";
const POLL_MS = 8000;
const MAX_POLLS = 40;

const apiKey = process.env.MAGNIFIC_API_KEY?.trim();
if (!apiKey) {
  console.error("Missing MAGNIFIC_API_KEY");
  process.exit(1);
}

const headers = {
  "Content-Type": "application/json",
  "x-magnific-api-key": apiKey,
};

const BASE_PROMPT =
  "Premium cinematic dark creator-founder identity, black and deep navy environment, soft blue and cyan glow, futuristic clean atmosphere, subtle grid, internet culture aesthetic, AI builder energy, premium editorial lighting, no text, no logos, no people, no stock photo look";

const jobs = [
  {
    name: "hero",
    aspect_ratio: "widescreen_16_9",
    resolution: "2k",
    prompt: BASE_PROMPT + ", wide empty composition for text overlay",
    raw: "public/ai-generated/_raw/hero.png",
    webp: "public/ai-generated/hero/hero-cinematic-bg.webp",
    maxWidth: 1920,
  },
  {
    name: "og",
    aspect_ratio: "square_1_1",
    resolution: "2k",
    prompt: BASE_PROMPT + ", stronger center glow for social preview crop",
    raw: "public/ai-generated/_raw/og.png",
    webp: "public/ai-generated/og/creator-og.webp",
    maxWidth: 1200,
  },
];

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${json?.message ?? text}`);
  return json;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function downloadFile(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, buf);
}

function runOptimize(input, output, maxWidth) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      ["scripts/convert-to-webp.mjs", input, output, String(maxWidth)],
      { cwd: root, stdio: "inherit" }
    );
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`webp exit ${code}`))));
  });
}

async function generateOne(job, root) {
  console.log(`\n=== ${job.name} ===`);
  const body = {
    prompt: job.prompt,
    model: "zen",
    engine: "magnific_illusio",
    resolution: job.resolution,
    aspect_ratio: job.aspect_ratio,
  };

  const created = await api("/v1/ai/mystic", { method: "POST", body: JSON.stringify(body) });
  const taskId = created?.data?.task_id;
  if (!taskId) throw new Error("No task_id: " + JSON.stringify(created));

  let status = created?.data?.status;
  let generated = created?.data?.generated ?? [];

  for (let i = 0; i < MAX_POLLS; i++) {
    if (status === "COMPLETED" && generated?.length) break;
    if (status === "FAILED") throw new Error("Task failed");
    await sleep(POLL_MS);
    const polled = await api(`/v1/ai/mystic/${taskId}`);
    status = polled?.data?.status;
    generated = polled?.data?.generated ?? [];
    console.log(`  poll ${i + 1}: ${status}`);
  }

  if (!generated?.length) throw new Error(`Timeout: ${job.name}`);

  const rawPath = join(root, job.raw);
  const webpPath = join(root, job.webp);
  await downloadFile(generated[0], rawPath);
  console.log(`  raw: ${job.raw}`);
  await runOptimize(rawPath, webpPath, job.maxWidth);
  console.log(`  webp: ${job.webp}`);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
for (const job of jobs) {
  await generateOne(job, root);
}
console.log("\nAll assets generated.");
