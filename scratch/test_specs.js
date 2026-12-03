function parseSpecItems(rawSpecs, defaultCategory = 'monitor') {
  const defaultMonitorSpecs = [
    { title: 'KÍCH THƯỚC 21.5 INCH', subtitle: 'Kiểu dáng phẳng, viền mỏng', iconType: 'monitor' },
    { title: 'ĐỘ PHÂN GIẢI FULL HD', subtitle: '1920 x 1080, hình ảnh sắc nét', iconType: 'resolution' },
    { title: 'TẤM NỀN VA', subtitle: 'Màu sắc chân thực, góc nhìn rộng 178°', iconType: 'va' },
    { title: 'TẦN SỐ QUÉT 100Hz', subtitle: 'Hiển thị mượt mà, hạn chế xé hình', iconType: 'hz' },
    { title: 'THỜI GIAN PHẢN HỒI 5ms (GTG)', subtitle: 'Tốc độ nhanh, chuyển động mượt', iconType: 'ms' },
    { title: 'ĐỘ SÁNG 250 NITS', subtitle: 'Hiển thị tốt trong nhiều điều kiện', iconType: 'brightness' }
  ];

  const defaultVgaSpecs = [
    { title: 'NHÂN ĐỒ HỌA', subtitle: 'AMD Radeon™ RX 6500 XT', iconType: 'gpu' },
    { title: 'SỐ NHÂN STREAM', subtitle: '1024 Stream Processors', iconType: 'stream' },
    { title: 'XUNG NHỊP GPU', subtitle: 'Boost Clock lên đến 2815 MHz', iconType: 'clock' },
    { title: 'DUNG LƯỢNG VRAM', subtitle: '4GB GDDR6 (Băng thông 64-bit)', iconType: 'vram' },
    { title: 'CHUẨN GIAO TIẾP', subtitle: 'PCI Express 4.0 thế hệ mới', iconType: 'pcie' },
    { title: 'TẢN NHIỆT KHÍ', subtitle: 'WINDFORCE 2X cánh quạt đảo chiều', iconType: 'resolution' }
  ];

  const trimmed = (rawSpecs || '').trim();
  if (!trimmed) {
    return defaultCategory === 'vga' ? defaultVgaSpecs : defaultMonitorSpecs;
  }

  const lines = trimmed.split('\n').map(l => l.trim().replace(/^[-*•\d+.]\s*/, '')).filter(Boolean);
  const items = lines.map(line => {
    let title = '';
    let subtitle = '';

    // Dạng 1: Phân cách bởi ' - ' hoặc ' | '
    if (line.includes(' - ') || line.includes(' | ')) {
      const sep = line.includes(' - ') ? ' - ' : ' | ';
      const parts = line.split(sep);
      let p0 = parts[0].trim();
      subtitle = parts.slice(1).join(sep).trim();

      if (p0.includes(':')) {
        const subP = p0.split(':');
        const k = subP[0].trim().toUpperCase();
        const v = subP.slice(1).join(':').trim();
        title = `${k}: ${v}`.toUpperCase();
      } else {
        title = p0.toUpperCase();
      }
    }
    // Dạng 2: Phân cách bởi dấu ':'
    else if (line.includes(':')) {
      const parts = line.split(':');
      const k = parts[0].trim();
      const v = parts.slice(1).join(':').trim();

      // Kiểm tra xem v có ngoặc không: ví dụ "2815 MHz (Chế độ Boost)"
      const parenMatch = v.match(/^(.*?)\s*\((.*?)\)$/);
      if (parenMatch) {
        const mainVal = parenMatch[1].trim();
        const note = parenMatch[2].trim();
        title = `${k} ${mainVal}`.toUpperCase();
        subtitle = note;
      }
      // Nếu k đã là một tiêu đề đầy đủ có cả số/thông số (ví dụ: "KÍCH THƯỚC 21.5 INCH", "ĐỘ PHÂN GIẢI FULL HD")
      else if (/\d/.test(k) || k.split(' ').length >= 3) {
        title = k.toUpperCase();
        subtitle = v;
      }
      // Nếu k chỉ là nhãn (ví dụ: "Kích thước", "Tấm nền", "Tần số quét")
      else {
        // Nếu v có dấu phẩy: ví dụ "1920 x 1080, hình ảnh sắc nét"
        if (v.includes(',')) {
          const vParts = v.split(',');
          title = `${k} ${vParts[0].trim()}`.toUpperCase();
          subtitle = vParts.slice(1).join(',').trim();
        } else {
          title = `${k}`.toUpperCase();
          subtitle = v;
        }
      }
    }
    // Dạng 3: Dòng thuần chữ
    else {
      const words = line.split(' ');
      if (words.length > 3) {
        title = words.slice(0, 2).join(' ').toUpperCase();
        subtitle = words.slice(2).join(' ');
      } else {
        title = line.toUpperCase();
        subtitle = '';
      }
    }

    // Làm sạch tiêu đề
    title = title.replace(/[:\-–]\s*$/, '').trim();
    // Giới hạn độ dài tiêu đề tối đa 35 ký tự để không bao giờ bị tràn
    if (title.length > 35) {
      const words = title.split(' ');
      let acc = '';
      for (const w of words) {
        if ((acc + ' ' + w).trim().length <= 32) {
          acc = (acc + ' ' + w).trim();
        } else break;
      }
      title = acc || title.slice(0, 32);
    }

    return { title, subtitle };
  });

  return items;
}

const tests = [
  'KÍCH THƯỚC 21.5 INCH: Kiểu dáng phẳng, viền mỏng thanh lịch',
  'Kích thước: 21.5 inch (Kiểu dáng phẳng, viền mỏng)',
  'Độ phân giải: 1920 x 1080, sắc nét chuẩn Full HD',
  'Tấm nền: VA - Màu sắc chân thực góc rộng 178°',
  'Xung nhịp: 2815 MHz (Chế độ Boost cực nhanh)',
  'Bàn phím cơ Tenkeyless thiết kế gọn gàng'
];

tests.forEach(t => {
  console.log('INPUT:', t);
  console.log('PARSED:', parseSpecItems(t)[0]);
  console.log('---');
});
