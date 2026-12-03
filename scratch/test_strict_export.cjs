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
    let matched = false;

    if (!slots.size && (text.includes('KÍCH THƯỚC') || text.includes('KÍCH CỠ') || text.includes('INCH'))) {
      const m = text.match(/(\d+(\.\d+)?\s*(INCH|"))/i) || text.match(/(\d+(\.\d+)?)/);
      if (m) {
        const v = m[0].includes('INCH') || m[0].includes('"') ? m[0].replace(/inch/i, '"').trim() : m[0] + '"';
        slots.size = { iconType: 'monitor', val: v, label: 'KÍCH THƯỚC' };
        matched = true;
      }
    }
    if (!slots.resolution && (text.includes('PHÂN GIẢI') || text.includes('FULL HD') || text.includes('1920'))) {
      slots.resolution = { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' };
      matched = true;
    }
    if (!slots.panel && (text.includes('TẤM NỀN') || text.includes('PANEL') || text.includes('IPS') || /\bVA\b/.test(text) || text.includes('OLED'))) {
      const v = text.includes('IPS') ? 'TẤM NỀN IPS' : (text.includes('OLED') ? 'TẤM NỀN OLED' : 'TẤM NỀN VA');
      slots.panel = { iconType: text.includes('IPS') ? 'ips' : 'va', val: v, label: 'CÔNG NGHỆ PANEL' };
      matched = true;
    }
    if (!slots.hz && (text.includes('TẦN SỐ') || text.includes('QUÉT') || text.includes('HZ'))) {
      const m = text.match(/(\d+\s*HZ)/i);
      if (m) {
        slots.hz = { iconType: 'hz', val: m[0], label: 'TẦN SỐ QUÉT' };
        matched = true;
      }
    }
    if (!slots.ms && (text.includes('PHẢN HỒI') || text.includes('MS'))) {
      const m = text.match(/(\d+\s*MS(\s*GTG)?)/i);
      if (m) {
        slots.ms = { iconType: 'ms', val: m[0], label: 'THỜI GIAN PHẢN HỒI' };
        matched = true;
      }
    }
    if (!slots.brightness && (text.includes('ĐỘ SÁNG') || text.includes('NITS') || text.includes('CD/M'))) {
      const m = text.match(/(\d+\s*(NITS?|CD\/M\d*))/i);
      if (m) {
        slots.brightness = { iconType: 'brightness', val: m[0], label: 'ĐỘ SÁNG MÀN HÌNH' };
        matched = true;
      }
    }
    if (!slots.contrast && (text.includes('TƯƠNG PHẢN') || text.includes('1000:1') || text.includes('3000:1'))) {
      const m = text.match(/(\d+:\d+)/);
      if (m) {
        slots.contrast = { iconType: 'brightness', val: m[0], label: 'TỈ LỆ TƯƠNG PHẢN' };
        matched = true;
      }
    }
    if (!slots.ports && (text.includes('CỔNG KẾT NỐI') || text.includes('HDMI') || text.includes('DISPLAYPORT'))) {
      slots.ports = { iconType: 'resolution', val: 'HDMI, VGA', label: 'CỔNG KẾT NỐI' };
      matched = true;
    }
    if (!slots.gpu && (text.includes('NHÂN ĐỒ HỌA') || text.includes('RTX') || text.includes('RX '))) {
      const m = text.match(/(RTX\s*\d+(\s*TI)?|RX\s*\d+(\s*XT)?)/i);
      if (m) {
        slots.gpu = { iconType: 'gpu', val: m[0], label: 'NHÂN ĐỒ HỌA' };
        matched = true;
      }
    }
    if (!slots.vram && (text.includes('VRAM') || text.includes('GDDR'))) {
      const m = text.match(/(\d+GB(\s*GDDR\d+)?)/i);
      if (m) {
        slots.vram = { iconType: 'vram', val: m[0], label: 'DUNG LƯỢNG VRAM' };
        matched = true;
      }
    }
    if (!slots.clock && (text.includes('XUNG NHỊP') || text.includes('MHZ'))) {
      const m = text.match(/(\d+\s*MHZ)/i);
      if (m) {
        slots.clock = { iconType: 'clock', val: m[0], label: 'XUNG NHỊP GPU' };
        matched = true;
      }
    }

    item._matchedSlot = matched;
  }

  const userBadges = [];
  const knownKeys = ['size', 'resolution', 'panel', 'hz', 'ms', 'brightness', 'contrast', 'ports', 'gpu', 'vram', 'clock'];
  for (const k of knownKeys) {
    if (slots[k]) userBadges.push(slots[k]);
  }

  if (hasUserSpecs) {
    // Fill remaining badges from user's other non-matched specs
    for (const item of (specItems || [])) {
      if (userBadges.length >= maxBadgeCount) break;
      if (item._matchedSlot) continue; // Already represented in slots

      const t = (item.title || '').trim();
      const s = (item.subtitle || '').trim();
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

    // Ensure we have at least 1 badge if user provided specs
    if (userBadges.length > 0) {
      return userBadges.slice(0, maxBadgeCount);
    }
  }

  // Only if no user specs at all, use default canonical
  return [
    slots.size || { iconType: 'monitor', val: '24.5"', label: 'KÍCH THƯỚC' },
    slots.resolution || { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' },
    slots.panel || { iconType: 'ips', val: 'TẤM NỀN IPS', label: 'CÔNG NGHỆ PANEL' },
    slots.hz || { iconType: 'hz', val: '100Hz', label: 'TẦN SỐ QUÉT' },
    slots.ms || { iconType: 'ms', val: '5ms GTG', label: 'THỜI GIAN PHẢN HỒI' },
    slots.brightness || { iconType: 'brightness', val: '250 NITS', label: 'ĐỘ SÁNG MÀN HÌNH' }
  ].slice(0, maxBadgeCount);
}

module.exports = { parseSpecItemsStrict, extractBottomBadgesStrict };
