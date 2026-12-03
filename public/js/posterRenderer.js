/**
 * POSTER RENDERER MODULE
 * - Tải tài nguyên theo đúng theme (có cache ảnh tĩnh)
 * - Các helper co chữ & vẽ gradient dùng chung không lặp mã
 * - Tách từng tầng vẽ rõ ràng: Nền -> Header -> Tiêu đề -> Thông số -> Sản phẩm -> Chân trang
 */

const BRAND_HEADER_COLORS = {
  DELL: '#0076CE',
  VSP: '#8B1D1D',
  LOTTE: '#DA291C',
  GIGABYTE: '#F15A24',
  ASUS: '#00539B'
};

/** Co kích thước font giảm dần cho tới khi vừa bề rộng tối đa cho phép. */
function fitTextToWidth(ctx, text, maxWidth, startSize, minSize, weight = '800', family = '"Plus Jakarta Sans", Arial, sans-serif', step = 0.5) {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= step;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

/** Cắt gọn chuỗi bằng "..." nếu vẫn vượt quá maxWidth ở cỡ chữ tối thiểu. */
function fitAndTruncateText(ctx, text, maxWidth, startSize, minSize, weight, family) {
  const fontSize = fitTextToWidth(ctx, text, maxWidth, startSize, minSize, weight, family, 0.5);
  let out = text;
  while (ctx.measureText(out).width > maxWidth && out.length > 5) {
    out = out.slice(0, -1).trim();
  }
  return {
    text: out !== text ? `${out.replace(/[\s,\-–.]+$/, '')}...` : out,
    fontSize
  };
}

/** Phủ gradient hòa quyện cho cột thông số bên trái để chữ luôn sắc nét trên nền. */
function drawLeftPanelGradient(ctx, W, bandY, isDark) {
  const gradW = W * 0.55;
  const grad = ctx.createLinearGradient(0, 0, gradW, 0);
  if (isDark) {
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(0.40, 'rgba(15, 23, 42, 0.98)');
    grad.addColorStop(0.65, 'rgba(15, 23, 42, 0.70)');
    grad.addColorStop(0.85, 'rgba(15, 23, 42, 0.30)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.38, 'rgba(255, 255, 255, 0.98)');
    grad.addColorStop(0.60, 'rgba(255, 255, 255, 0.80)');
    grad.addColorStop(0.82, 'rgba(255, 255, 255, 0.35)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, gradW, bandY);
}

/** Vẽ nền Studio dự phòng khi không tải được ảnh nền tĩnh. */
function paintSeamlessStudioBackground(ctx, x, y, w, h, isDark) {
  if (isDark) {
    const bgGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    bgGrad.addColorStop(0, '#0F172A');
    bgGrad.addColorStop(0.5, '#090D16');
    bgGrad.addColorStop(1, '#05070B');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let lx = x; lx < x + w; lx += 48) {
      ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, y + h); ctx.stroke();
    }
    for (let ly = y; ly < y + h; ly += 48) {
      ctx.beginPath(); ctx.moveTo(x, ly); ctx.lineTo(x + w, ly); ctx.stroke();
    }
    return;
  }

  const studioGrad = ctx.createLinearGradient(x, y, x + w, y + h * 0.85);
  studioGrad.addColorStop(0, '#FFFFFF');
  studioGrad.addColorStop(0.42, '#FFFFFF');
  studioGrad.addColorStop(0.72, '#F8FAFC');
  studioGrad.addColorStop(1, '#EFF4F9');
  ctx.fillStyle = studioGrad;
  ctx.fillRect(x, y, w, h);

  const spotCenterX = x + w * 0.70;
  const spotCenterY = y + h * 0.46;
  const spotGrad = ctx.createRadialGradient(spotCenterX, spotCenterY, 30, spotCenterX, spotCenterY, w * 0.42);
  spotGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  spotGrad.addColorStop(0.5, 'rgba(248, 250, 252, 0.6)');
  spotGrad.addColorStop(1, 'rgba(238, 242, 246, 0)');
  ctx.fillStyle = spotGrad;
  ctx.fillRect(x + w * 0.35, y, w * 0.65, h);

  ctx.save();
  const accentGrad = ctx.createLinearGradient(x + w * 0.68, y, x + w, y + h * 0.5);
  accentGrad.addColorStop(0, 'rgba(227, 0, 25, 0.0)');
  accentGrad.addColorStop(0.3, 'rgba(255, 95, 0, 0.12)');
  accentGrad.addColorStop(0.7, 'rgba(255, 120, 0, 0.05)');
  accentGrad.addColorStop(1, 'rgba(255, 140, 0, 0.0)');

  ctx.fillStyle = accentGrad;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.72, y);
  ctx.lineTo(x + w * 0.88, y);
  ctx.lineTo(x + w, y + h * 0.28);
  ctx.lineTo(x + w, y + h * 0.52);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 110, 0, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.66, y);
  ctx.lineTo(x + w, y + h * 0.55);
  ctx.stroke();
  ctx.restore();
}

