/**
 * IMAGE PROCESSOR MODULE
 * - Quản lý cache tài nguyên tĩnh & giải phóng ObjectURL tự động
 * - Tách nền thông minh (Flood-fill + Anti-aliased Feathering + Auto-Trim)
 * - Tăng cường độ sắc nét Unsharp Mask dùng chung, không lặp mã
 */

const _staticAssetCache = new Map();
let _lastProductCache = { file: null, autoRemoveBg: null, canvas: null };
let _lastLogoCache = { file: null, canvas: null };

/** Vẽ hình chữ nhật bo góc tương thích mọi trình duyệt. */
function drawRoundRect(ctx, x, y, w, h, r = 8) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const radius = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Bộ lọc Unsharp Mask 3x3 dùng chung cho toàn ảnh hoặc vùng cục bộ.
 * @param {ImageData} imgData
 * @param {number} w
 * @param {number} h
 * @param {{strength?: number, contrast?: number, minAlpha?: number, preserveTransparentEdges?: boolean}} opts
 */
function applyUnsharpMask(imgData, w, h, opts = {}) {
  const {
    strength = 0.35,
    contrast = 1.0,
    minAlpha = 35,
    preserveTransparentEdges = false
  } = opts;

  const d = imgData.data;
  const copy = new Uint8Array(d);
  const c4 = 1 + 4 * strength;
  const hasContrast = contrast !== 1.0;

  for (let y = 1; y < h - 1; y++) {
    const rowOffset = y * w;
    const upOffset = (y - 1) * w;
    const downOffset = (y + 1) * w;

    for (let x = 1; x < w - 1; x++) {
      const idx = (rowOffset + x) * 4;
      if (copy[idx + 3] < minAlpha) continue;

      if (preserveTransparentEdges && (
        copy[(rowOffset + (x - 1)) * 4 + 3] < minAlpha ||
        copy[(rowOffset + (x + 1)) * 4 + 3] < minAlpha ||
        copy[(upOffset + x) * 4 + 3] < minAlpha ||
        copy[(downOffset + x) * 4 + 3] < minAlpha
      )) {
        continue;
      }

      const upIdx = (upOffset + x) * 4;
      const downIdx = (downOffset + x) * 4;
      const leftIdx = (rowOffset + x - 1) * 4;
      const rightIdx = (rowOffset + x + 1) * 4;

      for (let c = 0; c < 3; c++) {
        let val = copy[idx + c] * c4 - strength * (
          copy[upIdx + c] + copy[downIdx + c] + copy[leftIdx + c] + copy[rightIdx + c]
        );
        if (hasContrast) {
          val = 128 + (val - 128) * contrast;
        }
        d[idx + c] = val <= 0 ? 0 : (val >= 255 ? 255 : (val + 0.5) | 0);
      }
    }
  }
}

/** Tăng cường độ sắc nét & tương phản vi mô cho canvas sản phẩm. */
function enhanceProductClarity(canvas, strength = 0.35, contrast = 1.06) {
  if (!canvas || canvas.width < 4 || canvas.height < 4) return canvas;
  try {
    const ctx = canvas.getContext('2d');
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applyUnsharpMask(imgData, canvas.width, canvas.height, {
      strength,
      contrast,
      minAlpha: 35,
      preserveTransparentEdges: true
    });
    ctx.putImageData(imgData, 0, 0);
  } catch (err) {
    console.warn('enhanceProductClarity error:', err);
  }
  return canvas;
}

/** Làm sắc nét trực tiếp vùng sản phẩm sau khi vẽ lên poster canvas. */
function sharpenCanvasRegion(ctx, x, y, w, h, strength = 0.24) {
  if (!ctx || w < 4 || h < 4) return;
  try {
    const rx = Math.max(0, Math.floor(x));
    const ry = Math.max(0, Math.floor(y));
    const rw = Math.min(ctx.canvas.width - rx, Math.ceil(w));
    const rh = Math.min(ctx.canvas.height - ry, Math.ceil(h));
    if (rw <= 2 || rh <= 2) return;

    const imgData = ctx.getImageData(rx, ry, rw, rh);
    applyUnsharpMask(imgData, rw, rh, {
      strength,
      contrast: 1.0,
      minAlpha: 30,
      preserveTransparentEdges: false
    });
    ctx.putImageData(imgData, rx, ry);
  } catch (err) {
    console.warn('sharpenCanvasRegion error:', err);
  }
}

