import fs from 'node:fs';

const appJs = fs.readFileSync('public/app.js', 'utf8');

const fnTitleMatch = appJs.match(/function parsePosterTitle[\s\S]*?return \{ line1, bannerText, subCode \};\s*\}/);
const parsePosterTitle = new Function('fullName', 'brand', 'isVga', fnTitleMatch[0].replace(/^function parsePosterTitle[^{]*\{/, '').replace(/\}$/, ''));

const fnSpecMatch = appJs.match(/function parseSpecItems[\s\S]*?return items;\s*\}/);
const parseSpecItems = new Function('rawSpecs', 'defaultCategory', 'detectIconType', fnSpecMatch[0].replace(/^function parseSpecItems[^{]*\{/, '').replace(/\}$/, ''));

console.log('=== TEST 1: User Monitor ===');
const title1 = parsePosterTitle('Màn hình DELL (E2222H)', 'DELL', false);
console.log('Title 1:', title1);

const specs1 = parseSpecItems(`KÍCH THƯỚC 21.5 INCH: Kiểu dáng phẳng, viền mỏng thanh lịch
ĐỘ PHÂN GIẢI FULL HD: 1920 x 1080 hình ảnh sắc nét, sống động
TẤM NỀN VA: Màu sắc chân thực, góc nhìn rộng 178°
TẦN SỐ QUÉT 100Hz: Hiển thị mượt mà, hạn chế tối đa xé hình
THỜI GIAN PHẢN HỒI 5ms GTG: Tốc độ phản hồi nhanh, mượt
ĐỘ SÁNG 250 NITS: Hiển thị rõ ràng trong mọi điều kiện ánh sáng`, 'monitor', () => 'monitor');

console.log('Specs 1:');
specs1.forEach((s, idx) => {
  console.log(`  [${idx + 1}] Title: "${s.title}" | Subtitle: "${s.subtitle}"`);
});

console.log('=== TEST 2: User VGA ===');
const title2 = parsePosterTitle('Card màn hình Gigabyte Radeon™ RX 6500 XT EAGLE 4G (GV-R65XTEAGLE-4GD)', 'GIGABYTE', true);
console.log('Title 2:', title2);
