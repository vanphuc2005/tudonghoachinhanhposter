// Test script to verify strict specs extraction
const assert = require('assert');

// Logic for formatSpecKeyVal
function detectIconType(text) {
  const t = (text || '').toLowerCase();
  if (t.includes('phân giải') || t.includes('fhd') || t.includes('1080') || t.includes('2k') || t.includes('4k')) return 'resolution';
  if (t.includes('kích thước') || t.includes('inch') || t.includes('màn hình')) return 'monitor';
  if (t.includes('tấm nền') || t.includes('panel') || t.includes('ips') || t.includes('oled')) return 'ips';
  if (t.includes('va')) return 'va';
  if (t.includes('tần số') || t.includes('quét') || t.includes('hz')) return 'hz';
  if (t.includes('phản hồi') || t.includes('đáp ứng') || t.includes('ms')) return 'ms';
  if (t.includes('sáng') || t.includes('nit') || t.includes('cd/m')) return 'brightness';
  if (t.includes('nhân') || t.includes('gpu') || t.includes('vga')) return 'gpu';
  if (t.includes('vram') || t.includes('gddr')) return 'vram';
  if (t.includes('xung') || t.includes('clock') || t.includes('mhz')) return 'clock';
  if (t.includes('pcie') || t.includes('express')) return 'pcie';
  if (t.includes('stream') || t.includes('core')) return 'stream';
  return 'resolution';
}

