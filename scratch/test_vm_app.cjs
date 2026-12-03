const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

// Read public/app.js
const code = fs.readFileSync('public/app.js', 'utf8');

// Mock browser globals needed by the file functions
const elMock = {
  addEventListener: () => {},
  value: '',
  checked: false,
  onclick: null,
  src: '',
  style: {}
};
const sandbox = {
  window: {},
  document: {
    createElement: () => ({ getContext: () => ({}) }),
    getElementById: () => elMock,
    querySelectorAll: () => []
  },
  console,
  setTimeout,
  clearTimeout,
  navigator: {},
  localStorage: { getItem: () => null, setItem: () => {} },
  fetch: () => Promise.resolve({ json: () => Promise.resolve({}) }),
  Image: function() {}
};
sandbox.window = sandbox;

// Run the script in VM to extract functions
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const parseSpecItems = sandbox.parseSpecItems;
const extractBottomBadges = sandbox.extractBottomBadges;

console.log('--- TEST 1: User Screenshot Input ---');
const userRawSpecs = `husdhfgygsffh
gsjhsdghjgsfj
hsgfhsggfjg
ghdghsghkg
hegfyufu
gfgyyusugfyu
gfsgfg`;

const productName = 'Màn hình vi tính DELL E2222H 21.5" FHD (E2222H)';
const hasUserSpecs = Boolean(userRawSpecs.trim());

const specItems = parseSpecItems(userRawSpecs, 'monitor');
console.log('Spec count:', specItems.length, '(Expected: 7)');
assert.strictEqual(specItems.length, 7, 'Phải có đúng 7 mục thông số!');

specItems.forEach((it, i) => {
  console.log(`  Item ${i + 1}: title="${it.title}", subtitle="${it.subtitle}"`);
  assert.strictEqual(it.subtitle, '', 'Dòng thuần chữ không được có phụ đề giả!');
});

const badges = extractBottomBadges(specItems, productName, true, hasUserSpecs);
console.log('\nFooter badges count:', badges.length);
badges.forEach((b, i) => {
  console.log(`  Badge ${i + 1}: val="${b.val}", label="${b.label}", icon="${b.iconType}"`);
});

const fakeVals = ['100Hz', '5ms GTG', '250 NITS', 'TẤM NỀN VA', 'TẤM NỀN IPS'];
for (const fake of fakeVals) {
  const found = badges.some(b => b.val === fake);
  assert.strictEqual(found, false, `Huy hiệu không được chứa giá trị ảo: ${fake}`);
}

console.log('\n--- TEST 2: Structured Monitor Input ---');
const structuredSpecs = `Kích cỡ màn hình: 27 inch
Độ phân giải: 2560 x 1440 2K QHD
Tấm nền: Fast IPS
Tần số quét: 180Hz
Thời gian phản hồi: 0.5ms (GTG)
Độ sáng: 400 nits
Cổng kết nối: HDMI 2.0, DisplayPort 1.4`;

const structuredItems = parseSpecItems(structuredSpecs, 'monitor');
console.log('Structured spec count:', structuredItems.length, '(Expected: 7)');
assert.strictEqual(structuredItems.length, 7);

const structuredBadges = extractBottomBadges(structuredItems, 'Màn hình ASUS ROG 27"', true, true);
console.log('Structured badges count:', structuredBadges.length);
structuredBadges.forEach((b, i) => {
  console.log(`  Badge ${i + 1}: val="${b.val}", label="${b.label}"`);
});

assert.strictEqual(structuredBadges.some(b => b.val.toUpperCase().includes('27"')), true, 'Phải có 27"');
assert.strictEqual(structuredBadges.some(b => b.val.toUpperCase().includes('2K QHD')), true, 'Phải có 2K QHD');
assert.strictEqual(structuredBadges.some(b => b.val.toUpperCase().includes('IPS')), true, 'Phải có IPS');
assert.strictEqual(structuredBadges.some(b => b.val.toUpperCase().includes('180HZ')), true, 'Phải có 180Hz');
assert.strictEqual(structuredBadges.some(b => b.val.toUpperCase().includes('0.5MS')), true, 'Phải có 0.5ms');
assert.strictEqual(structuredBadges.some(b => b.val.toUpperCase().includes('400 NITS')), true, 'Phải có 400 NITS');

console.log('\n--- TEST 3: Default Empty Specs (Template initial display) ---');
const emptyItems = parseSpecItems('', 'monitor');
console.log('Empty items count:', emptyItems.length);
const emptyBadges = extractBottomBadges(emptyItems, '', true, false);
console.log('Empty default badges count:', emptyBadges.length);
assert.strictEqual(emptyBadges.length, 8, 'Mặc định khi trống vẫn hiển thị đủ 8 huy hiệu mẫu');

console.log('\n>>> ALL 3 TEST SUITES PASSED FLAWLESSLY FROM PUBLIC/APP.JS! <<<');
