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

const specs = sandbox.parseSpecItems('SSSS: ssss\nSSS: sss\nSS: ss');
console.log('Parsed specs:', specs);

const badges = sandbox.extractBottomBadges(specs, 'Màn hình vi tính DELL E2222H 21.5" FHD (E2222H)', true, true);
console.log('Extracted badges:', badges);
