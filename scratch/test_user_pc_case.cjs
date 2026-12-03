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

console.log('=== TEST 1: TITLE PARSING FOR USER EXACT CASE ===');
const title = 'Bộ PC Gaming - Đồ hoạ Alder Lake Intel Core i9 - 12900K thế hệ 12';
const titleData = sandbox.parsePosterTitle(title, 'LOTTE', false);
console.log('Parsed titleData:', titleData);

assert(titleData.line1.includes('Bộ PC Gaming'), 'Line 1 must contain "Bộ PC Gaming"');
assert(titleData.bannerText.includes('Core i9') && titleData.bannerText.includes('12900K'), 'Banner must highlight "Core i9 - 12900K"');
assert(titleData.subTitle.includes('Alder Lake'), 'SubTitle must contain "Alder Lake"');

console.log('\n=== TEST 2: FOOTER BADGES FOR USER PC SPECS ===');
const pcSpecsRaw = `MAIN Z690
CPU INTEL Core i9-12900K
RAM 128GB (4X32GB)
SSD 500GB M2
VGA RTX 3060 12GB
TẢN ALL in one XIGMATEK LIQUID-KILLER X 240
CASE NZXT H710 Black`;

const specs = sandbox.parseSpecItems(pcSpecsRaw);
console.log('Parsed specs count:', specs.length);

const badges = sandbox.extractBottomBadges(specs, title, true, true);
console.log('Extracted Badges:');
badges.forEach((b, i) => console.log(`${i+1}. icon: ${b.iconType} | val: ${b.val} | label: ${b.label}`));

// Assertions for Badges:
const sizeBadge = badges.find(b => b.label.includes('KÍCH THƯỚC') || b.val.includes('128"'));
assert(!sizeBadge, 'Must NEVER have a fake 128" screen size badge on a PC!');

const portsBadge = badges.find(b => b.val.includes('HDMI, VGA'));
assert(!portsBadge, 'Must NEVER inject fake default monitor ports on a PC!');

const cpuBadge = badges.find(b => b.iconType === 'cpu');
assert(cpuBadge && cpuBadge.val.includes('12900K'), 'Must have CPU badge with Core i9-12900K');

const ramBadge = badges.find(b => b.iconType === 'ram');
assert(ramBadge && ramBadge.val.includes('128GB'), 'Must have RAM badge with 128GB');

const storageBadge = badges.find(b => b.iconType === 'storage');
assert(storageBadge && storageBadge.val.includes('500GB'), 'Must have Storage badge with 500GB');

const coolingBadge = badges.find(b => b.iconType === 'cooling');
assert(coolingBadge, 'Must have Cooling badge with cooling icon');

if (allPassed) {
  console.log('\n🎉 ALL TESTS PASSED! PERFECT USER PC RENDERING!');
} else {
  console.error('\n❌ SOME TESTS FAILED');
  process.exit(1);
}
