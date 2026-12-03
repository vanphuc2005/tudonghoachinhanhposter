const fs = require('fs');
const vm = require('vm');

const appCode = fs.readFileSync('public/app.js', 'utf8');

const testInput = `Mã sản phẩm: IP2510W1
Màu sắc: Đen
Độ sáng: 280cd/m2
Độ tương phản: 1000:1
Kích cỡ màn hình: 24.5"
Tấm nền: IPS/WLED
Góc nhìn: 89/89/89/89
Thời gian phản hồi: 5ms`;

const sandbox = {
  console,
  detectIconType: () => 'monitor'
};

vm.createContext(sandbox);

const fn1 = appCode.match(/function formatSpecKeyVal[\s\S]*?\n\}/)[0];
const fn2 = appCode.match(/function parseSpecItems[\s\S]*?\n\}/)[0];

vm.runInContext(fn1, sandbox);
vm.runInContext(fn2, sandbox);

const results = sandbox.parseSpecItems(testInput, 'monitor');
console.log('Parsed count:', results.length);
results.forEach((r, idx) => {
  console.log(`${idx + 1}. [${r.title}] => [${r.subtitle}]`);
});
