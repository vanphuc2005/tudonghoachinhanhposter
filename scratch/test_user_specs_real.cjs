const { parseSpecItemsStrict, extractBottomBadgesStrict } = require('./test_strict_export.cjs');

const testInputReal = `Kích cỡ màn hình: 24.5"
Độ phân giải: 1920 x 1080
Tấm nền: IPS
Tần số quét: 144Hz
Thời gian phản hồi: 1ms
Độ sáng: 300 cd/m2`;

const fullNameReal = 'Màn hình VSP IP2510W1 24.5 inch';

const items = parseSpecItemsStrict(testInputReal, 'monitor');
console.log('Real specs count:', items.length);
items.forEach((it, i) => console.log(`  ${i+1}. [${it.title}] => [${it.subtitle}]`));

const badges = extractBottomBadgesStrict(items, fullNameReal, true, true);
console.log('Real badges count:', badges.length);
badges.forEach((b, i) => console.log(`  Badge ${i+1}: [${b.val}] - [${b.label}]`));
