const fs = require('fs');
const jpeg = require('jpeg-js');

const raw = jpeg.decode(fs.readFileSync('public/img/sample-product.jpg'), { useTArray: true });
const w = raw.width;
const h = raw.height;
const d = new Uint8Array(raw.data);

// Sharpen function for ImageData
function applySharpen(d, w, h, amount = 0.35) {
  const copy = new Uint8Array(d);
  // Unsharp mask kernel:
  // [  0, -amount,  0 ]
  // [ -amount, 1 + 4*amount, -amount ]
  // [  0, -amount,  0 ]
  const c4 = 1 + 4 * amount;
  
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      if (copy[idx + 3] === 0) continue; // transparent pixel

      for (let c = 0; c < 3; c++) {
        const center = copy[idx + c];
        const up = copy[((y - 1) * w + x) * 4 + c];
        const down = copy[((y + 1) * w + x) * 4 + c];
        const left = copy[(y * w + (x - 1)) * 4 + c];
        const right = copy[(y * w + (x + 1)) * 4 + c];

        const val = center * c4 - amount * (up + down + left + right);
        d[idx + c] = Math.min(255, Math.max(0, Math.round(val)));
      }
    }
  }
}

console.log('Original pixel at (500, 500):', d.slice(500 * w * 4 + 500 * 4, 500 * w * 4 + 500 * 4 + 4));
applySharpen(d, w, h, 0.35);
console.log('Sharpened pixel at (500, 500):', d.slice(500 * w * 4 + 500 * 4, 500 * w * 4 + 500 * 4 + 4));
console.log('Sharpen applied successfully!');

