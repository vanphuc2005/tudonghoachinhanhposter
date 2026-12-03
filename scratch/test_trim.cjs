const fs = require('fs');
const jpeg = require('jpeg-js');

const raw = jpeg.decode(fs.readFileSync('public/img/sample-product.jpg'), { useTArray: true });
const w = raw.width;
const h = raw.height;
const d = new Uint8Array(raw.data);

// First remove background
function removeBg(d, w, h) {
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qStart = 0, qEnd = 0;
  function pushPixel(p) {
    if (!visited[p]) { visited[p] = 1; queue[qEnd++] = p; }
  }
  for (let x = 0; x < w; x++) { pushPixel(x); pushPixel((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { pushPixel(y * w); pushPixel(y * w + (w - 1)); }

  while (qStart < qEnd) {
    const p = queue[qStart++];
    const idx = p * 4;
    const r = d[idx], g = d[idx+1], b = d[idx+2];
    if (r > 236 && g > 236 && b > 236 && Math.max(r,g,b) - Math.min(r,g,b) <= 10) {
      d[idx + 3] = 0;
      const px = p % w, py = (p / w) | 0;
      if (px > 0) pushPixel(p - 1);
      if (px < w - 1) pushPixel(p + 1);
      if (py > 0) pushPixel(p - w);
      if (py < h - 1) pushPixel(p + w);
    }
  }
}
removeBg(d, w, h);

// Add a single speckle at (50, 950)
d[(950 * w + 50) * 4 + 3] = 255;

// Naive trim
let naiveMinY = h, naiveMaxY = 0;
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    if (d[(y * w + x) * 4 + 3] > 20) {
      if (y < naiveMinY) naiveMinY = y;
      if (y > naiveMaxY) naiveMaxY = y;
    }
  }
}

// Robust trim
const minOpaquePerRow = Math.max(3, Math.floor(w * 0.005));
let robustMinY = h, robustMaxY = 0;
for (let y = 0; y < h; y++) {
  let count = 0;
  for (let x = 0; x < w; x++) {
    if (d[(y * w + x) * 4 + 3] > 40) count++;
  }
  if (count >= minOpaquePerRow) {
    if (y < robustMinY) robustMinY = y;
    if (y > robustMaxY) robustMaxY = y;
  }
}
console.log('Naive trim maxY:', naiveMaxY);
console.log('Robust trim maxY:', robustMaxY);
console.log(`Difference (noise ignored): ${naiveMaxY - robustMaxY}px!`);
