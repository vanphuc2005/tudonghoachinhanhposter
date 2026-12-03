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

const raw = `KÍCH THƯỚC: 21.5 inch
ĐỘ PHÂN GIẢI: 1920x1080 Full HD
TẤM NỀN: VA
TẦN SỐ QUÉT: 100Hz
THỜI GIAN ĐÁP ỨNG: 5ms
ĐỘ SÁNG: 250 nits
TƯƠNG PHẢN: 3000:1
CỔNG KẾT NỐI: HDMI, VGA`;

const specs = sandbox.parseSpecItems(raw);
console.log('Parsed specs:');
specs.forEach(s => console.log(`- ${s.title} | ${s.subtitle} | icon: ${s.iconType} | val: ${s.val}`));

const badges = sandbox.extractBottomBadges(specs, 'Màn hình Dell', true, true);
console.log('\nExtracted badges:');
badges.forEach(b => console.log(`- icon: ${b.iconType} | val: ${b.val} | label: ${b.label}`));
