// Rasterizes src/assets/avatar.svg to public/avatar.webp for the h-card u-photo
// (Backporch rejects SVG avatars). Re-run after changing the SVG: `pnpm avatar`.
import { readFileSync } from "node:fs";
import sharp from "sharp";

// Original artwork background (removed from the SVG so it sits in the gel ring).
const background = "#229fc2";
const svg = readFileSync("src/assets/avatar.svg");

await sharp(svg, { density: 72 })
	.resize(512, 512)
	.flatten({ background })
	.webp({ quality: 90 })
	.toFile("public/avatar.webp");

console.log("wrote public/avatar.webp");
