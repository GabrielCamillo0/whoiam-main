/**
 * End-to-end Magnific Mystic test: create → poll → download → WebP optimize.
 * Requires MAGNIFIC_API_KEY (https://www.magnific.com/developers/dashboard/api-key)
 *
 * Usage:
 *   set MAGNIFIC_API_KEY=your_key   (Windows cmd)
 *   $env:MAGNIFIC_API_KEY="your_key" (PowerShell)
 *   node scripts/magnific-test.mjs
 */
import { mkdir, writeFile } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { spawn } from "child_process";

const API_BASE = "https://api.magnific.com";
const POLL_MS = 8000;
const MAX_POLLS = 30;

const apiKey = process.env.MAGNIFIC_API_KEY?.trim();
if (!apiKey) {
  console.error("Missing MAGNIFIC_API_KEY. Get one at https://www.magnific.com/developers/dashboard/api-key");
  process.exit(1);
}

const headers = {
  "Content-Type": "application/json",
  "x-magnific-api-key": apiKey,
};

const prompt =
  "Premium cinematic dark creator hub background, deep navy and black, soft cyan and blue glow, subtle grid, fog, ultra-clean, no text, no logos, no people, no faces";

const body = {
  prompt,
  model: "zen",
  engine: "magnific_illusio",
  resolution: "1k",
  aspect_ratio: "widescreen_16_9",
};

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers: { ...headers, ...options.headers } });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    const msg = json?.message ?? res.statusText;
    throw new Error(`HTTP ${res.status}: ${msg}`);
  }
  return json;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function downloadFile(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed ${res.status}: ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, buf);
}

function runOptimize(input, output, maxWidth = 1920) {
  return new Promise((resolve, reject) => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "..");
    const child = spawn(
      process.execPath,
      ["scripts/convert-to-webp.mjs", input, output, String(maxWidth)],
      { cwd: root, stdio: "inherit", shell: false }
    );
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`optimize exited ${code}`))));
  });
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rawDir = join(root, "public", "ai-generated", "_magnific-test");
const rawPath = join(rawDir, "mystic-raw.png");
const webpPath = join(rawDir, "mystic-test.webp");

console.log("1/4 create_image_mystic (POST /v1/ai/mystic)...");
const created = await api("/v1/ai/mystic", { method: "POST", body: JSON.stringify(body) });
const taskId = created?.data?.task_id;
if (!taskId) {
  console.error("Unexpected create response:", created);
  process.exit(1);
}
console.log("   task_id:", taskId);

console.log("2/4 poll get_mystic_task_status...");
let status = created?.data?.status;
let generated = created?.data?.generated ?? [];

for (let i = 0; i < MAX_POLLS; i++) {
  if (status === "COMPLETED" && generated?.length) break;
  if (status === "FAILED") {
    console.error("Task failed:", created);
    process.exit(1);
  }
  await sleep(POLL_MS);
  const polled = await api(`/v1/ai/mystic/${taskId}`);
  status = polled?.data?.status;
  generated = polled?.data?.generated ?? [];
  console.log(`   poll ${i + 1}: ${status}`, generated.length ? `(${generated.length} url(s))` : "");
}

if (!generated?.length) {
  console.error("Timed out or no image URLs. Last status:", status);
  process.exit(1);
}

const imageUrl = generated[0];
console.log("3/4 download →", rawPath);
await downloadFile(imageUrl, rawPath);

console.log("4/4 npm run optimize:images (convert-to-webp)...");
await runOptimize(rawPath, webpPath);
console.log("\nOK — pipeline complete:");
console.log("  raw:", rawPath);
console.log("  webp:", webpPath);
