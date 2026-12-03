const fs = require('fs');
const code = fs.readFileSync('public/app.js', 'utf8');
const vm = require('vm');

const sandbox = {
  window: {},
  document: { 
    getElementById: () => ({ addEventListener: () => {}, value: '', style: {} }), 
    querySelectorAll: () => [] 
  },
  localStorage: { getItem: () => null, setItem: () => {} },
  fetch: () => Promise.resolve({ json: () => ({}) }),
  Image: class {},
  navigator: { userAgent: '' }
};
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

let allPassed = true;

function assert(condition, message) {
  if (!condition) {
    console.error('❌ FAILED:', message);
    allPassed = false;
  } else {
    console.log('✅ PASSED:', message);
  }
}

console.log('=== CASE 1: USER TEST INPUT (SSSS, SSS, SS) ===');
const userSpecs = sandbox.parseSpecItems('SSSS: ssss\nSSS: sss\nSS: ss');
const userBadges = sandbox.extractBottomBadges(userSpecs, 'Màn hình vi tính DELL E2222H', true, true);
console.log('User Badges:', userBadges);

assert(userBadges.length === 3, 'Should have exactly 3 badges for 3 user lines');
assert(userBadges[0].iconType === 'feature', 'Badge 1 should have neutral icon (feature/star)');
assert(userBadges[1].iconType === 'warranty', 'Badge 2 should have neutral icon (warranty/shield)');
assert(userBadges[2].iconType === 'clock', 'Badge 3 should have neutral icon (clock/gauge)');

assert(userBadges[1].iconType !== 'resolution', 'Badge 2 MUST NOT be resolution (FHD)');
assert(userBadges[2].iconType !== 'ms', 'Badge 3 MUST NOT be ms');
assert(userBadges[2].iconType !== 'hz', 'Badge 3 MUST NOT be hz');

console.log('\n=== CASE 2: REAL MONITOR SPECS WITH PORTS AND CONTRAST ===');
const realRaw = `KÍCH THƯỚC: 21.5 inch
ĐỘ PHÂN GIẢI: 1920x1080 Full HD
TẤM NỀN: VA
TẦN SỐ QUÉT: 100Hz
THỜI GIAN ĐÁP ỨNG: 5ms
ĐỘ SÁNG: 250 nits
TƯƠNG PHẢN: 3000:1
CỔNG KẾT NỐI: HDMI, VGA`;

const realSpecs = sandbox.parseSpecItems(realRaw);
const realBadges = sandbox.extractBottomBadges(realSpecs, 'Màn hình Dell', true, true);
console.log('Real Badges:');
realBadges.forEach(b => console.log(`- icon: ${b.iconType} | val: ${b.val} | label: ${b.label}`));

const contrastBadge = realBadges.find(b => b.label.includes('TƯƠNG PHẢN'));
assert(contrastBadge && contrastBadge.iconType === 'contrast', 'TƯƠNG PHẢN badge must use "contrast" icon');

const portsBadge = realBadges.find(b => b.label.includes('CỔNG KẾT NỐI') || b.label.includes('KẾT NỐI'));
assert(portsBadge && portsBadge.iconType === 'ports', 'CỔNG KẾT NỐI badge must use "ports" icon (not resolution/FHD)');

const panelBadge = realBadges.find(b => b.label.includes('PANEL') || b.label.includes('TẤM NỀN'));
assert(panelBadge && panelBadge.iconType === 'va', 'TẤM NỀN VA badge must use "va" icon');

const hzBadge = realBadges.find(b => b.label.includes('TẦN SỐ'));
assert(hzBadge && hzBadge.iconType === 'hz', 'TẦN SỐ QUÉT badge must use "hz" icon');

const msBadge = realBadges.find(b => b.label.includes('PHẢN HỒI') || b.label.includes('ĐÁP ỨNG'));
assert(msBadge && msBadge.iconType === 'ms', 'THỜI GIAN PHẢN HỒI badge must use "ms" icon');

console.log('\n=== CASE 3: HARDWARE / VGA SPECS ===');
const vgaRaw = `NHÂN ĐỒ HỌA: RX 6500 XT
DUNG LƯỢNG VRAM: 4GB GDDR6
TẢN NHIỆT: WINDFORCE 2X
NGUỒN CÔNG SUẤT: 450W
BẢO HÀNH: 36 Tháng`;

const vgaSpecs = sandbox.parseSpecItems(vgaRaw);
const vgaBadges = sandbox.extractBottomBadges(vgaSpecs, 'Card màn hình Gigabyte RX 6500 XT', true, true);
console.log('VGA Badges:');
vgaBadges.forEach(b => console.log(`- icon: ${b.iconType} | val: ${b.val} | label: ${b.label}`));

const coolingBadge = vgaBadges.find(b => b.label.includes('TẢN NHIỆT'));
assert(coolingBadge && coolingBadge.iconType === 'cooling', 'TẢN NHIỆT badge must use "cooling" icon (not resolution)');

const powerBadge = vgaBadges.find(b => b.label.includes('NGUỒN') || b.label.includes('CÔNG SUẤT'));
assert(powerBadge && powerBadge.iconType === 'power', 'NGUỒN CÔNG SUẤT badge must use "power" icon');

const warrantyBadge = vgaBadges.find(b => b.label.includes('BẢO HÀNH'));
assert(warrantyBadge && warrantyBadge.iconType === 'warranty', 'BẢO HÀNH badge must use "warranty" icon');

if (allPassed) {
  console.log('\n🎉 ALL TESTS PASSED SUCCESSFULLY! 100% ACCURATE & LOGICAL!');
} else {
  console.error('\n❌ SOME TESTS FAILED!');
  process.exit(1);
}
