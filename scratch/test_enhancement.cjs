const fs = require('fs');
const jpeg = require('jpeg-js');

const raw = jpeg.decode(fs.readFileSync('public/img/sample-product.jpg'), { useTArray: true });
const w = raw.width;
const h = raw.height;
const d = new Uint8Array(raw.data);

// Enhanced sharpness + micro-contrast
function enhanceProductSharpness(d, w, h, amount = 0.28, contrast = 1.05) {
  const copy = new Uint8Array(d);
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

        // 1. Unsharp mask
        let val = center * c4 - amount * (up + down + left + right);
        
        // 2. Micro-contrast boost: centered at 128
        val = 128 + (val - 128) * contrast;

        d[idx + c] = Math.min(255, Math.max(0, Math.round(val)));
      }
    }
  }
}

console.log('Testing enhanceProductSharpness...');
enhanceProductSharpness(d, w, h, 0.28, 1.05);
console.log('Finished without errors!');

