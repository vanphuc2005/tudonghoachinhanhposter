const fs = require('fs');
const vm = require('vm');

// Let's test the PC specs from Image 2:
const pcSpecsRaw = `MAIN Z690
CPU INTEL Core i9-12900K
RAM 128GB (4X32GB)
SSD 500GB M2
VGA RTX 3060 12GB
TẢN ALL in one XIGMATEK LIQUID-KILLER X 240
CASE NZXT H710 Black`;

// We will test how extractBottomBadges processes this
const code = fs.readFileSync('public/app.js', 'utf8');
const sandbox = {
  window: {},
  document: { getElementById: () => ({ addEventListener: () => {}, value: '', style: {} }), querySelectorAll: () => [] },
  localStorage: { getItem: () => null, setItem: () => {} },
  fetch: () => Promise.resolve({ json: () => ({}) }),
  Image: class {},
  navigator: { userAgent: '' }
};
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const specs = sandbox.parseSpecItems(pcSpecsRaw);
console.log('Parsed PC Specs:', specs);

const badgesCurrent = sandbox.extractBottomBadges(specs, 'Bộ PC Gaming - Đồ hoạ Alder Lake Intel Core i9 - 12900K thế hệ 12', true, true);
console.log('\nCurrent Badges from app.js:');
badgesCurrent.forEach((b, i) => console.log(`${i+1}. icon: ${b.iconType} | val: ${b.val} | label: ${b.label}`));
