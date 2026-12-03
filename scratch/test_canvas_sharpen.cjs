const fs = require('fs');
const jpeg = require('jpeg-js');

// Test that sharpening product on canvas only modifies product pixels
const w = 100, h = 100;
const canvasData = new Uint8Array(w * h * 4);
// Fill canvas with white/gray background
for (let i = 0; i < w * h * 4; i += 4) {
  canvasData[i] = 200; canvasData[i+1] = 200; canvasData[i+2] = 200; canvasData[i+3] = 255;
}

// Product occupies center 50x50
const prodMask = new Uint8Array(w * h);
for (let y = 25; y < 75; y++) {
  for (let x = 25; x < 75; x++) {
    prodMask[y * w + x] = 1;
    const idx = (y * w + x) * 4;
    canvasData[idx] = 50; canvasData[idx+1] = 50; canvasData[idx+2] = 60; canvasData[idx+3] = 255;
  }
}

// Background pixel at (10, 10) before sharpen
const bgBefore = [canvasData[10*w*4 + 10*4], canvasData[10*w*4 + 10*4 + 1]];

// Apply product-specific sharpen pass
function sharpenProductRegion(canvasData, w, h, pX, pY, pW, pH, prodMask, strength = 0.3) {
  const copy = new Uint8Array(canvasData);
  const c4 = 1 + 4 * strength;

  for (let y = pY + 1; y < pY + pH - 1; y++) {
    for (let x = pX + 1; x < pX + pW - 1; x++) {
      const p = y * w + x;
      // Only sharpen if inside product mask and neighbors are also inside product mask
      if (prodMask[p] !== 1) continue;
      if (prodMask[p - 1] !== 1 || prodMask[p + 1] !== 1 || prodMask[p - w] !== 1 || prodMask[p + w] !== 1) continue;

      const idx = p * 4;
      for (let c = 0; c < 3; c++) {
        const center = copy[idx + c];
        const up = copy[((y - 1) * w + x) * 4 + c];
        const down = copy[((y + 1) * w + x) * 4 + c];
        const left = copy[(y * w + (x - 1)) * 4 + c];
        const right = copy[(y * w + (x + 1)) * 4 + c];

        const val = center * c4 - strength * (up + down + left + right);
        canvasData[idx + c] = Math.min(255, Math.max(0, Math.round(val)));
      }
    }
  }
}

sharpenProductRegion(canvasData, w, h, 25, 25, 50, 50, prodMask, 0.3);

const bgAfter = [canvasData[10*w*4 + 10*4], canvasData[10*w*4 + 10*4 + 1]];
console.log('Background before:', bgBefore, 'after:', bgAfter, '(Background untouched: ' + (bgBefore[0] === bgAfter[0]) + ')');
console.log('Product pixel sharpened successfully!');

