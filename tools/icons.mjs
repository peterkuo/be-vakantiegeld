// Custom Belgian Double Holiday Pay icon: sage-green badge with 85%+7% dual bars and warm gold sun arc.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.max(x0 + r, Math.min(x1 - r, x));
  const cy = Math.max(y0 + r, Math.min(y1 - r, y));
  return Math.hypot(x - cx, y - cy) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      // Warm gold sun disc + dual 85% / 7% holiday pay bars + net payout bar
      const sun = Math.hypot(nx - 0.68, ny - 0.30) <= 0.11;
      const barTop = inRoundedRect(nx, ny, 0.20, 0.44, 0.72, 0.54, 0.03);
      const barChip = inRoundedRect(nx, ny, 0.75, 0.44, 0.82, 0.54, 0.03);
      const barBottom = inRoundedRect(nx, ny, 0.20, 0.63, 0.62, 0.73, 0.03);
      let color = 0x345747;
      if (sun || barChip) color = 0xd9a85f;
      else if (barTop || barBottom) color = 0xf5f3ec;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
