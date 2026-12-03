const fs = require('fs');

// Extract parseSpecItems and formatSpecKeyVal from public/app.js
const appCode = fs.readFileSync('public/app.js', 'utf8');

// Quick extract or evaluate functions
const testInput = `Hãng sản xuất\tVSP
Loại màn hình\tMàn hình phẳng
Kích thước\t24.5 inch
Trọng lượng\tĐang cập nhật
Độ phân giải\tFull HD (1920 x 1080)
Tỉ lệ màn hình\t16:9
Tần số quét\t100Hz
Thời gian phản hồi\t5ms
Độ sáng màn hình\t250 nits
Tấm nền\tVA`;

const sandbox = {
  console,
  detectIconType: () => 'monitor'
};

const vm = require('vm');
vm.createContext(sandbox);

// Get formatSpecKeyVal and parseSpecItems code
const fn1 = appCode.match(/function formatSpecKeyVal[\s\S]*?\n\}/)[0];
const fn2 = appCode.match(/function parseSpecItems[\s\S]*?\n\}/)[0];

vm.runInContext(fn1, sandbox);
vm.runInContext(fn2, sandbox);

const results = sandbox.parseSpecItems(testInput, 'monitor');
console.log('Parsed count:', results.length);
results.forEach((r, idx) => {
  console.log(`${idx + 1}. Title: [${r.title}] | Subtitle: [${r.subtitle}] | Icon: [${r.iconType}]`);
});