function drawPosterBackground(ctx, { W, H, bandY, headerH, customTemplateImg, defaultBgImg, theme, isDark }) {
  if (customTemplateImg) {
    ctx.drawImage(customTemplateImg, 0, 0, W, H);
    if (detectTemplateTheme(customTemplateImg) === 'dark' && theme !== 'white') {
      isDark = true;
    }
    const autoCleanOld = $('autoCleanOld') ? $('autoCleanOld').checked : true;
    if (autoCleanOld) {
      if (defaultBgImg) ctx.drawImage(defaultBgImg, 0, 0, W, H);
      drawLeftPanelGradient(ctx, W, bandY, isDark);
    }
    return isDark;
  }

  if (defaultBgImg) {
    ctx.drawImage(defaultBgImg, 0, 0, W, H);
    drawLeftPanelGradient(ctx, W, bandY, isDark);
  } else {
    ctx.fillStyle = isDark ? '#0F172A' : '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    paintSeamlessStudioBackground(ctx, 0, headerH, W, bandY - headerH, isDark);
  }
  return isDark;
}

function drawPosterHeader(ctx, { W, qvLogoImg, logoBrandImg, brandText, isDark }) {
  const headerY = 16;
  if (qvLogoImg) {
    const qvW = 224;
    const qvH = Math.round((qvLogoImg.height / qvLogoImg.width) * qvW);
    ctx.drawImage(qvLogoImg, 38, headerY, qvW, qvH);
  } else {
    ctx.fillStyle = '#E30019';
    drawRoundRect(ctx, 38, headerY, 215, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 17px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('QUỐC VIỆT COMPUTER', 50, headerY + 24);
    ctx.textBaseline = 'alphabetic';
  }

  if (logoBrandImg) {
    const scale = Math.min(160 / logoBrandImg.width, 46 / logoBrandImg.height, 1.25);
    const bW = Math.round(logoBrandImg.width * scale);
    const bH = Math.round(logoBrandImg.height * scale);
    const bX = W - bW - 48;
    const bY = headerY + Math.round((46 - bH) / 2);

    ctx.save();
    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.65)' : 'rgba(0, 0, 0, 0.18)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 1;
    ctx.drawImage(logoBrandImg, bX, bY, bW, bH);
    ctx.restore();
  } else if (brandText) {
    ctx.save();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const upperB = brandText.toUpperCase();
    fitTextToWidth(ctx, upperB, 260, 32, 16, '900', '"Plus Jakarta Sans", Arial, sans-serif', 0.5);
    ctx.fillStyle = (!isDark && BRAND_HEADER_COLORS[upperB])
      ? BRAND_HEADER_COLORS[upperB]
      : (isDark ? '#FFFFFF' : '#0F172A');
    if (!isDark) {
      ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = 4;
    }
    ctx.fillText(upperB, W - 48, headerY + 23);
    ctx.restore();
  }
}