function formatSpecKeyVal(key, val) {
  const kTrim = (key || '').trim().replace(/^[-*•\s]+/, '');
  const vTrim = (val || '').trim();
  const kUpper = kTrim.toUpperCase();

  const colonIdx = vTrim.indexOf(':');
  const dashIdx = vTrim.indexOf(' - ');
  let mainVal = vTrim;
  let subNote = '';

  if (dashIdx > -1) {
    mainVal = vTrim.slice(0, dashIdx).trim();
    subNote = vTrim.slice(dashIdx + 3).trim();
  } else if (colonIdx > -1 && colonIdx < 20) {
    mainVal = vTrim.slice(0, colonIdx).trim();
    subNote = vTrim.slice(colonIdx + 1).trim();
  }

  let title = '';
  let subtitle = '';

  if (kUpper.includes('KÍCH THƯỚC') || kUpper.includes('KÍCH CỠ') || (kUpper.includes('MÀN HÌNH') && (mainVal.includes('"') || mainVal.toLowerCase().includes('inch')))) {
    title = `KÍCH THƯỚC ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Thiết kế viền mỏng, không gian hiển thị rộng';
  } else if (kUpper.includes('PHÂN GIẢI')) {
    title = `ĐỘ PHÂN GIẢI ${mainVal}`.toUpperCase();
    subtitle = subNote ? `${subNote}, hình ảnh sắc nét, chi tiết` : `${mainVal}, hình ảnh sắc nét, chi tiết`;
  } else if (kUpper.includes('TẦN SỐ') || kUpper.includes('LÀM TƯƠI')) {
    title = `TẦN SỐ QUÉT ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Chuyển động mượt mà, hạn chế xé hình';
  } else if (kUpper.includes('PHẢN HỒI') || kUpper.includes('ĐÁP ỨNG')) {
    title = `THỜI GIAN PHẢN HỒI ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Tốc độ phản hồi nhanh, hạn chế bóng mờ';
  } else if (kUpper.includes('TẤM NỀN') || kUpper.includes('PANEL')) {
    title = `TẤM NỀN ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Màu sắc chân thực, góc nhìn rộng 178°';
  } else if (kUpper.includes('ĐỘ SÁNG')) {
    title = `ĐỘ SÁNG ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Hiển thị rõ ràng trong mọi điều kiện ánh sáng';
  } else if (kUpper.includes('TƯƠNG PHẢN')) {
    title = `TỈ LỆ TƯƠNG PHẢN ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Hình ảnh có chiều sâu, sống động';
  } else if (kUpper.includes('TỈ LỆ') || kUpper.includes('TỶ LỆ')) {
    title = `TỈ LỆ KHUNG HÌNH ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Chuẩn tỉ lệ hiển thị sắc nét';
  } else if (kUpper.includes('MÃ SẢN PHẨM') || kUpper.includes('MÃ HIỆU') || kUpper.includes('MODEL')) {
    title = `MÃ HIỆU MODEL ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Chính hãng, bảo hành tiêu chuẩn';
  } else if (kUpper.includes('LOẠI MÀN') || kUpper.includes('KIỂU MÀN')) {
    title = 'LOẠI MÀN HÌNH';
    subtitle = vTrim || 'Màn hình phẳng cao cấp';
  } else if (kUpper.includes('HÃNG') || kUpper.includes('THƯƠNG HIỆU')) {
    title = `HÃNG SẢN XUẤT ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Chính hãng, bảo hành tiêu chuẩn';
  } else if (kUpper.includes('TRỌNG LƯỢNG')) {
    title = 'TRỌNG LƯỢNG';
    subtitle = vTrim || 'Thiết kế gọn gàng, tinh tế';
  } else if (kUpper.includes('GÓC NHÌN')) {
    title = `GÓC NHÌN ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Góc nhìn siêu rộng 178°/178° toàn diện';
  } else if (kUpper.includes('MÀU SẮC') || kUpper.includes('MÀU')) {
    title = `MÀU SẮC ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Dải màu sống động, chân thực';
  } else if (kUpper.includes('KẾT NỐI') || kUpper.includes('CỔNG')) {
    title = `CỔNG KẾT NỐI ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Tương thích đa dạng thiết bị PC, Laptop';
  } else if (kUpper.includes('VESA') || kUpper.includes('TREO TƯỜNG')) {
    title = `NGÀM VESA ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Dễ dàng lắp đặt ngàm treo tường';
  } else if (kUpper.includes('BẢO HÀNH')) {
    title = `BẢO HÀNH ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Chính hãng Quốc Việt Computer';
  } else {
    if (mainVal.length <= 16) {
      title = `${kUpper} ${mainVal.toUpperCase()}`;
      subtitle = subNote || '';
    } else {
      title = kUpper;
      subtitle = vTrim;
    }
  }

  title = title.replace(/[:\-–]\s*$/, '').trim();
  if (title.length > 32) {
    const words = title.split(' ');
    let acc = '';
    for (const w of words) {
      if ((acc + ' ' + w).trim().length <= 30) {
        acc = (acc + ' ' + w).trim();
      } else break;
    }
    title = acc || title.slice(0, 30);
  }

  const iconType = detectIconType(title + ' ' + subtitle);
  return { title, subtitle, iconType, val: mainVal || subtitle || title };
}

