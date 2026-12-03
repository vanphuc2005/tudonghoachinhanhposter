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

console.log('--- Test 1: SSSS, SSS, SS with empty fullName ---');
const specs1 = sandbox.parseSpecItems('SSSS: ssss\nSSS: sss\nSS: ss');
const badges1 = sandbox.extractBottomBadges(specs1, '', true, true);
console.log('badges1:', badges1);

console.log('--- Test 2: SSSS, SSS, SS with fullName without size/fhd ---');
const badges2 = sandbox.extractBottomBadges(specs1, 'Màn hình máy tính', true, true);
console.log('badges2:', badges2);
