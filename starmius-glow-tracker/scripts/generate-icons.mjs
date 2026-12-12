// Regenerates every raster icon from the two SVG sources in public/icons/.
// Run from the app folder:  node scripts/generate-icons.mjs
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";

const any = readFileSync("public/icons/icon.svg");
const maskable = readFileSync("public/icons/icon-maskable.svg");
const png = (svg, size) => sharp(svg, { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

// PWA icons (Android home screen, install prompt, splash)
writeFileSync("public/icons/icon-192.png", await png(any, 192));
writeFileSync("public/icons/icon-512.png", await png(any, 512));
writeFileSync("public/icons/icon-maskable-512.png", await png(maskable, 512));

// iOS home screen icon: iOS rounds the corners itself, so it must be full-bleed and opaque.
writeFileSync("app/apple-icon.png", await png(maskable, 180));

// favicon.ico: 16, 32 and 48px PNG frames in one ICO container.
const sizes = [16, 32, 48];
const frames = await Promise.all(sizes.map((s) => png(any, s)));
const head = Buffer.alloc(6); head.writeUInt16LE(1, 2); head.writeUInt16LE(frames.length, 4);
let offset = 6 + 16 * frames.length;
const dir = frames.map((f, i) => { const e = Buffer.alloc(16); e[0] = sizes[i]; e[1] = sizes[i]; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(f.length, 8); e.writeUInt32LE(offset, 12); offset += f.length; return e; });
writeFileSync("app/favicon.ico", Buffer.concat([head, ...dir, ...frames]));
console.log("icons written");
