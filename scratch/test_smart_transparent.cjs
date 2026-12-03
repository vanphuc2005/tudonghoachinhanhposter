const fs = require('fs');
const jpeg = require('jpeg-js');

// Load sample-product.jpg
const origData = fs.readFileSync('public/img/sample-product.jpg');
const raw = jpeg.decode(origData, { useTArray: true });
const w = raw.width;
const h = raw.height;
const d = new Uint8Array(raw.data); // copy

console.log(`Testing on image: ${w}x${h}`);

function smartTransparent(d, w, h) {
  // 1. Sample 4 corners and borders to detect background color
  const samplePoints = [];
  // Sample along all 4 borders
  for (let x = 0; x < w; x += Math.max(1, Math.floor(w / 40))) {
    samplePoints.push(x * 4); // top
    samplePoints.push(((h - 1) * w + x) * 4); // bottom
  }
  for (let y = 0; y < h; y += Math.max(1, Math.floor(h / 40))) {
    samplePoints.push((y * w) * 4); // left
    samplePoints.push((y * w + (w - 1)) * 4); // right
  }

  // Calculate median / average of brightest border pixels
  let sumR = 0, sumG = 0, sumB = 0, count = 0;
  for (const idx of samplePoints) {
    const r = d[idx], g = d[idx+1], b = d[idx+2], a = d[idx+3];
    if (a > 50 && r > 220 && g > 220 && b > 220) {
      sumR += r; sumG += g; sumB += b;
      count++;
    }
  }

  if (count < samplePoints.length * 0.4) {
    console.log('Background is not predominantly white/light studio background. Keeping image as-is.');
    return;
  }

  const bgR = sumR / count;
  const bgG = sumG / count;
  const bgB = sumB / count;
  console.log(`Detected background color: R=${bgR.toFixed(1)}, G=${bgG.toFixed(1)}, B=${bgB.toFixed(1)}`);

  // Flood-fill with strict color distance from background + edge gradient barrier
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

  // Seed with 4 outer borders
  for (let x = 0; x < w; x++) {
    pushPixel(x);
    pushPixel((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    pushPixel(y * w);
    pushPixel(y * w + (w - 1));
  }

  // A pixel is background if:
  // 1. It is very close to the true background color (Euclidean distance < 25)
  // 2. Its saturation is near 0
  // 3. Minimum brightness is high (e.g. R, G, B all > 235)
  const maxColorDist = 26; // strict distance from detected white bg
  const minBrightness = 236; // never treat anything < 236 as pure background!

  function isBackgroundPixel(idx) {
    const r = d[idx], g = d[idx+1], b = d[idx+2], a = d[idx+3];
    if (a === 0) return true;
    if (r < minBrightness || g < minBrightness || b < minBrightness) return false;
    // Saturation check
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    if (maxC - minC > 12) return false; // has noticeable color tint

    // Distance to sampled bg
    const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
    return dist <= maxColorDist;
  }

  const bgMask = new Uint8Array(w * h);

  while (qStart < qEnd) {
    const p = queue[qStart++];
    const pIdx = p * 4;

    if (isBackgroundPixel(pIdx)) {
      bgMask[p] = 1;
      const px = p % w;
      const py = (p / w) | 0;

      // Check neighbors
      if (px > 0) pushPixel(p - 1);
      if (px < w - 1) pushPixel(p + 1);
      if (py > 0) pushPixel(p - w);
      if (py < h - 1) pushPixel(p + w);
    }
  }

  // Apply transparency with edge antialiasing
  let erasedCount = 0;
  for (let i = 0; i < w * h; i++) {
    if (bgMask[i] === 1) {
      d[i * 4 + 3] = 0;
      erasedCount++;
    }
  }

  console.log(`Erased pixels with smart background removal: ${erasedCount} / ${w * h} (${(erasedCount / (w * h) * 100).toFixed(2)}%)`);

  // Check bracket region preservation
  const orig = raw.data;
  let bracketPreserved = 0;
  let bracketTotal = 0;
  for (let y = 300; y <= 800; y++) {
    for (let x = 40; x <= 160; x++) {
      const idx = (y * w + x) * 4;
      const r = orig[idx], g = orig[idx+1], b = orig[idx+2];
      // Product pixel in bracket (not pure white)
      if (r < 245 || g < 245 || b < 245) {
        bracketTotal++;
        if (d[idx + 3] > 0) bracketPreserved++;
      }
    }
  }
  console.log(`Bracket product pixels: preserved ${bracketPreserved} / ${bracketTotal} (${(bracketPreserved / bracketTotal * 100).toFixed(2)}%)`);
}

smartTransparent(d, w, h);

