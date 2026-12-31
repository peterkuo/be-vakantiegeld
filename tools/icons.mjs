// Belgium Vakantiegeld (Bedienden 92% & Arbeiders RJV) geometric emblem icon generator (180, 192, 512 PNG)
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

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n - 0.5;
      const ny = (y + 0.5) / n - 0.5;
      const adx = Math.abs(nx);
      const ady = Math.abs(ny);
      const dist = Math.hypot(nx, ny + 0.04);
      let color = 0x1e3a5f; // Deep Belgian navy background
      const inCard = adx <= 0.34 && ady <= 0.34;
      const inBorder = adx <= 0.37 && ady <= 0.37 && !inCard;
      const inTopBar = inCard && ny <= -0.18;
      const inSun = dist <= 0.14 && ny > -0.16;
      const inSunCore = dist <= 0.08 && ny > -0.16;
      const inAccentStripe = inCard && ny >= 0.24;
      if (inBorder) color = 0xf6f4ef; // warm ivory frame
      else if (inTopBar) color = 0xdc2626; // Belgian red calendar header
      else if (inAccentStripe) color = 0x111827; // Belgian black bottom stripe
      else if (inSunCore) color = 0xfef08a; // bright holiday gold core
      else if (inSun) color = 0xfacc15; // Belgian gold sun disc
      else if (inCard) color = 0xf8fafc; // clean paper card interior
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
