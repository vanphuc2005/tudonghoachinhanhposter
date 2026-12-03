const testInput = `Mã sản phẩm: IP2510W1
Màu sắc: Đen
Độ sáng: 280cd/m2
Độ tương phản: 1000:1
Kích cỡ màn hình: 24.5"
Tấm nền: IPS/WLED
Góc nhìn: 89/89/89/89
Thời gian phản hồi: 5ms`;

// Simulation of formatSpecKeyVal and enrich logic
function formatSpecKeyVal(k, v) {
  const kUpper = (k || '').toUpperCase().trim();
  const vTrim = (v || '').trim();

  let title = '';
  let subtitle = '';

  if (kUpper.includes('KÍCH THƯỚC') || kUpper.includes('KÍCH CỠ') || (kUpper.includes('MÀN HÌNH') && (vTrim.includes('"') || vTrim.toLowerCase().includes('inch')))) {
    title = `KÍCH THƯỚC ${vTrim}`.toUpperCase();
    subtitle = 'Thiết kế viền mỏng, không gian hiển thị rộng';
  } else if (kUpper.includes('PHÂN GIẢI')) {
    title = `ĐỘ PHÂN GIẢI ${vTrim}`.toUpperCase();
    subtitle = '1920 x 1080, hình ảnh sắc nét, chi tiết';
  } else if (kUpper.includes('TẦN SỐ') || kUpper.includes('LÀM TƯƠI')) {
    title = `TẦN SỐ QUÉT ${vTrim}`.toUpperCase();
    subtitle = 'Chuyển động mượt mà, hạn chế xé hình';
  } else if (kUpper.includes('PHẢN HỒI') || kUpper.includes('ĐÁP ỨNG')) {
    title = `THỜI GIAN PHẢN HỒI ${vTrim}`.toUpperCase();
    subtitle = 'Tốc độ phản hồi nhanh, mượt mà';
  } else if (kUpper.includes('TẤM NỀN') || kUpper.includes('PANEL')) {
    title = `TẤM NỀN ${vTrim}`.toUpperCase();
    subtitle = 'Màu sắc chân thực, góc nhìn rộng 178°';
  } else if (kUpper.includes('ĐỘ SÁNG')) {
    title = `ĐỘ SÁNG ${vTrim}`.toUpperCase();
    subtitle = 'Hiển thị rõ ràng trong mọi điều kiện ánh sáng';
  } else if (kUpper.includes('TƯƠNG PHẢN')) {
    title = `TỈ LỆ TƯƠNG PHẢN ${vTrim}`.toUpperCase();
    subtitle = 'Hình ảnh có chiều sâu, sống động';
  } else if (kUpper.includes('MÃ SẢN PHẨM') || kUpper.includes('MÃ HIỆU') || kUpper.includes('MODEL')) {
    title = `MÃ HIỆU MODEL ${vTrim}`.toUpperCase();
    subtitle = 'Chính hãng, bảo hành tiêu chuẩn 36 tháng';
  } else if (kUpper.includes('GÓC NHÌN')) {
    title = `GÓC NHÌN ${vTrim}`.toUpperCase();
    subtitle = 'Góc nhìn siêu rộng 178°/178° toàn diện';
  } else if (kUpper.includes('MÀU SẮC')) {
    title = `MÀU SẮC ${vTrim}`.toUpperCase();
    subtitle = 'Dải màu 16.7 triệu màu sống động, chân thực';
  } else if (kUpper.includes('KẾT NỐI') || kUpper.includes('CỔNG')) {
    title = `CỔNG KẾT NỐI ${vTrim}`.toUpperCase();
    subtitle = 'Tương thích đa thiết bị PC, Laptop';
  } else {
    title = `${kUpper} ${vTrim.toUpperCase()}`;
    subtitle = 'Tiêu chuẩn kỹ thuật chính hãng';
  }

  return { title, subtitle };
}

const lines = testInput.split('\n');
const items = lines.map(l => {
  const [k, v] = l.split(':');
  return formatSpecKeyVal(k, v);
});

// Auto enrich missing essential monitor specs
const hasResolution = items.some(it => it.title.includes('PHÂN GIẢI'));
if (!hasResolution) {
  items.splice(1, 0, {
    title: 'ĐỘ PHÂN GIẢI FULL HD',
    subtitle: '1920 x 1080, hình ảnh sắc nét, chi tiết'
  });
}

const hasHz = items.some(it => it.title.includes('TẦN SỐ'));
if (!hasHz) {
  items.splice(3, 0, {
    title: 'TẦN SỐ QUÉT 100Hz',
    subtitle: 'Chuyển động mượt mà, hạn chế xé hình'
  });
}

const hasPorts = items.some(it => it.title.includes('KẾT NỐI'));
if (!hasPorts && items.length < 10) {
  items.push({
    title: 'CỔNG KẾT NỐI HDMI, VGA',
    subtitle: 'Tương thích đa dạng thiết bị PC, Laptop'
  });
}

console.log('Total items:', items.length);
items.forEach((it, i) => {
  console.log(`${i + 1}. [${it.title}]`);
  console.log(`   └─ [${it.subtitle}]`);
});