function parseSpecItems(rawSpecs, defaultCategory = 'monitor') {
  const defaultMonitorSpecs = [
    { title: 'KÍCH THƯỚC 21.5 INCH', subtitle: 'Kiểu dáng phẳng, viền mỏng', iconType: 'monitor' },
    { title: 'ĐỘ PHÂN GIẢI FULL HD', subtitle: '1920 x 1080, hình ảnh sắc nét', iconType: 'resolution' },
    { title: 'TẤM NỀN VA', subtitle: 'Màu sắc chân thực, góc nhìn rộng 178°', iconType: 'va' },
    { title: 'TẦN SỐ QUÉT 100Hz', subtitle: 'Hiển thị mượt mà, hạn chế xé hình', iconType: 'hz' },
    { title: 'THỜI GIAN PHẢN HỒI 5ms (GTG)', subtitle: 'Tốc độ nhanh, chuyển động mượt', iconType: 'ms' },
    { title: 'ĐỘ SÁNG 250 NITS', subtitle: 'Hiển thị tốt trong nhiều điều kiện', iconType: 'brightness' }
  ];

  const defaultVgaSpecs = [
    { title: 'NHÂN ĐỒ HỌA', subtitle: 'AMD Radeon™ RX 6500 XT (RDNA 2)', iconType: 'gpu' },
    { title: 'SỐ NHÂN STREAM', subtitle: '1024 Stream Processors đa luồng', iconType: 'stream' },
    { title: 'XUNG NHỊP GPU', subtitle: 'Boost Clock lên đến 2815 MHz', iconType: 'clock' },
    { title: 'DUNG LƯỢNG VRAM', subtitle: '4GB GDDR6 (Băng thông 64-bit)', iconType: 'vram' },
    { title: 'CHUẨN GIAO TIẾP', subtitle: 'PCI Express 4.0 thế hệ mới', iconType: 'pcie' },
    { title: 'TẢN NHIỆT KHÍ', subtitle: 'WINDFORCE 2X quạt xoay đảo chiều', iconType: 'resolution' }
  ];

  const trimmed = (rawSpecs || '').trim();
  if (!trimmed) {
    return defaultCategory === 'vga' ? defaultVgaSpecs : defaultMonitorSpecs;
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

  const items = lines.map(line => {
    // 1. Phân cách bởi Tab hoặc từ 2 khoảng trắng liên tiếp
    if (/\t+|\s{2,}/.test(line)) {
      const parts = line.split(/\t+|\s{2,}/).map(p => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        return formatSpecKeyVal(parts[0], parts.slice(1).join(' '));
      }
    }

    // 2. Phân cách bởi ' - ' hoặc ' | '
    if (line.includes(' - ') || line.includes(' | ')) {
      const sep = line.includes(' - ') ? ' - ' : ' | ';
      const parts = line.split(sep);
      return formatSpecKeyVal(parts[0], parts.slice(1).join(sep));
    }

    // 3. Phân cách bởi ':'
    if (line.includes(':')) {
      const parts = line.split(':');
      return formatSpecKeyVal(parts[0], parts.slice(1).join(':'));
    }

    // 4. Nhận diện theo từ khóa nhãn thông số phổ biến
    const knownLabels = [
      'hãng sản xuất', 'thương hiệu', 'nhà sản xuất',
      'loại màn hình', 'kiểu màn hình',
      'kích thước màn hình', 'kích cỡ màn hình', 'kích thước', 'kích cỡ',
      'độ phân giải màn hình', 'độ phân giải',
      'công nghệ tấm nền', 'công nghệ panel', 'tấm nền',
      'tốc độ làm tươi', 'tần số quét',
      'thời gian phản hồi', 'thời gian đáp ứng',
      'độ sáng màn hình', 'độ sáng',
      'độ tương phản', 'tỉ lệ tương phản', 'tương phản',
      'tỉ lệ màn hình', 'tỷ lệ khung hình', 'tỉ lệ khung hình', 'tỉ lệ',
      'góc nhìn', 'màu sắc', 'khả năng hiển thị màu',
      'chuẩn kết nối', 'cổng kết nối', 'kết nối',
      'chuẩn vesa', 'ngàm vesa', 'trọng lượng',
      'mã sản phẩm', 'mã hiệu', 'model',
      'nhân đồ họa', 'xung nhịp gpu', 'dung lượng vram', 'chuẩn giao tiếp'
    ];

    const lower = line.toLowerCase();
    for (const kl of knownLabels) {
      if (lower.startsWith(kl)) {
        const k = line.slice(0, kl.length).trim();
        const v = line.slice(kl.length).trim().replace(/^[:\-–\s]+/, '').trim();
        if (v) return formatSpecKeyVal(k, v);
      }
    }

    // 5. Mặc định dòng thuần chữ (tuyệt đối không bịa đặt subtitle)
    const words = line.split(' ');
    let title = '';
    let subtitle = '';
    if (words.length > 3) {
      title = words.slice(0, 2).join(' ').toUpperCase();
      subtitle = words.slice(2).join(' ');
    } else {
      title = line.toUpperCase();
      subtitle = '';
    }
    const iconType = detectIconType(title + ' ' + subtitle);
    return { title, subtitle, iconType, val: subtitle || title };
  });

  // TUYỆT ĐỐI KHÔNG TỰ TIỆN SPLICING HAY INJECT CÁC THÔNG SỐ GIẢ VÀO DANH SÁCH NGƯỜI DÙNG!
  return items;
}

function extractBottomBadges(specItems, fullName, isWhite = true, hasUserSpecs = false) {
  // 1. Chỉ dùng window.currentAiFooterBadges nếu người dùng KHÔNG tự nhập thông số
  if (!hasUserSpecs && global.currentAiFooterBadges && Array.isArray(global.currentAiFooterBadges) && global.currentAiFooterBadges.length >= 6) {
    return global.currentAiFooterBadges;
  }

  const isVga = (fullName || '').toLowerCase().includes('vga') || (fullName || '').toLowerCase().includes('card') || (fullName || '').toLowerCase().includes('rx ') || (fullName || '').toLowerCase().includes('rtx');
  const maxBadgeCount = isWhite ? 8 : 6;

  const slots = {};

  // Trích xuất từ fullName nếu có (VD: 21.5" hay FHD trong tên sản phẩm)
  const upperName = (fullName || '').toUpperCase();
  const nameSizeMatch = upperName.match(/(\d+(\.\d+)?\s*(INCH|"))/i) || upperName.match(/(\d+(\.\d+)?)\s*(?="|INCH)/i);
  if (nameSizeMatch) {
    const v = nameSizeMatch[0].includes('INCH') || nameSizeMatch[0].includes('"') ? nameSizeMatch[0].replace(/inch/i, '"').trim() : nameSizeMatch[0] + '"';
    slots.size = { iconType: 'monitor', val: v, label: 'KÍCH THƯỚC' };
  }
  if (upperName.includes('4K') || upperName.includes('UHD')) {
    slots.resolution = { iconType: 'resolution', val: '4K UHD', label: 'ĐỘ PHÂN GIẢI' };
  } else if (upperName.includes('2K') || upperName.includes('QHD')) {
    slots.resolution = { iconType: 'resolution', val: '2K QHD', label: 'ĐỘ PHÂN GIẢI' };
  } else if (upperName.includes('FHD') || upperName.includes('FULL HD') || upperName.includes('1080P')) {
    slots.resolution = { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' };
  }

  for (const item of (specItems || [])) {
    const text = `${item.title || ''} ${item.subtitle || ''}`.toUpperCase();

    // 1. Kích thước
    if (!slots.size && (text.includes('KÍCH THƯỚC') || text.includes('KÍCH CỠ') || text.includes('INCH') || text.includes('24.5') || text.includes('21.5') || text.includes('27') || text.includes('32'))) {
      const m = text.match(/(\d+(\.\d+)?\s*(INCH|"))/i) || text.match(/(\d+(\.\d+)?)/);
      if (m) {
        const v = m[0].includes('INCH') || m[0].includes('"') ? m[0].replace(/inch/i, '"').trim() : m[0] + '"';
        slots.size = { iconType: 'monitor', val: v, label: 'KÍCH THƯỚC' };
      }
    }

    // 2. Độ phân giải
    if (!slots.resolution && (text.includes('PHÂN GIẢI') || text.includes('FULL HD') || text.includes('FHD') || text.includes('1920') || text.includes('4K') || text.includes('2K') || text.includes('QHD') || text.includes('UHD'))) {
      const v = text.includes('4K') ? '4K UHD' : (text.includes('2K') ? '2K QHD' : 'FULL HD 1080P');
      slots.resolution = { iconType: 'resolution', val: v, label: 'ĐỘ PHÂN GIẢI' };
    }

    // 3. Tấm nền (Chỉ gán nếu trong văn bản thực sự có IPS, VA, OLED, TN)
    if (!slots.panel && (text.includes('TẤM NỀN') || text.includes('PANEL') || text.includes('IPS') || /\bVA\b/.test(text) || text.includes('OLED') || text.includes('TN') || text.includes('WLED'))) {
      const v = text.includes('IPS') ? 'TẤM NỀN IPS' : (text.includes('OLED') ? 'TẤM NỀN OLED' : (text.includes('TN') ? 'TẤM NỀN TN' : 'TẤM NỀN VA'));
      const ic = text.includes('IPS') ? 'ips' : 'va';
      slots.panel = { iconType: ic, val: v, label: 'CÔNG NGHỆ PANEL' };
    }

    // 4. Tần số quét
    if (!slots.hz && (text.includes('TẦN SỐ') || text.includes('QUÉT') || text.includes('HZ'))) {
      const m = text.match(/(\d+\s*HZ)/i) || text.match(/(\d+)/);
      if (m) {
        const v = m[0].toUpperCase().includes('HZ') ? m[0].toUpperCase() : m[0] + 'Hz';
        slots.hz = { iconType: 'hz', val: v, label: 'TẦN SỐ QUÉT' };
      }
    }

    // 5. Thời gian phản hồi
    if (!slots.ms && (text.includes('PHẢN HỒI') || text.includes('ĐÁP ỨNG') || text.includes('MS') || text.includes('GTG'))) {
      const m = text.match(/(\d+\s*MS(\s*GTG)?)/i) || text.match(/(\d+MS)/i) || text.match(/(\d+)/);
      if (m) {
        const v = m[0].toUpperCase().includes('MS') ? m[0] : m[0] + 'ms';
        slots.ms = { iconType: 'ms', val: v, label: 'THỜI GIAN PHẢN HỒI' };
      }
    }

    // 6. Độ sáng màn hình
    if (!slots.brightness && (text.includes('ĐỘ SÁNG') || text.includes('NITS') || text.includes('NIT') || text.includes('CD/M'))) {
      const m = text.match(/(\d+\s*CD\/M)/i) || text.match(/(\d+\s*NITS?)/i) || text.match(/(\d+)/);
      if (m) {
        const v = m[0].replace(/cd\/m.*$/i, 'NITS').replace(/nit.*$/i, 'NITS').trim();
        slots.brightness = { iconType: 'brightness', val: v.includes('NITS') ? v : v + ' NITS', label: 'ĐỘ SÁNG MÀN HÌNH' };
      }
    }

    // 7. Tương phản
    if (!slots.contrast && (text.includes('TƯƠNG PHẢN') || text.includes('1000:1') || text.includes('3000:1') || text.includes('4000:1'))) {
      const m = text.match(/(\d+:\d+)/);
      slots.contrast = { iconType: 'brightness', val: m ? m[0] : '1000:1', label: 'TỈ LỆ TƯƠNG PHẢN' };
    }

    // 8. Màu sắc
    if (!slots.color && (text.includes('TRIỆU MÀU') || text.includes('NTSC') || text.includes('SRGB') || (text.includes('MÀU SẮC') && text.includes('16.')))) {
      const m = text.match(/(\d+(\.\d+)?\s*TRIỆU MÀU)/i);
      slots.color = { iconType: 'resolution', val: m ? m[0] : '16.7 TRIỆU MÀU', label: 'KHẢ NĂNG HIỂN THỊ' };
    }

    // 9. Cổng kết nối
    if (!slots.ports && (text.includes('CỔNG KẾT NỐI') || text.includes('KẾT NỐI') || text.includes('HDMI') || text.includes('VGA') || text.includes('DISPLAYPORT'))) {
      let pVal = 'HDMI, VGA';
      if (text.includes('DISPLAYPORT') && text.includes('HDMI')) pVal = 'HDMI, DP';
      else if (text.includes('TYPE-C')) pVal = 'TYPE-C, HDMI';
      slots.ports = { iconType: 'resolution', val: pVal, label: 'CỔNG KẾT NỐI' };
    }

    // 10. VESA
    if (!slots.vesa && text.includes('VESA')) {
      const m = text.match(/(\d+\s*x\s*\d+)/i);
      slots.vesa = { iconType: 'resolution', val: m ? `VESA ${m[0]}` : 'VESA 75x75', label: 'NGÀM VESA' };
    }

    // VGA slots
    if (!slots.gpu && (text.includes('NHÂN ĐỒ HỌA') || text.includes('RADEON') || text.includes('GEFORCE') || text.includes('RTX') || text.includes('RX '))) {
      const m = text.match(/(RTX\s*\d+(\s*TI)?|RX\s*\d+(\s*XT)?)/i);
      slots.gpu = { iconType: 'gpu', val: m ? m[0] : 'GPU', label: 'NHÂN ĐỒ HỌA' };
    }
    if (!slots.vram && (text.includes('VRAM') || text.includes('GDDR'))) {
      const m = text.match(/(\d+GB(\s*GDDR\d+)?)/i);
      slots.vram = { iconType: 'vram', val: m ? m[0] : 'VRAM', label: 'DUNG LƯỢNG VRAM' };
    }
    if (!slots.clock && (text.includes('XUNG NHỊP') || text.includes('CLOCK') || text.includes('MHZ'))) {
      const m = text.match(/(\d+\s*MHZ)/i);
      slots.clock = { iconType: 'clock', val: m ? m[0] : 'BOOST CLOCK', label: 'XUNG NHỊP GPU' };
    }
  }

  // NẾU NGƯỜI DÙNG TỰ NHẬP THÔNG SỐ (hasUserSpecs = true):
  // TUYỆT ĐỐI KHÔNG TỰ CHÈN THÔNG SỐ MẶC ĐỊNH GIẢ!
  if (hasUserSpecs) {
    const userBadges = [];
    const usedTitles = new Set();

    // 1. Thêm các slot đã nhận diện được từ nội dung nhập liệu hoặc tên sản phẩm
    const recognizedList = isVga
      ? [slots.gpu, slots.vram, slots.clock]
      : [slots.size, slots.resolution, slots.panel, slots.hz, slots.ms, slots.brightness, slots.contrast, slots.color, slots.ports, slots.vesa];

    for (const b of recognizedList) {
      if (b && !usedTitles.has(b.label) && !usedTitles.has(b.val)) {
        userBadges.push(b);
        usedTitles.add(b.label);
        usedTitles.add(b.val);
      }
    }

    // 2. Nếu còn chỗ, lấp đầy bằng các dòng thông số khác mà người dùng nhập
    for (const item of (specItems || [])) {
      if (userBadges.length >= maxBadgeCount) break;
      const bVal = (item.subtitle || item.val || item.title || '').trim();
      const bLabel = (item.title || 'THÔNG SỐ').trim();
      if (!usedTitles.has(bLabel) && !usedTitles.has(bVal)) {
        let displayVal = bVal;
        if (displayVal.length > 18) displayVal = displayVal.slice(0, 16) + '..';
        let displayLabel = bLabel;
        if (displayLabel.length > 18) displayLabel = displayLabel.slice(0, 16) + '..';

        userBadges.push({
          iconType: item.iconType || 'resolution',
          val: displayVal,
          label: displayLabel
        });
        usedTitles.add(bLabel);
        usedTitles.add(bVal);
      }
    }

    if (userBadges.length > 0) {
      return userBadges.slice(0, maxBadgeCount);
    }
  }

  // TRƯỜNG HỢP MẶC ĐỊNH (NGƯỜI DÙNG KHÔNG NHẬP GÌ)
  if (isVga) {
    const canonicalVgaOrder = [
      slots.gpu || { iconType: 'gpu', val: 'RX 6500 XT', label: 'NHÂN ĐỒ HỌA' },
      slots.vram || { iconType: 'vram', val: '4GB GDDR6', label: 'DUNG LƯỢNG VRAM' },
      slots.clock || { iconType: 'clock', val: '2815 MHz', label: 'XUNG NHỊP BOOST' },
      { iconType: 'stream', val: '1024 CORES', label: 'STREAM PROCESSORS' },
      { iconType: 'pcie', val: 'PCIe 4.0', label: 'CHUẨN GIAO TIẾP' },
      { iconType: 'resolution', val: 'WINDFORCE 2X', label: 'TẢN NHIỆT KÉP' }
    ];
    return canonicalVgaOrder.slice(0, maxBadgeCount);
  }

  const canonicalMonitorOrder = [
    slots.size || { iconType: 'monitor', val: '24.5"', label: 'KÍCH THƯỚC' },
    slots.resolution || { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' },
    slots.panel || { iconType: 'ips', val: 'TẤM NỀN IPS', label: 'CÔNG NGHỆ PANEL' },
    slots.hz || { iconType: 'hz', val: '100Hz', label: 'TẦN SỐ QUÉT' },
    slots.ms || { iconType: 'ms', val: '5ms GTG', label: 'THỜI GIAN PHẢN HỒI' },
    slots.brightness || { iconType: 'brightness', val: '250 NITS', label: 'ĐỘ SÁNG MÀN HÌNH' },
    slots.contrast || slots.color || { iconType: 'brightness', val: '1000:1', label: 'TỈ LỆ TƯƠNG PHẢN' },
    slots.ports || slots.vesa || slots.color || { iconType: 'resolution', val: 'HDMI, VGA', label: 'CỔNG KẾT NỐI' }
  ];

  return canonicalMonitorOrder.slice(0, maxBadgeCount);
}

// TEST CASE TỪ USER SCREENSHOT
const userInput = `husdhfgygsffh
gsjhsdghjgsfj
hsgfhsggfjg
ghdghsghkg
hegfyufu
gfgyyusugfyu
gfsgfg`;

const fullName = 'Màn hình vi tính DELL E2222H 21.5" FHD (E2222H)';

const parsed = parseSpecItems(userInput, 'monitor');
console.log('Parsed spec count:', parsed.length);
assert.strictEqual(parsed.length, 7, 'Phải đúng chính xác 7 dòng người dùng nhập!');

parsed.forEach((it, idx) => {
  console.log(`[${idx + 1}] Title: "${it.title}", Subtitle: "${it.subtitle}", icon: "${it.iconType}"`);
});

const badges = extractBottomBadges(parsed, fullName, true, true);
console.log('\nExtracted badges for user input:');
badges.forEach((b, idx) => {
  console.log(`Badge [${idx + 1}]: val="${b.val}", label="${b.label}", icon="${b.iconType}"`);
});

const hasFakeHz = badges.some(b => b.val === '100Hz');
const hasFakeMs = badges.some(b => b.val === '5ms GTG');
const hasFakeBrightness = badges.some(b => b.val === '250 NITS');
const hasFakePanel = badges.some(b => b.val === 'TẤM NỀN VA');

console.log('\nHas fake 100Hz:', hasFakeHz);
console.log('Has fake 5ms GTG:', hasFakeMs);
console.log('Has fake 250 NITS:', hasFakeBrightness);
console.log('Has fake TẤM NỀN VA:', hasFakePanel);

assert.strictEqual(hasFakeHz, false, 'Không được có 100Hz giả mạo!');
assert.strictEqual(hasFakeMs, false, 'Không được có 5ms GTG giả mạo!');
assert.strictEqual(hasFakeBrightness, false, 'Không được có 250 NITS giả mạo!');
assert.strictEqual(hasFakePanel, false, 'Không được có TẤM NỀN VA giả mạo!');

console.log('\nALL STRICT SPEC ASSERTIONS PASSED PERFECTLY!');
