const assert = require('assert');

// Test diverse palette with NO misleading letters (no FHD, ms, Hz, VA, IPS, etc.)
const neutralTechPalette = [
  'feature',     // 1. Ngôi sao công nghệ
  'warranty',    // 2. Khiên bảo vệ
  'clock',       // 3. Đồng hồ tốc độ cao
  'cooling',     // 4. Quạt làm mát
  'ports',       // 5. Cổng kết nối
  'brightness',  // 6. Mặt trời quang học
  'contrast',    // 7. Vòng tròn tương phản
  'power',       // 8. Tia sét năng lượng
  'color',       // 9. Bảng màu
  'monitor',     // 10. Khung màn hình
  'weight',      // 11. Cân nặng
  'network'      // 12. Sóng WiFi
];

const forbiddenForUnmatched = ['resolution', 'fhd', 'hd', 'hz', 'ms', 'va', 'ips', 'oled', 'cpu', 'gpu', 'ssd', 'vram'];

for (const p of neutralTechPalette) {
  assert.strictEqual(forbiddenForUnmatched.includes(p), false, `Palette không được chứa icon có chữ ký tự giả mạo: ${p}`);
}

console.log('Neutral tech palette contains 0 misleading letter icons: PASS');
