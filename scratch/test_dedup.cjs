const fs = require('fs');

// Test de-duplication check
const userBadges = [
  { val: '24.5"', label: 'KÍCH THƯỚC' },
  { val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' },
  { val: 'TẤM NỀN IPS', label: 'CÔNG NGHỆ PANEL' },
  { val: '144HZ', label: 'TẦN SỐ QUÉT' },
  { val: '1MS', label: 'THỜI GIAN PHẢN HỒI' },
  { val: '300 NITS', label: 'ĐỘ SÁNG MÀN HÌNH' }
];

const items = [
  { title: 'KÍCH THƯỚC 24.5"', subtitle: 'Thiết kế viền mỏng', val: '24.5"' },
  { title: 'ĐỘ PHÂN GIẢI 1920 X 1080', subtitle: '1920 x 1080', val: '1920 x 1080' },
  { title: 'TẤM NỀN IPS', subtitle: 'Màu sắc chân thực', val: 'IPS' },
  { title: 'TẦN SỐ QUÉT 144HZ', subtitle: 'Chuyển động mượt mà', val: '144Hz' },
  { title: 'THỜI GIAN PHẢN HỒI 1MS', subtitle: 'Tốc độ nhanh', val: '1ms' },
  { title: 'ĐỘ SÁNG 300 CD/M2', subtitle: 'Hiển thị rõ ràng', val: '300 cd/m2' }
];

for (const item of items) {
  const t = (item.title || '').trim().toUpperCase();
  const v = (item.val || item.subtitle || '').trim().toUpperCase();

  const isDuplicate = userBadges.some(b => {
    const bV = b.val.toUpperCase();
    const bL = b.label.toUpperCase();
    return bV.includes(v) || v.includes(bV) || t.includes(bL) || bL.includes(t);
  });

  if (!isDuplicate) {
    userBadges.push({ val: v, label: t });
  }
}

console.log('User badges count after deduplication:', userBadges.length);
userBadges.forEach((b, i) => console.log(`  ${i+1}. [${b.val}] - [${b.label}]`));
