const fs = require('fs');
const jpeg = require('jpeg-js');

const raw = jpeg.decode(fs.readFileSync('public/img/sample-product.jpg'), { useTArray: true });
const w = raw.width;
const h = raw.height;
const d = new Uint8Array(raw.data);
const orig = raw.data;

console.log(`Testing complete fix on: ${w}x${h}`);

function smartMakeProductTransparent(d, w, h) {
  // 1. Check if already transparent PNG
  let transparentCorners = 0;
  const corners = [0, (w - 1) * 4, (w * (h - 1)) * 4, (w * h - 1) * 4];
  for (const idx of corners) {
    if (d[idx + 3] === 0) transparentCorners++;
  }
  if (transparentCorners >= 2) {
    console.log('Image already has transparent background. Skipping removal.');
    return;
  }

  // 2. Sample 4 outer borders to detect background color
  const samplePoints = [];
  const stepX = Math.max(1, Math.floor(w / 60));
  const stepY = Math.max(1, Math.floor(h / 60));
  for (let x = 0; x < w; x += stepX) {
    samplePoints.push(x * 4);
    samplePoints.push(((h - 1) * w + x) * 4);
  }
  for (let y = 0; y < h; y += stepY) {
    samplePoints.push((y * w) * 4);
    samplePoints.push((y * w + (w - 1)) * 4);
  }

  let sumR = 0, sumG = 0, sumB = 0, count = 0;
  for (const idx of samplePoints) {
    const r = d[idx], g = d[idx+1], b = d[idx+2], a = d[idx+3];
    if (a > 50 && r > 215 && g > 215 && b > 215) {
      sumR += r; sumG += g; sumB += b;
      count++;
    }
  }

  // If background is not light/white studio, don't remove to prevent damage
  if (count < samplePoints.length * 0.4) {
    console.log('Not a studio light background. Preserving full image.');
    return;
  }

  const bgR = sumR / count;
  const bgG = sumG / count;
  const bgB = sumB / count;
  console.log(`Detected background color: (${bgR.toFixed(1)}, ${bgG.toFixed(1)}, ${bgB.toFixed(1)})`);

  // Flood-fill queue
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qStart = 0;
  let qEnd = 0;

  function pushPixel(p) {
    if (!visited[p]) {
      visited[p] = 1;
      queue[qEnd++] = p;
    }
  }

  for (let x = 0; x < w; x++) { pushPixel(x); pushPixel((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { pushPixel(y * w); pushPixel(y * w + (w - 1)); }

  // Strict criteria for white background:
  // - Brightness must be close to pure white (minimum 236 per channel)
  // - Euclidean distance from sampled background <= 24
  // - Low saturation: max(r,g,b) - min(r,g,b) <= 10
  const maxColorDist = 24;
  const minBrightness = 236;

  function isBg(idx) {
    const r = d[idx], g = d[idx+1], b = d[idx+2], a = d[idx+3];
    if (a === 0) return true;
    if (r < minBrightness || g < minBrightness || b < minBrightness) return false;
    if (Math.max(r, g, b) - Math.min(r, g, b) > 10) return false;
    const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
    return dist <= maxColorDist;
  }

  const bgMask = new Uint8Array(w * h);

  while (qStart < qEnd) {
    const p = queue[qStart++];
    const pIdx = p * 4;

    if (isBg(pIdx)) {
      bgMask[p] = 1;
      const px = p % w;
      const py = (p / w) | 0;

      if (px > 0) pushPixel(p - 1);
      if (px < w - 1) pushPixel(p + 1);
      if (py > 0) pushPixel(p - w);
      if (py < h - 1) pushPixel(p + w);
    }
  }

  // 3. Morphological cleanup: remove disconnected noise & feather edges
  let erasedCount = 0;
  for (let i = 0; i < w * h; i++) {
    if (bgMask[i] === 1) {
      d[i * 4 + 3] = 0;
      erasedCount++;
    }
  }

  // Feather 1px boundary
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (bgMask[p] === 0) { // product pixel
        // check if neighbor is background
        const isEdge = (bgMask[p-1] === 1 || bgMask[p+1] === 1 || bgMask[p-w] === 1 || bgMask[p+w] === 1);
        if (isEdge) {
          const idx = p * 4;
          const r = d[idx], g = d[idx+1], b = d[idx+2];
          const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
          if (dist < 40) {
            d[idx + 3] = Math.min(255, Math.max(80, Math.round((dist / 40) * 255)));
          }
        }
      }
    }
  }

  console.log(`Erased: ${erasedCount} / ${w * h} (${(erasedCount / (w * h) * 100).toFixed(2)}%)`);
}

smartMakeProductTransparent(d, w, h);

// Check bracket preservation
let bracketPreserved = 0;
let bracketTotal = 0;
for (let y = 300; y <= 800; y++) {
  for (let x = 40; x <= 160; x++) {
    const idx = (y * w + x) * 4;
    const r = orig[idx], g = orig[idx+1], b = orig[idx+2];
    if (r < 245 || g < 245 || b < 245) {
      bracketTotal++;
      if (d[idx + 3] > 0) bracketPreserved++;
    }
  }
}
console.log(`Bracket preservation rate: ${bracketPreserved} / ${bracketTotal} (${(bracketPreserved / bracketTotal * 100).toFixed(2)}%)`);

