const fs = require('fs');

function detectIconType(text) {
  const t = (text || '').toLowerCase();
  if (t.includes('kích thước') || t.includes('màn hình') || t.includes('inch')) return 'monitor';
  if (t.includes('phân giải') || t.includes('1080') || t.includes('fhd') || t.includes('2k') || t.includes('4k')) return 'resolution';
  if (t.includes('ips')) return 'ips';
  if (t.includes('va')) return 'va';
  if (t.includes('tần số') || t.includes('hz')) return 'hz';
  if (t.includes('phản hồi') || t.includes('ms')) return 'ms';
  if (t.includes('sáng') || t.includes('nits') || t.includes('cd/m')) return 'brightness';
  if (t.includes('vga') || t.includes('gpu') || t.includes('card')) return 'gpu';
  if (t.includes('vram')) return 'vram';
  if (t.includes('clock') || t.includes('xung')) return 'clock';
  return 'monitor';
}

function formatSpecKeyVal(k, v) {
  const kUpper = (k || '').toUpperCase().trim();
  const vTrim = (v || '').trim();

  const parenMatch = vTrim.match(/^(.*?)\s*\((.*?)\)$/);
  let mainVal = vTrim;
  let subNote = '';
  if (parenMatch) {
    mainVal = parenMatch[1].trim();
    subNote = parenMatch[2].trim();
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
    subtitle = 'Chuyển động mượt mà, hạn chế xé hình';
  } else if (kUpper.includes('PHẢN HỒI') || kUpper.includes('ĐÁP ỨNG')) {
    title = `THỜI GIAN PHẢN HỒI ${mainVal}`.toUpperCase();
    subtitle = 'Tốc độ phản hồi nhanh, hạn chế bóng mờ';
  } else if (kUpper.includes('TẤM NỀN') || kUpper.includes('PANEL')) {
    title = `TẤM NỀN ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Màu sắc chân thực, góc nhìn rộng 178°';
  } else if (kUpper.includes('ĐỘ SÁNG')) {
    title = `ĐỘ SÁNG ${mainVal}`.toUpperCase();
    subtitle = 'Hiển thị rõ ràng trong mọi điều kiện ánh sáng';
  } else if (kUpper.includes('TƯƠNG PHẢN')) {
    title = `TỈ LỆ TƯƠNG PHẢN ${mainVal}`.toUpperCase();
    subtitle = 'Hình ảnh có chiều sâu, sống động';
  } else if (kUpper.includes('TỈ LỆ') || kUpper.includes('TỶ LỆ')) {
    title = `TỈ LỆ KHUNG HÌNH ${mainVal}`.toUpperCase();
    subtitle = 'Chuẩn tỉ lệ hiển thị sắc nét';
  } else if (kUpper.includes('MÃ SẢN PHẨM') || kUpper.includes('MÃ HIỆU') || kUpper.includes('MODEL')) {
    title = `MÃ HIỆU MODEL ${mainVal}`.toUpperCase();
    subtitle = subNote || vTrim || 'Chính hãng, bảo hành tiêu chuẩn';
  } else if (kUpper.includes('LOẠI MÀN') || kUpper.includes('KIỂU MÀN')) {
    title = 'LOẠI MÀN HÌNH';
    subtitle = vTrim || 'Màn hình phẳng cao cấp';
  } else if (kUpper.includes('HÃNG') || kUpper.includes('THƯƠNG HIỆU')) {
    title = `HÃNG SẢN XUẤT ${mainVal}`.toUpperCase();
    subtitle = subNote || (mainVal ? `Thương hiệu ${mainVal} chính hãng` : 'Chính hãng, bảo hành tiêu chuẩn');
  } else if (kUpper.includes('TRỌNG LƯỢNG')) {
    title = 'TRỌNG LƯỢNG';
    subtitle = vTrim || 'Thiết kế gọn gàng, tinh tế';
  } else if (kUpper.includes('GÓC NHÌN')) {
    title = `GÓC NHÌN ${mainVal}`.toUpperCase();
    subtitle = 'Góc nhìn siêu rộng 178°/178° toàn diện';
  } else if (kUpper.includes('MÀU SẮC') || kUpper.includes('MÀU')) {
    title = `MÀU SẮC ${mainVal}`.toUpperCase();
    subtitle = 'Dải màu sống động, chân thực';
  } else if (kUpper.includes('KẾT NỐI') || kUpper.includes('CỔNG')) {
    title = `CỔNG KẾT NỐI ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Tương thích đa dạng thiết bị PC, Laptop';
  } else if (kUpper.includes('VESA') || kUpper.includes('TREO TƯỜNG')) {
    title = `NGÀM VESA ${mainVal}`.toUpperCase();
    subtitle = 'Dễ dàng lắp đặt ngàm treo tường';
  } else if (kUpper.includes('BẢO HÀNH')) {
    title = `BẢO HÀNH ${mainVal}`.toUpperCase();
    subtitle = 'Chính hãng Quốc Việt Computer';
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
  return { title, subtitle, iconType, val: mainVal || vTrim || title };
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
    if (/\t+|\s{2,}/.test(line)) {
      const parts = line.split(/\t+|\s{2,}/).map(p => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        return formatSpecKeyVal(parts[0], parts.slice(1).join(' '));
      }
    }
    if (line.includes(' - ') || line.includes(' | ')) {
      const sep = line.includes(' - ') ? ' - ' : ' | ';
      const parts = line.split(sep);
      return formatSpecKeyVal(parts[0], parts.slice(1).join(sep));
    }
    if (line.includes(':')) {
      const parts = line.split(':');
      return formatSpecKeyVal(parts[0], parts.slice(1).join(':'));
    }

    const words = line.split(' ');
    let title = '';
    let subtitle = '';
    if (words.length > 3) {
      title = words.slice(0, 2).join(' ').toUpperCase();
      subtitle = words.slice(2).join(' ');
    } else {
      title = line.toUpperCase();
      subtitle = ''; // Không chèn phụ đề giả
    }
    const iconType = detectIconType(title + ' ' + subtitle);
    return { title, subtitle, iconType, val: subtitle || title };
  });

  // TUYỆT ĐỐI KHÔNG TỰ Ý CHÈN THÊM THÔNG SỐ VÀO DỮ LIỆU NGƯỜI DÙNG!
  return items;
}

