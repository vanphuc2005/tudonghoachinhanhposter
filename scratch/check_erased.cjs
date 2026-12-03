const fs = require('fs');
const jpeg = require('jpeg-js');
const raw = jpeg.decode(fs.readFileSync('public/img/sample-product.jpg'), { useTArray: true });
const w = raw.width, h = raw.height, d = raw.data;

let minX = w, maxX = 0, minY = h, maxY = 0;
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const idx = (y * w + x) * 4;
    if (d[idx] < 240 || d[idx+1] < 240 || d[idx+2] < 240) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
}
console.log('Product bounds with threshold <240:', { minX, maxX, minY, maxY });

// Check what happens with makeProductTransparent
const visited = new Uint8Array(w * h);
const queue = new Int32Array(w * h);
let qStart = 0;
let qEnd = 0;

function isLightBg(idx) {
  return d[idx] > 205 && d[idx + 1] > 205 && d[idx + 2] > 205 && d[idx + 3] > 0;
}

function pushPixel(p) {
  if (!visited[p]) {
    visited[p] = 1;
    queue[qEnd++] = p;
  }
}

for (let x = 0; x < w; x++) {
  pushPixel(x);
  pushPixel((h - 1) * w + x);
}
for (let y = 0; y < h; y++) {
  pushPixel(y * w);
  pushPixel(y * w + (w - 1));
}

while (qStart < qEnd) {
  const p = queue[qStart++];
  const pIdx = p * 4;
  if (isLightBg(pIdx)) {
    d[pIdx + 3] = 0;
    const px = p % w;
    const py = (p / w) | 0;
    if (px > 0) pushPixel(p - 1);
    if (px < w - 1) pushPixel(p + 1);
    if (py > 0) pushPixel(p - w);
    if (py < h - 1) pushPixel(p + w);
  }
}

// Now let's see which pixels of the product (x between minX and maxX, y between minY and maxY) were erased!
let erasedProductPixels = 0;
let details = [];
for (let y = minY; y <= maxY; y++) {
  for (let x = minX; x <= maxX; x++) {
    const idx = (y * w + x) * 4;
    // was not pure white in original (e.g. < 245) but got erased (alpha == 0)
    // we need to reload original to check
  }
}

// Let's re-decode original to compare
const orig = jpeg.decode(fs.readFileSync('public/img/sample-product.jpg'), { useTArray: true }).data;
for (let y = minY; y <= maxY; y++) {
  for (let x = minX; x <= maxX; x++) {
    const idx = (y * w + x) * 4;
    const r = orig[idx], g = orig[idx+1], b = orig[idx+2];
    if (d[idx + 3] === 0) { // was erased
      // was it part of the product?
      if (r < 248 || g < 248 || b < 248) {
        erasedProductPixels++;
        if (details.length < 20) {
          details.push({ x, y, r, g, b });
        }
      }
    }
  }
}

console.log(`Erased product pixels (r/g/b < 248 but alpha=0): ${erasedProductPixels}`);
console.log('Sample erased product pixels:', details.slice(0, 10));

