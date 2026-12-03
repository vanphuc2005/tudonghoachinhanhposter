const userInput = `Hãng sản xuất VSP
Loại màn hình  Màn hình phẳng
Kích thước  24.5 inch
Trọng lượng   Đang cập nhật
Độ phân giải   Full HD (1920 x 1080)
Tỉ lệ màn hình  16:9
Tần số quét   100Hz
Thời gian phản hồi   5ms`;

function parseSpecItemsFlexible(rawSpecs, defaultCategory = 'monitor') {
  const trimmed = (rawSpecs || '').trim();
  if (!trimmed) return [];

  const lines = trimmed.split('\n').map(l => l.trim().replace(/^[-*•\d+.]\s*/, '')).filter(Boolean);

  const items = lines.map(line => {
    let title = '';
    let subtitle = '';

    // Cách 1: Phân cách bởi Tab (\t) hoặc 2 khoảng trắng trở lên (\s{2,})
    if (/\t+|\s{2,}/.test(line)) {
      const parts = line.split(/\t+|\s{2,}/).map(p => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        const k = parts[0];
        const v = parts.slice(1).join(' ');
        return formatSpecKeyVal(k, v);
      }
    }

    // Cách 2: Phân cách bởi ' - ' hoặc ' | '
    if (line.includes(' - ') || line.includes(' | ')) {
      const sep = line.includes(' - ') ? ' - ' : ' | ';
      const parts = line.split(sep);
      const k = parts[0].trim();
      const v = parts.slice(1).join(sep).trim();
      return formatSpecKeyVal(k, v);
    }

    // Cách 3: Phân cách bởi ':'
    if (line.includes(':')) {
      const parts = line.split(':');
      const k = parts[0].trim();
      const v = parts.slice(1).join(':').trim();
      return formatSpecKeyVal(k, v);
    }

    // Cách 4: Nhận diện theo tiền tố thông số phổ biến
    const knownLabels = [
      'hãng sản xuất', 'thương hiệu', 'nhà sản xuất',
      'loại màn hình', 'kiểu màn hình',
      'kích thước màn hình', 'kích thước',
      'độ phân giải', 'độ phân giải màn hình',
      'tấm nền', 'công nghệ tấm nền', 'công nghệ panel',
      'tần số quét', 'tốc độ làm tươi',
      'thời gian phản hồi', 'thời gian đáp ứng',
      'độ sáng', 'độ sáng màn hình',
      'tỉ lệ màn hình', 'tỷ lệ khung hình', 'tỉ lệ khung hình', 'tỉ lệ',
      'góc nhìn', 'màu sắc', 'khả năng hiển thị màu',
      'cổng kết nối', 'kết nối', 'chuẩn kết nối',
      'ngàm vesa', 'chuẩn vesa', 'trọng lượng',
      'nhân đồ họa', 'xung nhịp gpu', 'dung lượng vram', 'chuẩn giao tiếp',
      'bảo hành'
    ];

    const lower = line.toLowerCase();
    for (const kl of knownLabels) {
      if (lower.startsWith(kl)) {
        const k = line.slice(0, kl.length).trim();
        const v = line.slice(kl.length).trim().replace(/^[:\-–\s]+/, '').trim();
        if (v) {
          return formatSpecKeyVal(k, v);
        }
      }
    }

    // Mặc định dòng thuần chữ
    const words = line.split(' ');
    if (words.length > 3) {
      title = words.slice(0, 2).join(' ').toUpperCase();
      subtitle = words.slice(2).join(' ');
    } else {
      title = line.toUpperCase();
      subtitle = '';
    }

    return { title, subtitle };
  });

  return items;
}

function formatSpecKeyVal(k, v) {
  const kUpper = k.toUpperCase().trim();
  const vTrim = v.trim();

  // Kiểm tra nếu v có ngoặc: ví dụ "Full HD (1920 x 1080)" hoặc "2815 MHz (Boost)"
  const parenMatch = vTrim.match(/^(.*?)\s*\((.*?)\)$/);
  let mainVal = vTrim;
  let subNote = '';
  if (parenMatch) {
    mainVal = parenMatch[1].trim();
    subNote = parenMatch[2].trim();
  }

  let title = '';
  let subtitle = '';

  // Nhận diện theo loại thông số để tạo Tiêu đề Đỏ ngắn gọn + Mô tả chi tiết chuẩn Quốc Việt
  if (kUpper.includes('KÍCH THƯỚC')) {
    title = `KÍCH THƯỚC ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Kiểu dáng phẳng, viền mỏng thanh lịch';
  } else if (kUpper.includes('PHÂN GIẢI')) {
    title = `ĐỘ PHÂN GIẢI ${mainVal}`.toUpperCase();
    subtitle = subNote ? `${subNote} hình ảnh sắc nét` : 'Hình ảnh sắc nét, sống động';
  } else if (kUpper.includes('TẦN SỐ')) {
    title = `TẦN SỐ QUÉT ${mainVal}`.toUpperCase();
    subtitle = 'Hiển thị mượt mà, hạn chế xé hình';
  } else if (kUpper.includes('PHẢN HỒI') || kUpper.includes('ĐÁP ỨNG')) {
    title = `THỜI GIAN PHẢN HỒI ${mainVal}`.toUpperCase();
    subtitle = 'Tốc độ phản hồi nhanh, mượt mà';
  } else if (kUpper.includes('TẤM NỀN') || kUpper.includes('PANEL')) {
    title = `TẤM NỀN ${mainVal}`.toUpperCase();
    subtitle = subNote || 'Màu sắc chân thực, góc nhìn rộng 178°';
  } else if (kUpper.includes('ĐỘ SÁNG')) {
    title = `ĐỘ SÁNG ${mainVal}`.toUpperCase();
    subtitle = 'Hiển thị rõ ràng trong mọi điều kiện';
  } else if (kUpper.includes('TỈ LỆ') || kUpper.includes('TỶ LỆ')) {
    title = `TỈ LỆ KHUNG HÌNH ${mainVal}`.toUpperCase();
    subtitle = 'Chuẩn tỉ lệ hiển thị sắc nét';
  } else if (kUpper.includes('LOẠI MÀN')) {
    title = 'LOẠI MÀN HÌNH';
    subtitle = vTrim;
  } else if (kUpper.includes('HÃNG') || kUpper.includes('THƯƠNG HIỆU')) {
    title = `HÃNG SẢN XUẤT ${mainVal}`.toUpperCase();
    subtitle = 'Chính hãng, bảo hành tiêu chuẩn';
  } else {
    // Các thông số khác: Tiêu đề là Tên thông số + Giá trị ngắn gọn
    if (mainVal.length <= 15) {
      title = `${kUpper} ${mainVal.toUpperCase()}`;
      subtitle = subNote || '';
    } else {
      title = kUpper;
      subtitle = vTrim;
    }
  }

  // Làm sạch
  title = title.replace(/[:\-–]\s*$/, '').trim();
  if (title.length > 32) {
    const words = title.split(' ');
    let acc = '';
    for (const w of words) {
      if ((acc + ' ' + w).trim().length <= 30) {
        acc = (acc + ' ' + w).trim();
      } else break;
    }
    title = acc || title.slice(0, 30);
  }

  return { title, subtitle };
}

const parsed = parseSpecItemsFlexible(userInput);
console.log('Total items parsed:', parsed.length);
parsed.forEach((item, i) => {
  console.log(`[${i + 1}] Title: "${item.title}" | Subtitle: "${item.subtitle}"`);
});
