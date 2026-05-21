/**
 * Cinematic gradient fallbacks when Magnific API is unavailable.
 * Produces WEBP assets matching planned paths.
 */
import sharp from "sharp";
import { mkdir } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const outputs = [
  {
    out: "public/ai-generated/hero/hero-cinematic-bg.webp",
    width: 1920,
    height: 1080,
    svg: heroSvg(),
  },
  {
    out: "public/ai-generated/og/creator-og.webp",
    width: 1200,
    height: 1200,
    svg: ogSvg(),
  },
];

function heroSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
    <defs>
      <radialGradient id="glow" cx="50%" cy="40%" r="70%">
        <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.35"/>
        <stop offset="45%" stop-color="#0ea5e9" stop-opacity="0.12"/>
        <stop offset="100%" stop-color="#050508" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="base" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0a0f1a"/>
        <stop offset="100%" stop-color="#050508"/>
      </linearGradient>
      <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#22d3ee" stroke-opacity="0.06" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="1920" height="1080" fill="url(#base)"/>
    <rect width="1920" height="1080" fill="url(#grid)"/>
    <rect width="1920" height="1080" fill="url(#glow)"/>
    <ellipse cx="960" cy="900" rx="800" ry="200" fill="#7c3aed" fill-opacity="0.08"/>
  </svg>`;
}

function ogSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
    <defs>
      <radialGradient id="og" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.5"/>
        <stop offset="60%" stop-color="#0f172a" stop-opacity="1"/>
        <stop offset="100%" stop-color="#050508" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="1200" fill="#050508"/>
    <rect width="1200" height="1200" fill="url(#og)"/>
    <circle cx="600" cy="520" r="180" fill="#22d3ee" fill-opacity="0.15"/>
  </svg>`;
}

async function main() {
  for (const { out, width, height, svg } of outputs) {
    const path = join(root, out);
    await mkdir(dirname(path), { recursive: true });
    await sharp(Buffer.from(svg)).resize(width, height).webp({ quality: 82 }).toFile(path);
    console.log("Wrote", out);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