function drawPosterTitleBlock(ctx, { headerY, fullName, brandText, tag, isVga, isDark }) {
  let textY = headerY + 66;
  const maxBannerW = 390;
  const titleData = parsePosterTitle(fullName, brandText, isVga);

  if (titleData.line1) {
    ctx.save();
    fitTextToWidth(ctx, titleData.line1, maxBannerW, 36, 20, '900', '"Plus Jakarta Sans", Arial, sans-serif', 0.5);
    ctx.fillStyle = isDark ? '#FFFFFF' : (isVga ? '#0F172A' : '#E30019');
    ctx.fillText(titleData.line1, 40, textY + 28);
    ctx.restore();
    textY += 42;
  }

  ctx.save();
  const bFontSize = fitTextToWidth(ctx, titleData.bannerText, maxBannerW - 36, 26, 14, '900', '"Plus Jakarta Sans", Arial, sans-serif', 0.5);
  const measuredW = ctx.measureText(titleData.bannerText).width;
  const bannerW = Math.min(maxBannerW, Math.max(180, measuredW + 36));
  const bannerH = 46;

  ctx.fillStyle = '#E30019';
  drawRoundRect(ctx, 40, textY + 4, bannerW, bannerH, 8);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${bFontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(titleData.bannerText, 58, textY + 4 + bannerH / 2);
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
  textY += bannerH + 10;

  const detailText = titleData.subTitle || titleData.subCode;
  if (detailText) {
    ctx.save();
    fitTextToWidth(ctx, detailText, maxBannerW - 10, 19, 13, '800', '"Plus Jakarta Sans", sans-serif', 0.5);
    ctx.fillStyle = isDark ? '#94A3B8' : '#334155';
    ctx.fillText(detailText, 40, textY + 16);
    ctx.restore();
    textY += 26;
  }

  const defaultSlogan = isVga
    ? 'Hiệu năng bứt phá – Đồ họa đỉnh cao – Trải nghiệm mượt mà'
    : 'Hình ảnh mượt mà – Màu sắc chân thực – Trải nghiệm vượt trội';
  const sloganFitted = fitAndTruncateText(ctx, (tag || defaultSlogan).trim(), maxBannerW - 4, 16, 11.5, 'italic 700', '"Plus Jakarta Sans", sans-serif');
  ctx.fillStyle = isDark ? '#CBD5E1' : '#334155';
  ctx.fillText(sloganFitted.text, 40, textY + 14);
  return textY + 32;
}

function drawPosterSpecList(ctx, { specItems, startY, bandY, isDark }) {
  const itemsToDraw = specItems.slice(0, Math.min(specItems.length, 10));
  const count = Math.max(1, itemsToDraw.length);
  const availH = bandY - startY - 14;

  let boxSize = 46;
  let rx = 10;
  let itemSpacing = Math.min(76, Math.max(58, Math.floor(availH / count)));
  let tBaseSize = 17.5;
  let sBaseSize = 14;
  let titleOffsetY = 18;
  let subtitleOffsetY = 38;

  if (count >= 9) {
    boxSize = 38; rx = 7;
    itemSpacing = Math.min(56, Math.max(48, Math.floor(availH / count)));
    tBaseSize = 15; sBaseSize = 12; titleOffsetY = 16; subtitleOffsetY = 33;
  } else if (count >= 7) {
    boxSize = 40; rx = 8;
    itemSpacing = Math.min(64, Math.max(52, Math.floor(availH / count)));
    tBaseSize = 16; sBaseSize = 13; titleOffsetY = 17; subtitleOffsetY = 35;
  }

  const leftX = 40;
  const specTextX = leftX + boxSize + 14;
  const maxSpecColW = 390;
  const maxSpecTextW = maxSpecColW - specTextX;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, maxSpecColW + 10, bandY);
  ctx.clip();

  itemsToDraw.forEach((item, idx) => {
    const itemY = startY + idx * itemSpacing;

    ctx.fillStyle = '#E30019';
    drawRoundRect(ctx, leftX, itemY, boxSize, boxSize, rx);
    ctx.fill();
    drawTechVectorIcon(ctx, item.iconType, leftX + boxSize / 2, itemY + boxSize / 2, boxSize);

    ctx.fillStyle = isDark ? '#FFFFFF' : '#E30019';
    const fittedTitle = fitAndTruncateText(ctx, item.title, maxSpecTextW, tBaseSize, 12, '800', '"Plus Jakarta Sans", Arial, sans-serif');
    const actualTitleOffsetY = item.subtitle ? titleOffsetY : Math.round(boxSize / 2 + fittedTitle.fontSize / 3);
    ctx.fillText(fittedTitle.text, specTextX, itemY + actualTitleOffsetY);

    if (item.subtitle) {
      ctx.fillStyle = isDark ? '#CBD5E1' : '#1E293B';
      const fittedSub = fitAndTruncateText(ctx, item.subtitle, maxSpecTextW, sBaseSize, 10.5, '600', '"Plus Jakarta Sans", Arial, sans-serif');
      ctx.fillText(fittedSub.text, specTextX, itemY + subtitleOffsetY);
    }
  });

  ctx.restore();
}

