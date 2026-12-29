// Derive web assets from the official GVC logo (public/assets/brand/gvc-logo-original.jpeg).
// - gvc-logo.png      : full lockup, white margins trimmed, white background kept
// - gvc-emblem.png    : circular emblem only, square, white background
// - favicon-192.png   : emblem for favicons / app icons
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'public/assets/brand/gvc-logo-original.jpeg');
const out = (name) => path.join(root, 'public/assets/brand', name);

const meta = await sharp(src).metadata();
const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, C = info.channels;
console.log('source', meta.width, 'x', meta.height, 'format', meta.format);

const isInk = (x, y) => {
  const i = (y * W + x) * C;
  return data[i] < 232 || data[i + 1] < 232 || data[i + 2] < 232;
};

// Row occupancy to split the artwork into bands (emblem, GLOBAL, VOLUNTEERS CORPS)
const rows = [];
for (let y = 0; y < H; y++) {
  let n = 0;
  for (let x = 0; x < W; x++) if (isInk(x, y)) n++;
  rows.push(n);
}
const bands = [];
let start = -1;
for (let y = 0; y < H; y++) {
  if (rows[y] > 2 && start < 0) start = y;
  if ((rows[y] <= 2 || y === H - 1) && start >= 0) { bands.push([start, y - 1]); start = -1; }
}
console.log('bands', JSON.stringify(bands));

function bounds(x0, y0, x1, y1) {
  let minX = x1, maxX = x0, minY = y1, maxY = y0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (isInk(x, y)) {
    if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  return { minX, maxX, minY, maxY };
}

// Emblem = top band (largest band above the text)
const emblemBand = bands[0];
const eb = bounds(0, emblemBand[0], W - 1, emblemBand[1]);
const ew = eb.maxX - eb.minX + 1, eh = eb.maxY - eb.minY + 1;
const side = Math.max(ew, eh) + 24;
const cx = (eb.minX + eb.maxX) / 2, cy = (eb.minY + eb.maxY) / 2;
let left = Math.round(cx - side / 2), top = Math.round(cy - side / 2);
left = Math.max(0, Math.min(left, W - side)); top = Math.max(0, Math.min(top, H - side));
console.log('emblem bounds', eb, 'w', ew, 'h', eh, 'crop', { left, top, size: side });

const logoTmp = path.join(root, 'public/assets/brand/.logo-tmp.png');
await sharp(src).trim({ threshold: 12 }).png({ compressionLevel: 9 }).toFile(logoTmp);
const trimmed = await sharp(logoTmp).metadata();
await sharp(logoTmp).toFile(out('gvc-logo.png'));
const emblem = await sharp(src).extract({ left, top, width: side, height: side }).png({ compressionLevel: 9 }).toBuffer();
await sharp(emblem).resize(512, 512, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(out('gvc-emblem.png'));
await sharp(emblem).resize(192, 192, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(out('favicon-192.png'));
await sharp(emblem).resize(48, 48, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(out('favicon-48.png'));
await sharp(emblem).resize(180, 180, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toFile(out('apple-touch-icon.png'));
console.log('full logo trimmed:', trimmed.width, 'x', trimmed.height);