function extractBottomBadges(specItems, fullName, isWhite = true, hasUserSpecs = false) {
  // Chỉ dùng AI footer badges nếu người dùng không tự nhập thông số
  if (!hasUserSpecs && window?.currentAiFooterBadges && Array.isArray(window.currentAiFooterBadges) && window.currentAiFooterBadges.length >= 6) {
    return window.currentAiFooterBadges;
  }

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
    if (!slots.resolution && (text.includes('PHÂN GIẢI') || text.includes('FULL HD') || text.includes('FHD') || text.includes('1920') || text.includes('4K') || text.includes('2K'))) {
      const v = text.includes('4K') ? '4K UHD' : (text.includes('2K') ? '2K QHD' : 'FULL HD 1080P');
      slots.resolution = { iconType: 'resolution', val: v, label: 'ĐỘ PHÂN GIẢI' };
    }
    if (!slots.panel && (text.includes('TẤM NỀN') || text.includes('PANEL') || text.includes('IPS') || /\bVA\b/.test(text) || text.includes('OLED'))) {
      const v = text.includes('IPS') ? 'TẤM NỀN IPS' : (text.includes('OLED') ? 'TẤM NỀN OLED' : 'TẤM NỀN VA');
      slots.panel = { iconType: text.includes('IPS') ? 'ips' : 'va', val: v, label: 'CÔNG NGHỆ PANEL' };
    }
    if (!slots.hz && (text.includes('TẦN SỐ') || text.includes('QUÉT') || text.includes('HZ'))) {
      const m = text.match(/(\d+\s*HZ)/i) || text.match(/(\d+)/);
      if (m) {
        const v = m[0].toUpperCase().includes('HZ') ? m[0].toUpperCase() : m[0] + 'Hz';
        slots.hz = { iconType: 'hz', val: v, label: 'TẦN SỐ QUÉT' };
      }
    }
    if (!slots.ms && (text.includes('PHẢN HỒI') || text.includes('ĐÁP ỨNG') || text.includes('MS'))) {
      const m = text.match(/(\d+\s*MS(\s*GTG)?)/i) || text.match(/(\d+MS)/i);
      if (m) {
        const v = m[0].toUpperCase().includes('MS') ? m[0] : m[0] + 'ms';
        slots.ms = { iconType: 'ms', val: v, label: 'THỜI GIAN PHẢN HỒI' };
      }
    }
    if (!slots.brightness && (text.includes('ĐỘ SÁNG') || text.includes('NITS') || text.includes('NIT') || text.includes('CD/M'))) {
      const m = text.match(/(\d+\s*CD\/M)/i) || text.match(/(\d+\s*NITS?)/i);
      if (m) {
        const v = m[0].replace(/cd\/m.*$/i, 'NITS').replace(/nit.*$/i, 'NITS').trim();
        slots.brightness = { iconType: 'brightness', val: v.includes('NITS') ? v : v + ' NITS', label: 'ĐỘ SÁNG MÀN HÌNH' };
      }
    }
    if (!slots.contrast && (text.includes('TƯƠNG PHẢN') || text.includes('1000:1') || text.includes('3000:1'))) {
      const m = text.match(/(\d+:\d+)/);
      if (m) slots.contrast = { iconType: 'brightness', val: m[0], label: 'TỈ LỆ TƯƠNG PHẢN' };
    }
    if (!slots.ports && (text.includes('CỔNG KẾT NỐI') || text.includes('KẾT NỐI') || text.includes('HDMI') || text.includes('VGA') || text.includes('DISPLAYPORT'))) {
      slots.ports = { iconType: 'resolution', val: item.val || 'HDMI, VGA', label: 'CỔNG KẾT NỐI' };
    }
    // VGA slots
    if (!slots.gpu && (text.includes('NHÂN ĐỒ HỌA') || text.includes('RADEON') || text.includes('GEFORCE') || text.includes('RTX') || text.includes('RX '))) {
      const m = text.match(/(RTX\s*\d+(\s*TI)?|RX\s*\d+(\s*XT)?)/i);
      slots.gpu = { iconType: 'gpu', val: m ? m[0] : (item.val || 'GPU'), label: 'NHÂN ĐỒ HỌA' };
    }
    if (!slots.vram && (text.includes('VRAM') || text.includes('GDDR'))) {
      const m = text.match(/(\d+GB(\s*GDDR\d+)?)/i);
      slots.vram = { iconType: 'vram', val: m ? m[0] : (item.val || 'VRAM'), label: 'DUNG LƯỢNG VRAM' };
    }
    if (!slots.clock && (text.includes('XUNG NHỊP') || text.includes('CLOCK') || text.includes('MHZ'))) {
      const m = text.match(/(\d+\s*MHZ)/i);
      slots.clock = { iconType: 'clock', val: m ? m[0] : (item.val || 'BOOST CLOCK'), label: 'XUNG NHỊP GPU' };
    }
  }

  // Thu thập các huy hiệu đã nhận diện từ dữ liệu của người dùng
  const userBadges = [];
  const monitorOrderKeys = ['size', 'resolution', 'panel', 'hz', 'ms', 'brightness', 'contrast', 'ports'];
  const vgaOrderKeys = ['gpu', 'vram', 'clock', 'resolution', 'ports'];
  const orderKeys = isVga ? vgaOrderKeys : monitorOrderKeys;

  for (const k of orderKeys) {
    if (slots[k]) userBadges.push(slots[k]);
  }

  // NẾU NGƯỜI DÙNG TỰ NHẬP THÔNG SỐ:
  // Lấy các thông số còn lại của người dùng để bổ sung đủ các ô chân trang (TUYỆT ĐỐI KHÔNG BỊA THÔNG SỐ GIẢ!)
  if (hasUserSpecs) {
    for (const item of (specItems || [])) {
      if (userBadges.length >= maxBadgeCount) break;
      const t = (item.title || '').trim();
      const s = (item.subtitle || '').trim();
      const alreadyIn = userBadges.some(b => (b.val && (b.val.includes(t) || (s && b.val.includes(s)))) || (b.label && (b.label.includes(t) || (s && b.label.includes(s)))));
      if (!alreadyIn && (t || s)) {
        let val = (item.val || s || t).toUpperCase();
        if (val.length > 14) val = val.slice(0, 13) + '..';
        let label = (s ? t : 'TÍNH NĂNG').toUpperCase();
        if (label.length > 16) label = label.slice(0, 15) + '..';
        userBadges.push({
          iconType: item.iconType || 'monitor',
          val,
          label
        });
      }
    }
    // Trả về chính xác các huy hiệu từ dữ liệu người dùng nhập
    if (userBadges.length > 0) {
      return userBadges.slice(0, maxBadgeCount);
    }
  }

  // CHỈ DÙNG MẪU MẶC ĐỊNH KHI FORM THÔNG SỐ HOÀN TOÀN TRỐNG (MẪU MẪU BAN ĐẦU)
  if (isVga) {
    return [
      slots.gpu || { iconType: 'gpu', val: 'RX 6500 XT', label: 'NHÂN ĐỒ HỌA' },
      slots.vram || { iconType: 'vram', val: '4GB GDDR6', label: 'DUNG LƯỢNG VRAM' },
      slots.clock || { iconType: 'clock', val: '2815 MHz', label: 'XUNG NHỊP BOOST' },
      { iconType: 'stream', val: '1024 CORES', label: 'STREAM PROCESSORS' },
      { iconType: 'pcie', val: 'PCIe 4.0', label: 'CHUẨN GIAO TIẾP' },
      { iconType: 'resolution', val: 'WINDFORCE 2X', label: 'TẢN NHIỆT KÉP' }
    ].slice(0, maxBadgeCount);
  }

  return [
    slots.size || { iconType: 'monitor', val: '24.5"', label: 'KÍCH THƯỚC' },
    slots.resolution || { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' },
    slots.panel || { iconType: 'ips', val: 'TẤM NỀN IPS', label: 'CÔNG NGHỆ PANEL' },
    slots.hz || { iconType: 'hz', val: '100Hz', label: 'TẦN SỐ QUÉT' },
    slots.ms || { iconType: 'ms', val: '5ms GTG', label: 'THỜI GIAN PHẢN HỒI' },
    slots.brightness || { iconType: 'brightness', val: '250 NITS', label: 'ĐỘ SÁNG MÀN HÌNH' },
    slots.contrast || { iconType: 'brightness', val: '1000:1', label: 'TỈ LỆ TƯƠNG PHẢN' },
    slots.ports || { iconType: 'resolution', val: 'HDMI, VGA', label: 'CỔNG KẾT NỐI' }
  ].slice(0, maxBadgeCount);
}

