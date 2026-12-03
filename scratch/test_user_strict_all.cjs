const testInput = `husdhfgygsffh
gsjhsdghjgsfj
hsgfhsggfjg
ghdqhsghkg
hegfyufu
gfgfyusugfyu
gfsgfg`;

const fullName = 'Màn hình vi tính DELL E2222H 21.5" FHD (E2222H)';

function parseSpecItemsStrict(rawSpecs, defaultCategory = 'monitor') {
  const trimmed = (rawSpecs || '').trim();
  if (!trimmed) {
    return [
      { title: 'KÍCH THƯỚC 21.5 INCH', subtitle: 'Kiểu dáng phẳng, viền mỏng', iconType: 'monitor' },
      { title: 'ĐỘ PHÂN GIẢI FULL HD', subtitle: '1920 x 1080, hình ảnh sắc nét', iconType: 'resolution' }
    ];
  }

  const ignorePatterns = [
    /^thông số kỹ thuật/i,
    /^đặc điểm nổi bật/i,
    /^tổng quan/i,
    /^chi tiết sản phẩm/i,
    /^bảng thông số/i,
    /^thông tin chung/i,
    /^mô tả sản phẩm/i,
    /^chính sách bảo hành/i
  ];
  const lines = trimmed.split('\n')
    .map(l => l.trim().replace(/^[-*•\d+.]\s*/, ''))
    .filter(l => l && !ignorePatterns.some(p => p.test(l)));

  return lines.map(line => {
    if (/\t+|\s{2,}/.test(line)) {
      const parts = line.split(/\t+|\s{2,}/).map(p => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        return { title: parts[0].toUpperCase(), subtitle: parts.slice(1).join(' '), iconType: 'monitor', val: parts.slice(1).join(' ') };
      }
    }
    if (line.includes(':') || line.includes(' - ') || line.includes(' | ')) {
      const sep = line.includes(':') ? ':' : (line.includes(' - ') ? ' - ' : ' | ');
      const parts = line.split(sep);
      const k = parts[0].trim().toUpperCase();
      const v = parts.slice(1).join(sep).trim();
      return { title: k, subtitle: v, iconType: 'monitor', val: v };
    }
    return { title: line.toUpperCase(), subtitle: '', iconType: 'monitor', val: line.toUpperCase() };
  });
}

