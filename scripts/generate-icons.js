/**
 * Generates PWA icon PNGs in public/icons/ for sizes:
 * 72, 96, 128, 144, 152, 192, 384, 512
 *
 * Creates a simple navy (#1a2744) background with a white tablet icon.
 * Run with: node scripts/generate-icons.js
 */

const { createCanvas } = require("canvas");
const fs = require("fs");
const path = require("path");

const SIZES = [72, 96, 128, 144, 152, 192, 384, 512];
const OUT_DIR = path.join(__dirname, "../public/icons");

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

for (const size of SIZES) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = "#1a2744";
  // Rounded rect
  const r = size * 0.22;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(size - r, 0);
  ctx.quadraticCurveTo(size, 0, size, r);
  ctx.lineTo(size, size - r);
  ctx.quadraticCurveTo(size, size, size - r, size);
  ctx.lineTo(r, size);
  ctx.quadraticCurveTo(0, size, 0, size - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fill();

  // Tablet icon (simplified)
  const pad = size * 0.22;
  const tw = size - pad * 2;
  const th = tw * 1.4;
  const tx = pad;
  const ty = (size - th) / 2;
  const tr = tw * 0.12;

  ctx.fillStyle = "#f5a623"; // amber accent
  ctx.beginPath();
  ctx.moveTo(tx + tr, ty);
  ctx.lineTo(tx + tw - tr, ty);
  ctx.quadraticCurveTo(tx + tw, ty, tx + tw, ty + tr);
  ctx.lineTo(tx + tw, ty + th - tr);
  ctx.quadraticCurveTo(tx + tw, ty + th, tx + tw - tr, ty + th);
  ctx.lineTo(tx + tr, ty + th);
  ctx.quadraticCurveTo(tx, ty + th, tx, ty + th - tr);
  ctx.lineTo(tx, ty + tr);
  ctx.quadraticCurveTo(tx, ty, tx + tr, ty);
  ctx.closePath();
  ctx.fill();

  // Inner screen
  ctx.fillStyle = "#1a2744";
  const sp = tw * 0.1;
  ctx.fillRect(tx + sp, ty + sp, tw - sp * 2, th - sp * 2 - tw * 0.15);

  // Home button dot
  ctx.fillStyle = "#f5a623";
  ctx.beginPath();
  ctx.arc(tx + tw / 2, ty + th - tw * 0.1, tw * 0.06, 0, Math.PI * 2);
  ctx.fill();

  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(path.join(OUT_DIR, `${size}.png`), buffer);
  console.log(`✓ ${size}.png`);
}

console.log("Icons generated in public/icons/");
