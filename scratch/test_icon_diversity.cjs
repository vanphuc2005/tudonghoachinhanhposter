const assert = require('assert');

function detectIconType(text, itemIndex = 0) {
  const t = (text || '').toLowerCase();

  // 1. Cổng kết nối & Ngàm VESA
  if (t.includes('kết nối') || t.includes('hdmi') || (t.includes('vga') && (t.includes('cổng') || t.includes('kết nối'))) || t.includes('cổng') || t.includes('port') || t.includes('type-c') || t.includes('dp') || t.includes('displayport') || t.includes('thunderbolt') || t.includes('dvi')) {
    return 'ports';
  }
  if (t.includes('vesa') || t.includes('ngàm') || t.includes('khung treo') || t.includes('chuẩn ngàm') || t.includes('treo tường') || t.includes('chân đế') || t.includes('pivot') || t.includes('nâng hạ')) {
    return 'vesa';
  }

  // 2. Tần số quét & Tốc độ làm tươi
  if (t.includes('tần số') || t.includes('quét') || t.includes('làm tươi') || t.includes('hz') || t.includes('fps') || t.includes('g-sync') || t.includes('freesync') || t.includes('refresh')) {
    return 'hz';
  }

  // 3. Thời gian phản hồi / Tốc độ đáp ứng
  if (t.includes('phản hồi') || t.includes('đáp ứng') || t.includes('gtg') || t.includes('mprt') || (/\b\d+(\.\d+)?\s*ms\b/i.test(t)) || t.includes('ms (gtg)') || t.includes('response')) {
    return 'ms';
  }

  // 4. Màn hình & Tấm nền
  if (t.includes('oled') || t.includes('amoled') || t.includes('mini led')) return 'oled';
  if (t.includes('ips') || t.includes('ah-ips') || t.includes('fast ips')) return 'ips';
  if (t.includes('tấm nền') || t.includes('panel') || /\bva\b/i.test(t) || t.includes('cong') || t.includes('curved')) return 'va';
  if (t.includes('phân giải') || t.includes('full hd') || t.includes('fhd') || t.includes('4k') || t.includes('2k') || t.includes('qhd') || t.includes('uhd') || t.includes('1080p') || t.includes('1440p') || t.includes('2160p') || t.includes('pixel') || t.includes('retina')) return 'resolution';
  if (t.includes('kích thước') || t.includes('kích cỡ') || t.includes('màn hình') || t.includes('inch') || t.includes('display') || t.includes('size')) return 'monitor';

  // 5. Độ sáng & Độ tương phản
  if (t.includes('độ sáng') || t.includes('nits') || t.includes('nit') || t.includes('bright') || t.includes('cd/m') || t.includes('hdr')) return 'brightness';
  if (t.includes('tương phản') || t.includes('contrast')) return 'contrast';

  // 6. Màu sắc & Dải màu
  if (t.includes('màu') || t.includes('color') || t.includes('srgb') || t.includes('ntsc') || t.includes('dci') || t.includes('adobe rgb') || t.includes('triệu màu') || t.includes('tỷ màu') || t.includes('10-bit') || t.includes('8-bit')) return 'color';

  // 7. Card đồ họa (VGA) & Xung nhịp
  if (t.includes('nhân đồ họa') || t.includes('gpu') || t.includes('vga') || t.includes('card') || t.includes('geforce') || t.includes('radeon') || t.includes('rtx') || t.includes('gtx')) return 'gpu';
  if (t.includes('stream') || t.includes('core') || t.includes('cuda') || t.includes('nhân')) return 'stream';
  if (t.includes('xung') || t.includes('mhz') || t.includes('ghz') || t.includes('clock') || t.includes('boost') || t.includes('tốc độ')) return 'clock';
  if (t.includes('vram') || t.includes('gddr')) return 'vram';
  if (t.includes('pcie') || t.includes('bus') || t.includes('giao tiếp')) return 'pcie';

  // 8. Vi xử lý CPU & RAM & Ổ cứng
  if (t.includes('cpu') || t.includes('vi xử lý') || t.includes('chip') || t.includes('intel') || t.includes('ryzen') || t.includes('core i')) return 'cpu';
  if (t.includes('ram') || t.includes('bộ nhớ trong') || t.includes('ddr4') || t.includes('ddr5')) return 'ram';
  if (t.includes('ssd') || t.includes('hdd') || t.includes('ổ cứng') || t.includes('nvme') || t.includes('m.2') || t.includes('dung lượng') || t.includes('lưu trữ') || t.includes('storage') || t.includes('rom')) return 'storage';

  // 9. Tản nhiệt, Nguồn, Bảo hành, Âm thanh, Mạng, Trọng lượng
  if (t.includes('tản nhiệt') || t.includes('quạt') || t.includes('fan') || t.includes('cooling') || t.includes('windforce') || t.includes('khí') || t.includes('nước') || t.includes('heatsink')) return 'cooling';
  if (t.includes('nguồn') || t.includes('công suất') || t.includes('psu') || t.includes('watt') || /\b\d+w\b/i.test(t) || t.includes('pin') || t.includes('battery') || t.includes('power')) return 'power';
  if (t.includes('bảo hành') || t.includes('chính hãng') || t.includes('cam kết') || t.includes('an tâm') || t.includes('tháng') || t.includes('năm') || t.includes('warranty') || t.includes('security')) return 'warranty';
  if (t.includes('âm thanh') || t.includes('loa') || t.includes('speaker') || t.includes('audio') || t.includes('sound') || t.includes('mic') || t.includes('tai nghe')) return 'audio';
  if (t.includes('mạng') || t.includes('wifi') || t.includes('wi-fi') || t.includes('bluetooth') || t.includes('lan') || t.includes('ethernet') || t.includes('không dây')) return 'network';
  if (t.includes('trọng lượng') || t.includes('cân nặng') || t.includes('kg') || t.includes('gram') || t.includes('weight')) return 'weight';
  if (t.includes('thiết kế') || t.includes('viền mỏng') || t.includes('kim loại') || t.includes('led') || t.includes('rgb') || t.includes('tính năng') || t.includes('chống lóa') || t.includes('flicker') || t.includes('eye care')) return 'feature';

  // 10. MẶC ĐỊNH CHO CÁC DÒNG CHỮ CHƯA KHỚP TỪ KHÓA (HOẶC NHẬP TỰ DO)
  const diverseTechPalette = [
    'monitor',     // 1. Hiển thị / Màn hình
    'resolution',  // 2. Chuẩn phân giải cao
    'hz',          // 3. Tần số quét mượt mà
    'brightness',  // 4. Độ sáng
    'ports',       // 5. Cổng kết nối
    'ips',         // 6. Tấm nền góc rộng
    'ms',          // 7. Thời gian đáp ứng
    'warranty',    // 8. Chất lượng chính hãng Quốc Việt
    'feature',     // 9. Tính năng công nghệ nổi bật
    'cooling',     // 10. Hiệu năng & Tản nhiệt
    'clock',       // 11. Xung nhịp tốc độ cao
    'color'        // 12. Dải màu sống động
  ];

  const idx = Math.abs(Number(itemIndex) || 0) % diverseTechPalette.length;
  return diverseTechPalette[idx];
}

