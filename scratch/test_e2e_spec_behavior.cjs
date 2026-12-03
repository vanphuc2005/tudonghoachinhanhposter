const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

// Read app.js
const code = fs.readFileSync('public/app.js', 'utf8');

// Create mock browser environment
const domElements = {};
function mockElement(id) {
  if (!domElements[id]) {
    domElements[id] = {
      value: '',
      checked: false,
      style: {},
      classList: { add: ()=>{}, remove: ()=>{}, contains: ()=>false, toggle: ()=>{} },
      listeners: {},
      addEventListener(evt, fn) {
        if (!this.listeners[evt]) this.listeners[evt] = [];
        this.listeners[evt].push(fn);
      },
      trigger(evt) {
        (this.listeners[evt] || []).forEach(fn => fn({ target: this }));
      }
    };
  }
  return domElements[id];
}

const sandbox = {
  window: {},
  document: {
    getElementById: (id) => mockElement(id),
    querySelector: (sel) => mockElement(sel.replace(/^[#.]/, '')),
    querySelectorAll: () => []
  },
  $: (id) => mockElement(id),
  localStorage: {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {}
  },
  fetch: async () => ({ ok: true, json: async () => ({}) }),
  navigator: {},
  location: { href: 'http://localhost:3000' },
  console: console,
  Image: class { constructor() {} },
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  Math: Math,
  Array: Array,
  Object: Object,
  String: String,
  Number: Number,
  RegExp: RegExp,
  Date: Date,
  Promise: Promise,
  Error: Error,
  Set: Set,
  Map: Map
};
sandbox.window = sandbox;

// Run app.js inside sandbox
try {
  vm.createContext(sandbox);
  // We can evaluate app.js up to DOM interactions
  vm.runInContext(code, sandbox);
  console.log('Successfully loaded public/app.js into VM sandbox!');
} catch (err) {
  console.error('Error running public/app.js in VM:', err.message);
  process.exit(1);
}

const { parseSpecItems, extractBottomBadges } = sandbox;

console.log('\n--- TEST CASE 1: User Screenshot Input (7 arbitrary lines) ---');
const user7Lines = `husdhfgygsffh
gsjhsdghjgsfj
hsgfhsggfjg
ghdghsghkg
hegfyufu
gfgyyusugfyu
gfsgfg`;
const productName1 = 'Màn hình vi tính DELL E2222H 21.5" FHD (E2222H)';

const items1 = parseSpecItems(user7Lines, 'monitor');
console.log('Result items length:', items1.length, '(expected 7)');
assert.strictEqual(items1.length, 7, 'Must have exactly 7 items!');
items1.forEach((it, i) => console.log(`  Item ${i + 1}: Title="${it.title}", Subtitle="${it.subtitle}"`));

// Check badges
const badges1 = extractBottomBadges(items1, productName1, true, true);
console.log('Extracted badges count:', badges1.length);
badges1.forEach((b, i) => console.log(`  Badge ${i + 1}: [${b.val}] - [${b.label}]`));

// Ensure NO fake values
const fakeValues = ['100Hz', '5ms GTG', '250 NITS', 'TẤM NỀN VA', 'TẤM NỀN IPS'];
for (const fake of fakeValues) {
  const found = badges1.some(b => b.val === fake);
  assert.strictEqual(found, false, `Must NOT contain fake badge "${fake}"!`);
}
console.log('Passed Test Case 1: No injected specs and no fake footer badges!');

console.log('\n--- TEST CASE 2: Input Listener clears currentAiFooterBadges ---');
sandbox.window.currentAiFooterBadges = [{ val: 'FAKE AI BADGE', label: 'AI' }];
assert.strictEqual(Boolean(sandbox.window.currentAiFooterBadges), true);
mockElement('specs').trigger('input');
assert.strictEqual(sandbox.window.currentAiFooterBadges, null, 'Input listener on specs must set currentAiFooterBadges to null!');
console.log('Passed Test Case 2: Specs input cleared currentAiFooterBadges!');

console.log('\n--- TEST CASE 3: Standard Custom Monitor Specs ---');
const realCustomSpecs = `Kích cỡ màn hình: 27 inch
Độ phân giải: 2560 x 1440 2K QHD
Tấm nền: Fast IPS
Tần số quét: 180Hz
Thời gian phản hồi: 1ms GTG
Độ sáng: 350 nits
Cổng kết nối: HDMI 2.0, DisplayPort 1.4`;

const items3 = parseSpecItems(realCustomSpecs, 'monitor');
console.log('Real custom specs items length:', items3.length, '(expected 7)');
assert.strictEqual(items3.length, 7);

const badges3 = extractBottomBadges(items3, 'Màn hình ASUS ROG Strix 27"', true, true);
console.log('Real custom badges count:', badges3.length);
badges3.forEach((b, i) => console.log(`  Badge ${i + 1}: [${b.val}] - [${b.label}]`));

assert.strictEqual(badges3.some(b => b.val.includes('27"')), true);
assert.strictEqual(badges3.some(b => b.val.includes('2K')), true);
assert.strictEqual(badges3.some(b => b.val.includes('IPS')), true);
assert.strictEqual(badges3.some(b => b.val.toUpperCase().includes('180HZ')), true);
assert.strictEqual(badges3.some(b => b.val.toUpperCase().includes('1MS')), true);
assert.strictEqual(badges3.some(b => b.val.includes('350 NITS')), true);
console.log('Passed Test Case 3: Real custom specs properly detected without dummy defaults!');

console.log('\nALL 3 INTEGRATION TESTS PASSED 100% SUCCESSFULLY!');