function extractBottomBadgesStrict(specItems, fullName, isWhite = true, hasUserSpecs = true) {
  const isVga = (fullName || '').toLowerCase().includes('vga') || (fullName || '').toLowerCase().includes('card') || (fullName || '').toLowerCase().includes('rx ') || (fullName || '').toLowerCase().includes('rtx');
  const maxBadgeCount = isWhite ? 8 : 6;
  const slots = {};

  const fullUpper = (fullName || '').toUpperCase();
  const mSize = fullUpper.match(/(\d+(\.\d+)?\s*(INCH|"))/i) || fullUpper.match(/(\d+(\.\d+)?)\s*INCH/i);
  if (mSize) {
    const v = mSize[0].includes('INCH') || mSize[0].includes('"') ? mSize[0].replace(/inch/i, '"').trim() : mSize[0] + '"';
    slots.size = { iconType: 'monitor', val: v, label: 'KÍCH THƯỚC' };
  }
  if (fullUpper.includes('FHD') || fullUpper.includes('FULL HD') || fullUpper.includes('1080')) {
    slots.resolution = { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' };
  } else if (fullUpper.includes('2K') || fullUpper.includes('QHD')) {
    slots.resolution = { iconType: 'resolution', val: '2K QHD', label: 'ĐỘ PHÂN GIẢI' };
  } else if (fullUpper.includes('4K') || fullUpper.includes('UHD')) {
    slots.resolution = { iconType: 'resolution', val: '4K UHD', label: 'ĐỘ PHÂN GIẢI' };
  }

  for (const item of (specItems || [])) {
    const text = `${item.title || ''} ${item.subtitle || ''}`.toUpperCase();
    if (!slots.size && (text.includes('KÍCH THƯỚC') || text.includes('KÍCH CỠ') || text.includes('INCH'))) {
      const m = text.match(/(\d+(\.\d+)?\s*(INCH|"))/i) || text.match(/(\d+(\.\d+)?)/);
      if (m) {
        const v = m[0].includes('INCH') || m[0].includes('"') ? m[0].replace(/inch/i, '"').trim() : m[0] + '"';
        slots.size = { iconType: 'monitor', val: v, label: 'KÍCH THƯỚC' };
      }
    }
    if (!slots.resolution && (text.includes('PHÂN GIẢI') || text.includes('FULL HD') || text.includes('1920'))) {
      slots.resolution = { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' };
    }
    if (!slots.panel && (text.includes('TẤM NỀN') || text.includes('PANEL') || text.includes('IPS') || /\bVA\b/.test(text) || text.includes('OLED'))) {
      const v = text.includes('IPS') ? 'TẤM NỀN IPS' : (text.includes('OLED') ? 'TẤM NỀN OLED' : 'TẤM NỀN VA');
      slots.panel = { iconType: text.includes('IPS') ? 'ips' : 'va', val: v, label: 'CÔNG NGHỆ PANEL' };
    }
    if (!slots.hz && (text.includes('TẦN SỐ') || text.includes('QUÉT') || text.includes('HZ'))) {
      const m = text.match(/(\d+\s*HZ)/i);
      if (m) slots.hz = { iconType: 'hz', val: m[0], label: 'TẦN SỐ QUÉT' };
    }
    if (!slots.ms && (text.includes('PHẢN HỒI') || text.includes('MS'))) {
      const m = text.match(/(\d+\s*MS(\s*GTG)?)/i);
      if (m) slots.ms = { iconType: 'ms', val: m[0], label: 'THỜI GIAN PHẢN HỒI' };
    }
    if (!slots.brightness && (text.includes('ĐỘ SÁNG') || text.includes('NITS') || text.includes('CD/M'))) {
      const m = text.match(/(\d+\s*(NITS?|CD\/M\d*))/i);
      if (m) slots.brightness = { iconType: 'brightness', val: m[0], label: 'ĐỘ SÁNG MÀN HÌNH' };
    }
    if (!slots.contrast && (text.includes('TƯƠNG PHẢN') || text.includes('1000:1') || text.includes('3000:1'))) {
      const m = text.match(/(\d+:\d+)/);
      if (m) slots.contrast = { iconType: 'brightness', val: m[0], label: 'TỈ LỆ TƯƠNG PHẢN' };
    }
  }

  const userBadges = [];
  const knownKeys = ['size', 'resolution', 'panel', 'hz', 'ms', 'brightness', 'contrast', 'ports', 'gpu', 'vram', 'clock'];
  for (const k of knownKeys) {
    if (slots[k]) userBadges.push(slots[k]);
  }

  if (hasUserSpecs) {
    for (const item of (specItems || [])) {
      if (userBadges.length >= maxBadgeCount) break;
      const t = (item.title || '').trim();
      const s = (item.subtitle || '').trim();
      const alreadyIn = userBadges.some(b => b.val.includes(t) || (s && b.val.includes(s)));
      if (!alreadyIn && (t || s)) {
        let val = (s || t).toUpperCase();
        if (val.length > 14) val = val.slice(0, 13) + '..';
        let label = (s ? t : 'THÔNG SỐ').toUpperCase();
        if (label.length > 16) label = label.slice(0, 15) + '..';
        userBadges.push({
          iconType: item.iconType || 'monitor',
          val,
          label
        });
      }
    }
    return userBadges.slice(0, maxBadgeCount);
  }

  return [
    slots.size || { iconType: 'monitor', val: '24.5"', label: 'KÍCH THƯỚC' },
    slots.resolution || { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' },
    slots.panel || { iconType: 'ips', val: 'TẤM NỀN IPS', label: 'CÔNG NGHỆ PANEL' },
    slots.hz || { iconType: 'hz', val: '100Hz', label: 'TẦN SỐ QUÉT' },
    slots.ms || { iconType: 'ms', val: '5ms GTG', label: 'THỜI GIAN PHẢN HỒI' },
    slots.brightness || { iconType: 'brightness', val: '250 NITS', label: 'ĐỘ SÁNG MÀN HÌNH' }
  ].slice(0, maxBadgeCount);
}

const items = parseSpecItemsStrict(testInput, 'monitor');
console.log('Parsed item count (strictly matching user input):', items.length);
items.forEach((it, idx) => {
  console.log(`  ${idx + 1}. [${it.title}] => [${it.subtitle || '(no subtitle)'}]`);
});

const badges = extractBottomBadgesStrict(items, fullName, true, true);
console.log('Badges count:', badges.length);
badges.forEach((b, idx) => {
  console.log(`  Badge ${idx + 1}: [${b.val}] - [${b.label}]`);
});