// TEST 1: User's image test
console.log('=== TEST 1: User test input from screenshot ===');
const userText = `husdhfgygsffh
gsjhsdghjgsfj
hsgfhsggfjg
ghdqhsghkg
hegfyufu
gfgfyusugfyu
gfsgfg`;
const title1 = 'Màn hình vi tính DELL E2222H 21.5" FHD (E2222H)';
const items1 = parseSpecItems(userText, 'monitor');
console.log('Items length:', items1.length, '(MUST BE EXACTLY 7!)');
items1.forEach((it, i) => console.log(`  ${i+1}. [${it.title}] => [${it.subtitle || '(no subtitle)'}]`));

const badges1 = extractBottomBadges(items1, title1, true, true);
console.log('Badges count:', badges1.length);
badges1.forEach((b, i) => console.log(`  Badge ${i+1}: [${b.val}] - [${b.label}]`));

// TEST 2: Real monitor input
console.log('\n=== TEST 2: Real monitor input ===');
const realText = `Kích cỡ màn hình: 24.5"
Độ phân giải: 1920 x 1080
Tấm nền: IPS
Tần số quét: 144Hz
Thời gian phản hồi: 1ms
Độ sáng: 300 cd/m2`;
const title2 = 'Màn hình VSP IP2510W1 24.5 inch';
const items2 = parseSpecItems(realText, 'monitor');
console.log('Items length:', items2.length, '(MUST BE EXACTLY 6!)');
const badges2 = extractBottomBadges(items2, title2, true, true);
console.log('Badges count:', badges2.length);
badges2.forEach((b, i) => console.log(`  Badge ${i+1}: [${b.val}] - [${b.label}]`));
