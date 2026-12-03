const fs = require('fs');
const jpeg = require('jpeg-js');

const jpegData = fs.readFileSync('public/img/sample-product.jpg');
const rawData = jpeg.decode(jpegData, { useTArray: true });
const w = rawData.width;
const h = rawData.height;
const d = rawData.data;

console.log(`Image size: ${w}x${h}`);

// Check corners
const corners = [
  { name: 'top-left', idx: 0 },
  { name: 'top-right', idx: (w - 1) * 4 },
  { name: 'bottom-left', idx: (w * (h - 1)) * 4 },
  { name: 'bottom-right', idx: (w * h - 1) * 4 }
];

corners.forEach(c => {
  console.log(`${c.name}: R=${d[c.idx]}, G=${d[c.idx+1]}, B=${d[c.idx+2]}, A=${d[c.idx+3]}`);
});

// Run original makeProductTransparent flood fill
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

let erasedCount = 0;
while (qStart < qEnd) {
  const p = queue[qStart++];
  const pIdx = p * 4;
  if (isLightBg(pIdx)) {
    d[pIdx + 3] = 0;
    erasedCount++;
    const px = p % w;
    const py = (p / w) | 0;
    if (px > 0) pushPixel(p - 1);
    if (px < w - 1) pushPixel(p + 1);
    if (py > 0) pushPixel(p - w);
    if (py < h - 1) pushPixel(p + w);
  }
}

console.log(`Total erased pixels: ${erasedCount} / ${w * h} (${(erasedCount / (w * h) * 100).toFixed(2)}%)`);

// Let's check the area where the metal bracket is (left of the graphics card)
// Let's inspect columns x from 100 to 350, y from 300 to 700
let erasedInBracket = 0;
let opaqueInBracket = 0;
for (let y = 350; y < 700; y++) {
  for (let x = 120; x < 280; x++) {
    const idx = (y * w + x) * 4;
    if (d[idx + 3] === 0) erasedInBracket++;
    else opaqueInBracket++;
  }
}
console.log(`In bracket region (x: 120-280, y: 350-700): erased = ${erasedInBracket}, opaque = ${opaqueInBracket}`);