console.log('=== TEST 1: User Arbitrary Input from Screenshot ===');
const userLines = [
  'GFHASGFHJSGHJF',
  'GHJDFGUDS',
  'HJHGDJHF',
  'BHSGFHJSG',
  'HFGSHJGDSH',
  'HFHJSGHF',
  'HVDHSFFGY',
  'HBHJSD'
];

const icons1 = userLines.map((line, idx) => detectIconType(line, idx));
console.log('User arbitrary lines icons:');
icons1.forEach((ic, idx) => console.log(`  Row ${idx + 1} [${userLines[idx]}]: icon = "${ic}"`));

// Check that icons are diverse and NOT all 'monitor'
const uniqueIcons = new Set(icons1);
console.log('Unique icons count:', uniqueIcons.size, 'out of', userLines.length);
assert.strictEqual(uniqueIcons.size, 8, 'Tất cả 8 dòng không trùng lặp icon!');

// Check that no two adjacent rows share the same icon
for (let i = 0; i < icons1.length - 1; i++) {
  assert.notStrictEqual(icons1[i], icons1[i + 1], `Hàng ${i + 1} và ${i + 2} không được trùng icon!`);
}

console.log('\n=== TEST 2: Real Technical Specifications ===');
const realSpecs = [
  { text: 'Kích cỡ màn hình: 27 inch viền mỏng', expected: 'monitor' },
  { text: 'Độ phân giải: 2560 x 1440 2K QHD', expected: 'resolution' },
  { text: 'Công nghệ tấm nền: Fast IPS cao cấp', expected: 'ips' },
  { text: 'Tần số quét: 180Hz siêu mượt', expected: 'hz' },
  { text: 'Thời gian đáp ứng: 0.5ms (GTG)', expected: 'ms' },
  { text: 'Độ sáng: 400 nits hiển thị rõ nét', expected: 'brightness' },
  { text: 'Tỉ lệ tương phản: 1000:1 có chiều sâu', expected: 'contrast' },
  { text: 'Dải màu: 99% sRGB 16.7 triệu màu', expected: 'color' },
  { text: 'Cổng kết nối: HDMI 2.0, DisplayPort 1.4', expected: 'ports' },
  { text: 'Hỗ trợ ngàm VESA: 100 x 100 mm', expected: 'vesa' },
  { text: 'Bảo hành: 36 tháng chính hãng Quốc Việt', expected: 'warranty' },
  { text: 'Tích hợp loa kép âm thanh sống động', expected: 'audio' }
];

realSpecs.forEach((item, idx) => {
  const actual = detectIconType(item.text, idx);
  console.log(`Spec ${idx + 1}: "${item.text.slice(0, 30)}..." => icon = "${actual}" (expected "${item.expected}")`);
  assert.strictEqual(actual, item.expected, `Icon cho "${item.text}" phải là "${item.expected}"`);
});

console.log('\n>>> ALL ICON TESTS PASSED 100% SUCCESFULLY! <<<');
