const fs = require('fs');
const vm = require('vm');

const appCode = fs.readFileSync('public/app.js', 'utf8');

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
  detectIconType: () => 'monitor',
  window: {}
};

vm.createContext(sandbox);

const fn1 = appCode.match(/function formatSpecKeyVal[\s\S]*?\n\}/)[0];
const fn2 = appCode.match(/function parseSpecItems[\s\S]*?\n\}/)[0];
const fn3 = appCode.match(/function extractBottomBadges[\s\S]*?\n\}/)[0];

vm.runInContext(fn1, sandbox);
vm.runInContext(fn2, sandbox);
vm.runInContext(fn3, sandbox);

const specItems = sandbox.parseSpecItems(testInput, 'monitor');
const badges = sandbox.extractBottomBadges(specItems, 'Màn hình VSP 24.5 inch FHD 100Hz');
console.log('Badges count:', badges.length);
badges.forEach((b, idx) => {
  console.log(`${idx + 1}. Val: [${b.val}] | Label: [${b.label}] | Icon: [${b.iconType}]`);
});
