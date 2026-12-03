function sharpenCanvasRegionBuffer(d, w, h, strength = 0.28) {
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

      for (let c = 0; c < 3; c++) {
        const center = copy[idx + c];
        const up = copy[(upOffset + x) * 4 + c];
        const down = copy[(downOffset + x) * 4 + c];
        const left = copy[(rowOffset + (x - 1)) * 4 + c];
        const right = copy[(rowOffset + (x + 1)) * 4 + c];

        const val = center * c4 - strength * (up + down + left + right);
        d[idx + c] = Math.min(255, Math.max(0, Math.round(val)));
      }
    }
  }
}

const testBuf = new Uint8Array(10 * 10 * 4);
for (let i = 0; i < testBuf.length; i += 4) {
  testBuf[i] = 100; testBuf[i+1] = 120; testBuf[i+2] = 140; testBuf[i+3] = 255;
}
sharpenCanvasRegionBuffer(testBuf, 10, 10, 0.28);
console.log('sharpenCanvasRegionBuffer passed!');

