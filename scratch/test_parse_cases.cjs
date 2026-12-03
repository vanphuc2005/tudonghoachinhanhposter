const fs = require('fs');
const code = fs.readFileSync('public/app.js', 'utf8');
const vm = require('vm');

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

const t = 'Bộ PC Gaming - Đồ hoạ Alder Lake Intel Core i9 - 12900K thế hệ 12';
console.log('Case A (brand=""):', sandbox.parsePosterTitle(t, '', false));
console.log('Case B (brand="LOTTE"):', sandbox.parsePosterTitle(t, 'LOTTE', false));
console.log('Case C (brand="DELL"):', sandbox.parsePosterTitle(t, 'DELL', false));