/** Xén sát vùng nội dung đục chống nhiễu hạt bụi biên. */
function cropOpaqueBounds(c, d, w, h) {
  const minOpaquePerRow = Math.max(3, Math.floor(w * 0.005));
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  let hasContent = false;

  for (let y = 0; y < h; y++) {
    let count = 0;
    const rowBase = y * w;
    for (let x = 0; x < w; x++) {
      if (d[(rowBase + x) * 4 + 3] > 40) count++;
    }
    if (count >= minOpaquePerRow) {
      hasContent = true;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  for (let x = 0; x < w; x++) {
    let count = 0;
    for (let y = 0; y < h; y++) {
      if (d[(y * w + x) * 4 + 3] > 40) count++;
    }
    if (count >= minOpaquePerRow) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
  }

  if (hasContent && (maxX - minX > 20) && (maxY - minY > 20)) {
    const pad = 2;
    const cropX = Math.max(0, minX - pad);
    const cropY = Math.max(0, minY - pad);
    const cropW = Math.min(w - cropX, (maxX - minX) + pad * 2);
    const cropH = Math.min(h - cropY, (maxY - minY) + pad * 2);

    const cTrim = document.createElement('canvas');
    cTrim.width = cropW;
    cTrim.height = cropH;
    cTrim.getContext('2d').drawImage(c, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
    return enhanceProductClarity(cTrim);
  }

  return enhanceProductClarity(c);
}

/** Tách nền trắng studio thông minh bằng Flood-fill từ 4 cạnh, bảo toàn 100% chi tiết kim loại. */
function makeProductTransparent(img) {
  const c = document.createElement('canvas');
  const maxDim = 2400;
  let w = img.naturalWidth || img.width || 800;
  let h = img.naturalHeight || img.height || 800;

  if (w > maxDim || h > maxDim) {
    const scale = maxDim / Math.max(w, h);
    w = Math.round(w * scale);
    h = Math.round(h * scale);
  }

  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Nếu ảnh đã có nền trong suốt ở ít nhất 2 góc, bỏ qua xóa nền
  const corners = [0, (w - 1) * 4, (w * (h - 1)) * 4, (w * h - 1) * 4];
  let transparentCorners = 0;
  for (const idx of corners) {
    if (d[idx + 3] <= 40) transparentCorners++;
  }
  if (transparentCorners >= 2) {
    return cropOpaqueBounds(c, d, w, h);
  }

  // Lấy mẫu màu nền thực tế dọc theo 4 cạnh ảnh
  const samplePoints = [];
  const stepX = Math.max(1, Math.floor(w / 60));
  const stepY = Math.max(1, Math.floor(h / 60));
  for (let x = 0; x < w; x += stepX) {
    samplePoints.push(x * 4, ((h - 1) * w + x) * 4);
  }
  for (let y = 0; y < h; y += stepY) {
    samplePoints.push((y * w) * 4, (y * w + w - 1) * 4);
  }

  let sumR = 0, sumG = 0, sumB = 0, lightCount = 0;
  for (const idx of samplePoints) {
    const r = d[idx], g = d[idx + 1], b = d[idx + 2], a = d[idx + 3];
    if (a > 50 && r > 215 && g > 215 && b > 215) {
      sumR += r;
      sumG += g;
      sumB += b;
      lightCount++;
    }
  }

  if (lightCount < samplePoints.length * 0.35) {
    return cropOpaqueBounds(c, d, w, h);
  }

  const bgR = sumR / lightCount;
  const bgG = sumG / lightCount;
  const bgB = sumB / lightCount;
  const maxColorDistSq = 24 * 24;
  const minBrightness = 236;

  // Flood-fill BFS từ 4 cạnh với khoảng cách màu bình phương (tránh Math.hypot trong vòng lặp)
  const totalPixels = w * h;
  const visited = new Uint8Array(totalPixels);
  const bgMask = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let qStart = 0;
  let qEnd = 0;

  const pushPixel = (p) => {
    if (!visited[p]) {
      visited[p] = 1;
      queue[qEnd++] = p;
    }
  };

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
    const idx = p * 4;
    const r = d[idx], g = d[idx + 1], b = d[idx + 2], a = d[idx + 3];

    let isBg = a === 0;
    if (!isBg && r >= minBrightness && g >= minBrightness && b >= minBrightness) {
      const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
      const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
      if (maxC - minC <= 10) {
        const dr = r - bgR, dg = g - bgG, db = b - bgB;
        isBg = (dr * dr + dg * dg + db * db) <= maxColorDistSq;
      }
    }

    if (isBg) {
      bgMask[p] = 1;
      const px = p % w;
      const py = (p / w) | 0;
      if (px > 0) pushPixel(p - 1);
      if (px < w - 1) pushPixel(p + 1);
      if (py > 0) pushPixel(p - w);
      if (py < h - 1) pushPixel(p + w);
    }
  }

  for (let i = 0; i < totalPixels; i++) {
    if (bgMask[i] === 1) d[i * 4 + 3] = 0;
  }

  // Làm mịn viền 1px tiếp xúc nền
  const featherMaxDist = 40;
  const featherMaxDistSq = featherMaxDist * featherMaxDist;
  for (let y = 1; y < h - 1; y++) {
    const rowBase = y * w;
    for (let x = 1; x < w - 1; x++) {
      const p = rowBase + x;
      if (bgMask[p] !== 0) continue;
      if (bgMask[p - 1] === 1 || bgMask[p + 1] === 1 || bgMask[p - w] === 1 || bgMask[p + w] === 1) {
        const idx = p * 4;
        const dr = d[idx] - bgR, dg = d[idx + 1] - bgG, db = d[idx + 2] - bgB;
        const distSq = dr * dr + dg * dg + db * db;
        if (distSq < featherMaxDistSq) {
          d[idx + 3] = Math.min(255, Math.max(90, Math.round((Math.sqrt(distSq) / featherMaxDist) * 255)));
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return cropOpaqueBounds(c, d, w, h);
}

/** Chuyển Image thành Canvas tăng nét khi tắt chế độ tách nền. */
function createCanvasFromImage(img) {
  if (!img) return null;
  if (img instanceof HTMLCanvasElement) return img;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || img.width || 800;
  c.height = img.naturalHeight || img.height || 800;
  c.getContext('2d').drawImage(img, 0, 0);
  return enhanceProductClarity(c);
}

/** Lấy sản phẩm đã xử lý từ cache nếu cùng file và cùng thiết lập tách nền. */
function getProcessedProductCanvas(rawProductImg, productFile, autoRemoveBg) {
  if (!rawProductImg) return null;
  if (
    productFile &&
    _lastProductCache.file === productFile &&
    _lastProductCache.autoRemoveBg === autoRemoveBg &&
    _lastProductCache.canvas
  ) {
    return _lastProductCache.canvas;
  }
  const processed = autoRemoveBg ? makeProductTransparent(rawProductImg) : createCanvasFromImage(rawProductImg);
  if (productFile) {
    _lastProductCache = { file: productFile, autoRemoveBg, canvas: processed };
  }
  return processed;
}

/** Khử nền trắng và xén sát viền cho logo thương hiệu (có cache theo file). */
function cleanBrandLogo(img, logoFile = null) {
  if (!img) return null;
  if (logoFile && _lastLogoCache.file === logoFile && _lastLogoCache.canvas) {
    return _lastLogoCache.canvas;
  }

  const c = document.createElement('canvas');
  let w = img.naturalWidth || img.width || 400;
  let h = img.naturalHeight || img.height || 200;

  if (w > 1200 || h > 1200) {
    const sc = 1200 / Math.max(w, h);
    w = Math.round(w * sc);
    h = Math.round(h * sc);
  }

  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const corners = [0, (w - 1) * 4, (w * (h - 1)) * 4, (w * h - 1) * 4];
  let whiteCornerCount = 0;
  for (const idx of corners) {
    if (d[idx] > 220 && d[idx + 1] > 220 && d[idx + 2] > 220 && d[idx + 3] > 40) {
      whiteCornerCount++;
    }
  }
  const hasWhiteBg = whiteCornerCount >= 2;

  let minX = w, minY = h, maxX = 0, maxY = 0;
  let hasContent = false;

  for (let y = 0; y < h; y++) {
    const rowBase = y * w;
    for (let x = 0; x < w; x++) {
      const idx = (rowBase + x) * 4;
      const r = d[idx], g = d[idx + 1], b = d[idx + 2], a = d[idx + 3];

      if (hasWhiteBg) {
        if (r > 230 && g > 230 && b > 230) {
          d[idx + 3] = 0;
        } else if (r > 200 && g > 200 && b > 200) {
          const br = (r + g + b) / 3;
          d[idx + 3] = Math.round(a * (1 - (br - 200) / 35));
        }
      }

      if (d[idx + 3] > 25) {
        hasContent = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  let result = c;
  if (hasContent && (maxX - minX > 8) && (maxY - minY > 5)) {
    const pad = 4;
    const cropX = Math.max(0, minX - pad);
    const cropY = Math.max(0, minY - pad);
    const cropW = Math.min(w - cropX, (maxX - minX) + pad * 2);
    const cropH = Math.min(h - cropY, (maxY - minY) + pad * 2);

    const cTrim = document.createElement('canvas');
    cTrim.width = cropW;
    cTrim.height = cropH;
    cTrim.getContext('2d').drawImage(c, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
    result = cTrim;
  }

  if (logoFile) {
    _lastLogoCache = { file: logoFile, canvas: result };
  }
  return result;
}

/** Tải ảnh từ URL (có cache cho ảnh tĩnh) hoặc File/Blob (tự động revoke ObjectURL). */
async function loadImageFromSource(src) {
  if (!src) return null;
  if (typeof HTMLImageElement !== 'undefined' && src instanceof HTMLImageElement) return src;
  if (typeof HTMLCanvasElement !== 'undefined' && src instanceof HTMLCanvasElement) return src;

  if (typeof src === 'string' && _staticAssetCache.has(src)) {
    return _staticAssetCache.get(src);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    let objectUrl = null;

    const cleanup = () => {
      if (objectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onload = () => {
      cleanup();
      if (typeof src === 'string') {
        _staticAssetCache.set(src, img);
      }
      resolve(img);
    };
    img.onerror = () => {
      cleanup();
      console.warn('Could not load image source:', src);
      resolve(null);
    };

    if (typeof src === 'string') {
      img.src = src;
    } else if ((typeof Blob !== 'undefined' && src instanceof Blob) || (typeof File !== 'undefined' && src instanceof File)) {
      objectUrl = URL.createObjectURL(src);
      img.src = objectUrl;
    } else {
      resolve(null);
    }
  });
}

/** Tự động nhận diện tông màu sáng/tối của phôi mẫu tải lên. */
function detectTemplateTheme(img) {
  try {
    const c = document.createElement('canvas');
    c.width = 50;
    c.height = 50;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 50, 50);
    const data = ctx.getImageData(0, 0, 50, 50).data;
    let total = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 16) {
      if (data[i + 3] > 100) {
        total += (data[i] * 299 + data[i + 1] * 587 + data[i + 2] * 114) / 1000;
        count++;
      }
    }
    return (count > 0 ? total / count : 255) > 130 ? 'white' : 'dark';
  } catch {
    return 'white';
  }
}