function drawPosterProduct(ctx, { W, bandY, headerH, productImg, theme, isVga, isDark }) {
  if (!productImg) return;
  const prodAreaX = 420;
  const prodAreaW = W - prodAreaX - 24;
  const maxW = Math.min(560, prodAreaW * 0.96);
  const maxH = (bandY - 60) - (headerH + 20);
  const scale = Math.min(maxW / productImg.width, maxH / productImg.height, 1.35);
  const pW = Math.round(productImg.width * scale);
  const pH = Math.round(productImg.height * scale);
  const pX = Math.round(prodAreaX + (prodAreaW - pW) / 2);

  let pY;
  if (theme === 'vga' || isVga) {
    pY = Math.round((bandY - 45) - pH);
  } else if (isDark) {
    pY = Math.round((bandY - 40) - pH);
  } else {
    pY = Math.max(headerH + 20, Math.round((bandY - 65) - pH));
  }

  const contactY = pY + pH;
  const shadows = [
    { dy: 0, rx: Math.min(pW * 0.35, 140), ry: 6, fill: isDark ? 'rgba(0,0,0,0.65)' : 'rgba(30,20,10,0.40)', blurColor: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(20,10,5,0.45)', blur: 10 },
    { dy: 3, rx: Math.min(pW * 0.48, 190), ry: 10, fill: isDark ? 'rgba(0,0,0,0.25)' : 'rgba(30,20,10,0.16)', blurColor: isDark ? 'rgba(0,0,0,0.50)' : 'rgba(20,10,5,0.25)', blur: 24 }
  ];

  for (const sh of shadows) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(pX + pW / 2, contactY + sh.dy, sh.rx, sh.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = sh.fill;
    ctx.shadowColor = sh.blurColor;
    ctx.shadowBlur = sh.blur;
    ctx.fill();
    ctx.restore();
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(productImg, pX, pY, pW, pH);
  sharpenCanvasRegion(ctx, pX, pY, pW, pH, 0.24);
}

function drawPosterFooterBadges(ctx, { W, bandY, bandH, bottomBadges, isWhite }) {
  const colCount = Math.min(bottomBadges.length, isWhite ? 8 : 6);
  const colW = W / colCount;

  if (isWhite) {
    ctx.fillStyle = '#E30019';
    ctx.fillRect(0, bandY, W, bandH);
  } else {
    const bandGrad = ctx.createLinearGradient(0, bandY, 0, bandY + bandH);
    bandGrad.addColorStop(0, '#0C1017');
    bandGrad.addColorStop(0.5, '#070B11');
    bandGrad.addColorStop(1, '#040609');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, bandY, W, bandH);
  }

  bottomBadges.slice(0, colCount).forEach((b, i) => {
    const colCenterX = i * colW + colW / 2;
    const bSize = isWhite ? (colCount >= 8 ? 40 : 46) : 48;
    const boxX = colCenterX - bSize / 2;
    const boxY = bandY + (isWhite ? (colCount >= 8 ? 12 : 14) : 18);

    if (i > 0) {
      ctx.save();
      ctx.strokeStyle = isWhite ? 'rgba(255, 255, 255, 0.4)' : '#E30019';
      ctx.lineWidth = isWhite ? 1.2 : 1.4;
      if (!isWhite) {
        ctx.shadowColor = 'rgba(227, 0, 25, 0.45)';
        ctx.shadowBlur = 6;
      }
      ctx.beginPath();
      ctx.moveTo(i * colW, bandY + (isWhite ? 16 : 18));
      ctx.lineTo(i * colW, bandY + bandH - (isWhite ? 16 : 24));
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = isWhite ? 'rgba(255, 255, 255, 0.9)' : '#E30019';
    ctx.lineWidth = 1.8;
    if (!isWhite) {
      ctx.shadowColor = 'rgba(227, 0, 25, 0.8)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = 'rgba(227, 0, 25, 0.16)';
    }
    drawRoundRect(ctx, boxX, boxY, bSize, bSize, 8);
    if (!isWhite) ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawTechVectorIcon(ctx, b.iconType, colCenterX, boxY + bSize / 2, bSize);

    ctx.save();
    ctx.textAlign = 'center';
    const hasLabel = Boolean(b.label && b.label !== b.val);
    const valStart = isWhite ? (colCount >= 8 ? 17.5 : 20) : 20;
    const valMin = isWhite ? 11 : 12;
    fitTextToWidth(ctx, b.val, colW - (isWhite ? 10 : 16), valStart, valMin, '800');
    ctx.fillStyle = '#FFFFFF';
    const valY = hasLabel
      ? bandY + (isWhite ? (colCount >= 8 ? 78 : 84) : 98)
      : bandY + (isWhite ? (colCount >= 8 ? 90 : 96) : 112);
    ctx.fillText(b.val, colCenterX, valY);

    if (hasLabel) {
      const lblStart = isWhite ? (colCount >= 8 ? 12 : 13.5) : 13.5;
      const lblMin = isWhite ? 9 : 9.5;
      fitTextToWidth(ctx, b.label, colW - (isWhite ? 8 : 12), lblStart, lblMin, isWhite ? '800' : '700');
      ctx.fillStyle = isWhite ? 'rgba(255, 255, 255, 0.95)' : '#CBD5E1';
      ctx.fillText(b.label, colCenterX, bandY + (isWhite ? (colCount >= 8 ? 104 : 110) : 128));
    }
    ctx.restore();

    if (!isWhite) {
      ctx.save();
      ctx.strokeStyle = 'rgba(227, 0, 25, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(colCenterX - 14, bandY + 150);
      ctx.lineTo(colCenterX + 14, bandY + 150);
      ctx.stroke();
      ctx.restore();
    }
  });
}

/** Dựng poster chuẩn Quốc Việt sắc nét 100% trên Canvas. */
async function renderCleanQuocVietPoster({
  productFile,
  templateFile,
  logoFile,
  brand,
  name,
  tag,
  specs,
  size,
  theme = 'white'
}) {
  let W = 1024;
  let H = 1024;
  if (size === '1536x1024') { W = 1280; H = 854; }
  else if (size === '1024x1536') { W = 854; H = 1280; }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  let isDark = theme === 'dark';
  const isWhite = theme === 'white';
  const bandH = isWhite ? 138 : 186;
  const bandY = H - bandH;
  const headerH = 82;

  const bgSrc = theme === 'vga'
    ? 'img/bg-vga-clean.jpg'
    : (isDark ? 'img/bg-dark.jpg' : 'img/bg-monitor-clean.jpg');

  const [rawProductImg, customTemplateImg, rawLogoBrandImg, qvLogoImg, defaultBgImg] = await Promise.all([
    loadImageFromSource(productFile),
    loadImageFromSource(templateFile),
    loadImageFromSource(logoFile),
    loadImageFromSource('img/logo.png'),
    loadImageFromSource(bgSrc)
  ]);

  const autoRemoveBg = $('autoRemoveBg') ? $('autoRemoveBg').checked : true;
  const productImg = getProcessedProductCanvas(rawProductImg, productFile, autoRemoveBg);
  const logoBrandImg = rawLogoBrandImg ? cleanBrandLogo(rawLogoBrandImg, logoFile) : null;

  const rawName = (name || '').trim();
  const defaultSampleName = theme === 'vga'
    ? 'Card màn hình Gigabyte Radeon™ RX 6500 XT EAGLE 4G (GV-R65XTEAGLE-4GD)'
    : 'Màn hình Dell SE2225HM 21.5 inch FHD - VA - 100Hz';
  const fullName = rawName || defaultSampleName;

  const lowerFull = fullName.toLowerCase();
  const isVga = theme === 'vga' || lowerFull.includes('vga') || lowerFull.includes('card') || lowerFull.includes('rx ') || lowerFull.includes('rtx') || lowerFull.includes('gigabyte') || lowerFull.includes('eagle');
  const category = isVga ? 'vga' : 'monitor';

  const hasUserSpecs = Boolean((specs || '').trim());
  let activeSpecs = (specs || '').trim();
  if (!activeSpecs) {
    const autoData = generateClientSideHardwareSpecs(fullName || (productFile ? productFile.name : ''));
    activeSpecs = (autoData.specs || []).join('\n');
  }

  const specItems = parseSpecItems(activeSpecs, category);

  let detectedBrandFromSpecs = '';
  for (const item of specItems) {
    if (item.title && (item.title.includes('HÃNG') || item.title.includes('THƯƠNG HIỆU'))) {
      const match = item.title.replace(/^.*?(HÃNG|THƯƠNG HIỆU)\s*(SẢN XUẤT)?\s*/i, '').trim();
      if (match) {
        detectedBrandFromSpecs = match;
        break;
      }
    }
  }
  const brandText = (brand || detectedBrandFromSpecs || '').trim();

  isDark = drawPosterBackground(ctx, { W, H, bandY, headerH, customTemplateImg, defaultBgImg, theme, isDark });
  drawPosterHeader(ctx, { W, qvLogoImg, logoBrandImg, brandText, isDark });
  const specStartY = drawPosterTitleBlock(ctx, { headerY: 16, fullName, brandText, tag, isVga, isDark });
  drawPosterSpecList(ctx, { specItems, startY: specStartY, bandY, isDark });
  drawPosterProduct(ctx, { W, bandY, headerH, productImg, theme, isVga, isDark });

  const bottomBadges = extractBottomBadges(specItems, fullName, isWhite, hasUserSpecs);
  drawPosterFooterBadges(ctx, { W, bandY, bandH, bottomBadges, isWhite });

  return canvas.toDataURL('image/png');
}
