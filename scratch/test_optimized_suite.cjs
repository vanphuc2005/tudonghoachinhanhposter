const fs = require('fs');
const vm = require('vm');
const path = require('path');

const fillTextCalls = [];
function makeMockCtx() {
  return {
    font: '16px sans-serif',
    fillStyle: '#000',
    strokeStyle: '#000',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
    save: () => {},
    restore: () => {},
    beginPath: () => {},
    closePath: () => {},
    rect: () => {},
    clip: () => {},
    roundRect: () => {},
    moveTo: () => {},
    lineTo: () => {},
    arc: () => {},
    arcTo: () => {},
    quadraticCurveTo: () => {},
    ellipse: () => {},
    fill: () => {},
    stroke: () => {},
    fillRect: () => {},
    strokeRect: () => {},
    drawImage: () => {},
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: () => {},
    measureText: (txt) => ({ width: String(txt || '').length * 8 }),
    fillText: (text, x, y) => {
      fillTextCalls.push({ text, x, y });
    },
    canvas: { width: 1024, height: 1024 }
  };
}

const sandbox = {
  window: {},
  document: {
    getElementById: () => ({ addEventListener: () => {}, value: '', style: {}, classList: { add: () => {}, remove: () => {} } }),
    querySelectorAll: () => [],
    createElement: () => ({
      width: 1024,
      height: 1024,
      getContext: () => makeMockCtx(),
      toDataURL: () => 'data:image/png;base64,mock'
    })
  },
  localStorage: { getItem: () => null, setItem: () => {} },
  fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }),
  Image: class {},
  URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
  navigator: { userAgent: '' },
  console,
  Uint8Array,
  Uint8ClampedArray,
  Int32Array,
  Math,
  Set,
  Map
};
vm.createContext(sandbox);

const scripts = [
  'public/js/imageProcessor.js',
  'public/js/iconRenderer.js',
  'public/js/specParser.js',
  'public/js/posterRenderer.js',
  'public/app.js'
];

for (const file of scripts) {
  vm.runInContext(fs.readFileSync(path.resolve(file), 'utf8'), sandbox, { filename: file });
}

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) {
    passed++;
    console.log('✅', msg);
  } else {
    failed++;
    console.error('❌', msg);
  }
}

// 1. Neutral palette & no duplicate labels for single-line arbitrary specs
const testSpecs = sandbox.parseSpecItems('SSSS: ssss\nSSS: sss\nSS: ss');
const testBadges = sandbox.extractBottomBadges(testSpecs, 'Màn hình DELL E2222H', true, true);
assert(testBadges.length === 3, 'Arbitrary input keeps exact 3 badges');
assert(!['resolution', 'fhd', 'ms', 'hz', 'va', 'ips'].includes(testBadges[0].iconType), 'Badge 1 uses neutral tech icon');
assert(!['resolution', 'fhd', 'ms', 'hz', 'va', 'ips'].includes(testBadges[1].iconType), 'Badge 2 uses neutral tech icon');
assert(!['resolution', 'fhd', 'ms', 'hz', 'va', 'ips'].includes(testBadges[2].iconType), 'Badge 3 uses neutral tech icon');

const singleLineSpecs = sandbox.parseSpecItems('DDDDDDDDDDDDDDD\nDDDDDDDDDDDDDD\nDDDDDDDDDD');
const singleBadges = sandbox.extractBottomBadges(singleLineSpecs, 'dagshgdshjgd', true, true);
assert(singleBadges.every(b => b.label === ''), 'Single-line badges must not duplicate text in label');

// 2. Title parsing does not repeat short product name twice
const shortTitleWithBrand = sandbox.parsePosterTitle('dagshgdshjgd', 'UDSDGSYUTSDY', false);
assert(shortTitleWithBrand.line1 === 'UDSDGSYUTSDY' && shortTitleWithBrand.bannerText === 'dagshgdshjgd', 'Brand shown on line1 and product name in banner without duplication');

const shortTitleNoBrand = sandbox.parsePosterTitle('dagshgdshjgd', '', false);
assert(shortTitleNoBrand.line1 === '' && shortTitleNoBrand.bannerText === 'dagshgdshjgd', 'No duplicate line1 when brand is empty and name is short');

// 3. Draw Spec List exact vertical alignment check (must NEVER shift +266px from font weight 800!)
const mockCtx = makeMockCtx();
fillTextCalls.length = 0;
const sevenSpecs = sandbox.parseSpecItems('AAA\nBBB\nCCC\nDDD\nEEE\nFFF\nGGG');
const startY = 230;
const bandY = 886;
sandbox.drawPosterSpecList(mockCtx, { specItems: sevenSpecs, startY, bandY, isDark: false });

assert(fillTextCalls.length === 7, 'All 7 single-line spec texts drawn');
fillTextCalls.forEach((call, idx) => {
  const expectedMinY = startY + idx * 64 + 10;
  const expectedMaxY = startY + idx * 64 + 35;
  assert(
    call.y >= expectedMinY && call.y <= expectedMaxY,
    `Spec row ${idx + 1} (${call.text}) Y=${call.y} aligned next to its icon [${expectedMinY}..${expectedMaxY}]`
  );
});

// 4. Real monitor & PC cases
const monSpecs = sandbox.parseSpecItems(`KÍCH THƯỚC: 21.5 inch\nĐỘ PHÂN GIẢI: 1920x1080 Full HD\nTẤM NỀN: VA\nTẦN SỐ QUÉT: 100Hz\nTHỜI GIAN ĐÁP ỨNG: 5ms\nĐỘ SÁNG: 250 nits\nTƯƠNG PHẢN: 3000:1\nCỔNG KẾT NỐI: HDMI, VGA`);
const monBadges = sandbox.extractBottomBadges(monSpecs, 'Màn hình Dell', true, true);
assert(monBadges.find(b => b.label.includes('TƯƠNG PHẢN'))?.iconType === 'contrast', 'Contrast badge uses contrast icon');
assert(monBadges.find(b => b.label.includes('CỔNG KẾT NỐI'))?.iconType === 'ports', 'Ports badge uses ports icon');

const pcTitle = 'Bộ PC Gaming - Đồ hoạ Alder Lake Intel Core i9 - 12900K thế hệ 12';
const parsedTitle = sandbox.parsePosterTitle(pcTitle, 'LOTTE', false);
assert(parsedTitle.line1 === 'Bộ PC Gaming - Đồ Họa', 'PC Title line1 preserved');
assert(parsedTitle.bannerText === 'Intel Core i9 - 12900K thế hệ 12', 'PC Title banner highlights CPU & gen');
assert(parsedTitle.subTitle === 'Alder Lake', 'PC Title subTitle preserves Alder Lake');

const pcSpecs = sandbox.parseSpecItems(`MAIN Z690\nCPU INTEL Core i9-12900K\nRAM 128GB (4X32GB)\nSSD 500GB M2\nVGA RTX 3060 12GB\nTẢN ALL in one XIGMATEK LIQUID-KILLER X 240\nCASE NZXT H710 Black`);
const pcBadges = sandbox.extractBottomBadges(pcSpecs, pcTitle, true, true);
assert(!pcBadges.some(b => b.val.includes('128"')), 'PC never gets fake 128" screen size badge');
assert(pcBadges.find(b => b.iconType === 'cpu')?.val.includes('12900K'), 'PC CPU badge accurate');

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
