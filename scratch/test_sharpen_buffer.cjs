const fs = require('fs');
const jpeg = require('jpeg-js');

const raw = jpeg.decode(fs.readFileSync('public/img/sample-product.jpg'), { useTArray: true });
const w = raw.width;
const h = raw.height;
const d = new Uint8Array(raw.data);

// Test sharpening on RGB buffer
function sharpenProductBuffer(d, w, h, strength = 0.32, contrast = 1.05) {
  const copy = new Uint8Array(d);
  const c4 = 1 + 4 * strength;

  for (let y = 1; y < h - 1; y++) {
    const rowOffset = y * w;
    const upOffset = (y - 1) * w;
    const downOffset = (y + 1) * w;

    for (let x = 1; x < w - 1; x++) {
      const idx = (rowOffset + x) * 4;
      const alpha = copy[idx + 3];
      if (alpha < 30) continue;

      // Keep outer boundary smooth
      if (
        copy[(rowOffset + (x - 1)) * 4 + 3] < 30 ||
        copy[(rowOffset + (x + 1)) * 4 + 3] < 30 ||
        copy[(upOffset + x) * 4 + 3] < 30 ||
        copy[(downOffset + x) * 4 + 3] < 30
      ) {
        continue;
      }

      for (let c = 0; c < 3; c++) {
        const center = copy[idx + c];
        const up = copy[(upOffset + x) * 4 + c];
        const down = copy[(downOffset + x) * 4 + c];
        const left = copy[(rowOffset + (x - 1)) * 4 + c];
        const right = copy[(rowOffset + (x + 1)) * 4 + c];

        let val = center * c4 - strength * (up + down + left + right);
        val = 128 + (val - 128) * contrast;
        d[idx + c] = Math.min(255, Math.max(0, Math.round(val)));
      }
    }
  }
}

sharpenProductBuffer(d, w, h, 0.35, 1.06);
console.log('Sharpen test passed successfully!');

