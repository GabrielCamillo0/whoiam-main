/**
 * Batch-convert raw Magnific downloads to optimized WEBP.
 * Usage: node scripts/convert-to-webp.mjs <input> <output> [maxWidth]
 */
import sharp from "sharp";
import { argv } from "process";

const [, , input, output, maxWidthArg] = argv;
if (!input || !output) {
  console.error("Usage: node scripts/convert-to-webp.mjs <input> <output> [maxWidth]");
  process.exit(1);
}

const maxWidth = maxWidthArg ? parseInt(maxWidthArg, 10) : 1920;

await sharp(input)
  .resize({ width: maxWidth, withoutEnlargement: true })
  .webp({ quality: 82 })
  .toFile(output);

console.log("Converted", input, "->", output);
