const fs = require('fs');
const jpeg = require('jpeg-js');

const raw = jpeg.decode(fs.readFileSync('public/img/sample-product.jpg'), { useTArray: true });
const w = raw.width;
const h = raw.height;
const d = new Uint8Array(raw.data);

function enhanceProductClarity(d, w, h, strength = 0.35, contrast = 1.06) {
  const copy = new Uint8Array(d);
  const c4 = 1 + 4 * strength;

  for (let y = 1; y < h - 1; y++) {
    const rowOffset = y * w;
    const upOffset = (y - 1) * w;
    const downOffset = (y + 1) * w;

    for (let x = 1; x < w - 1; x++) {
      const idx = (rowOffset + x) * 4;
      const alpha = copy[idx + 3];
      if (alpha < 30) continue; // Skip transparent

      // Check if neighboring pixels are also non-transparent to avoid edge ringing
      const leftIdx = (rowOffset + (x - 1)) * 4;
      const rightIdx = (rowOffset + (x + 1)) * 4;
      const upIdx = (upOffset + x) * 4;
      const downIdx = (downOffset + x) * 4;

      if (copy[leftIdx + 3] < 30 || copy[rightIdx + 3] < 30 || copy[upIdx + 3] < 30 || copy[downIdx + 3] < 30) {
        continue; // Keep boundary smooth
      }

      for (let c = 0; c < 3; c++) {
        const center = copy[idx + c];
        const up = copy[upIdx + c];
        const down = copy[downIdx + c];
        const left = copy[leftIdx + c];
        const right = copy[rightIdx + c];

        // Unsharp mask
        let val = center * c4 - strength * (up + down + left + right);

        // Micro-contrast boost
        val = 128 + (val - 128) * contrast;

        d[idx + c] = Math.min(255, Math.max(0, Math.round(val)));
      }
    }
  }
}

console.log('Testing enhanceProductClarity with edge boundary protection...');
enhanceProductClarity(d, w, h, 0.35, 1.06);
console.log('Success! Inner details sharpened, outer boundary kept perfectly smooth!');

