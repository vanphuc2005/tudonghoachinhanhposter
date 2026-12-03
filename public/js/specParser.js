/**
 * SPEC PARSER & TITLE PARSER MODULE
 * - Nhận diện thương hiệu & preset phần cứng client-side gọn nhẹ
 * - Phân tách thông số người dùng nhập (Tab, 2+ space, '-', '|', ':', từ khóa chuẩn)
 * - Trích xuất huy hiệu chân trang theo đúng ngành hàng (Monitor / VGA / PC)
 * - Phân tách tiêu đề sản phẩm đầy đủ không cắt cụt
 */

const CLIENT_BRAND_KEYWORDS = [
  [['gigabyte', 'aorus'], 'GIGABYTE'],
  [['asus', 'rog', 'tuf'], 'ASUS'],
  [['msi'], 'MSI'],
  [['dell', 'alienware'], 'DELL'],
  [['intel'], 'INTEL'],
  [['amd', 'radeon', 'ryzen'], 'AMD'],
  [['samsung', 'odyssey'], 'SAMSUNG'],
  [['lg', 'ultragear'], 'LG'],
  [['logitech'], 'LOGITECH'],
  [['razer'], 'RAZER'],
  [['corsair'], 'CORSAIR'],
  [['kingston', 'fury'], 'KINGSTON'],
  [['dareu'], 'DAREU'],
  [['akko'], 'AKKO']
];

function detectClientBrand(rawLower) {
  for (const [keys, brand] of CLIENT_BRAND_KEYWORDS) {
    if (keys.some(k => rawLower.includes(k))) return brand;
  }
  return 'QUỐC VIỆT';
}

/** Bộ máy sinh thông số dự phòng client-side khi AI server bận hoặc không có specs nhập tay. */
function generateClientSideHardwareSpecs(rawInput = '') {
  const t = (rawInput || '').toLowerCase();
  const brand = detectClientBrand(t);

  if (t.includes('vga') || t.includes('card') || t.includes('gpu') || t.includes('rtx') || t.includes('gtx') || t.includes('rx') || t.includes('eagle') || t.includes('6500') || t.includes('4060') || t.includes('3060') || t.includes('gaming oc')) {
    if (t.includes('6500') || t.includes('eagle') || brand === 'GIGABYTE' || t.includes('sample_gpu')) {
      return {
        brand: 'GIGABYTE',
        name: 'Card màn hình GIGABYTE Radeon™ RX 6500 XT EAGLE 4G (GV-R65XTEAGLE-4GD)',
        tag: 'Hiệu năng đồ họa ổn định – Chiến game mượt mà',
        specs: [
          'NHÂN ĐỒ HỌA: AMD Radeon™ RX 6500 XT (Kiến trúc RDNA 2)',
          'XUNG NHỊP BOOST: 2815 MHz (Chế độ Boost Clock cực nhanh)',
          'DUNG LƯỢNG VRAM: 4GB GDDR6 (Băng thông 64-bit tốc độ cao)',
          'SỐ NHÂN STREAM: 1024 Stream Processors đa luồng',
          'CÔNG NGHỆ TẢN NHIỆT: WINDFORCE 2X cánh quạt xoay đảo chiều',
          'CHUẨN GIAO TIẾP: PCIe 4.0 x4 tốc độ truyền tải vượt trội'
        ],
        footerBadges: [
          { iconType: 'gpu', val: 'RX 6500 XT', label: 'NHÂN ĐỒ HỌA' },
          { iconType: 'vram', val: '4GB GDDR6', label: 'DUNG LƯỢNG VRAM' },
          { iconType: 'clock', val: '2815 MHz', label: 'XUNG NHỊP BOOST' },
          { iconType: 'stream', val: '1024 CORES', label: 'STREAM PROCESSORS' },
          { iconType: 'pcie', val: 'PCIe 4.0', label: 'CHUẨN GIAO TIẾP' },
          { iconType: 'cooling', val: 'WINDFORCE 2X', label: 'TẢN NHIỆT KÉP' }
        ]
      };
    }
    if (t.includes('4060')) {
      const b = brand !== 'QUỐC VIỆT' ? brand : 'ASUS';
      return {
        brand: b,
        name: `Card màn hình ${b} GeForce RTX™ 4060 8GB GDDR6`,
        tag: 'Kiến trúc Ada Lovelace – Đồ họa Ray Tracing đỉnh cao',
        specs: [
          'NHÂN ĐỒ HỌA: NVIDIA GeForce RTX™ 4060',
          'DUNG LƯỢNG VRAM: 8GB GDDR6 (128-bit tốc độ cao)',
          'XUNG NHỊP BOOST: 2535 MHz (Chế độ OC Mode)',
          'SỐ NHÂN CUDA: 3072 CUDA Cores xử lý đồ họa mạnh mẽ',
          'CÔNG NGHỆ ĐỒ HỌA: NVIDIA DLSS 3, Ray Tracing thế hệ 3',
          'CỔNG XUẤT HÌNH: 3x DisplayPort 1.4a & 1x HDMI 2.1a'
        ],
        footerBadges: [
          { iconType: 'gpu', val: 'RTX 4060', label: 'NHÂN ĐỒ HỌA' },
          { iconType: 'vram', val: '8GB GDDR6', label: 'DUNG LƯỢNG VRAM' },
          { iconType: 'clock', val: '2535 MHz', label: 'XUNG NHỊP OC' },
          { iconType: 'stream', val: '3072 CORES', label: 'NHÂN CUDA' },
          { iconType: 'pcie', val: 'DLSS 3', label: 'CÔNG NGHỆ AI' },
          { iconType: 'cooling', val: 'AXIAL-TECH', label: 'TẢN NHIỆT KÉP' }
        ]
      };
    }
    return {
      brand: brand !== 'QUỐC VIỆT' ? brand : 'GIGABYTE',
      name: `Card màn hình ${brand} Gaming OC Edition`,
      tag: 'Hiệu năng đồ họa đỉnh cao – Tản nhiệt tối ưu',
      specs: [
        'NHÂN ĐỒ HỌA: Bộ vi xử lý đồ họa chuyên dụng Gaming',
        'DUNG LƯỢNG VRAM: GDDR6 tốc độ cao, băng thông rộng',
        'XUNG NHỊP BOOST: Tần số ép xung tự động tối đa',
        'HỆ THỐNG TẢN NHIỆT: Cánh quạt công nghệ kép mát mẻ',
        'CỔNG KẾT NỐI: HDMI & DisplayPort chuẩn 4K sắc nét',
        'CHUẨN GIAO TIẾP: PCI Express 4.0 thế hệ mới'
      ],
      footerBadges: [
        { iconType: 'gpu', val: 'GAMING GPU', label: 'NHÂN ĐỒ HỌA' },
        { iconType: 'vram', val: 'GDDR6 VRAM', label: 'BỘ NHỚ ĐỒ HỌA' },
        { iconType: 'clock', val: 'BOOST CLOCK', label: 'XUNG NHỊP TỐI ĐA' },
        { iconType: 'stream', val: 'MULTI-CORE', label: 'NHÂN XỬ LÝ' },
        { iconType: 'pcie', val: 'PCIe 4.0', label: 'CHUẨN GIAO TIẾP' },
        { iconType: 'cooling', val: 'DUAL FAN', label: 'HỆ THỐNG TẢN NHIỆT' }
      ]
    };
  }

  if (t.includes('chuột') || t.includes('mouse') || t.includes('g102') || t.includes('g502') || t.includes('deathadder')) {
    const b = brand !== 'QUỐC VIỆT' ? brand : 'LOGITECH';
    return {
      brand: b,
      name: `Chuột Gaming ${b} Optical Gaming Mouse`,
      tag: 'Cảm biến chuẩn xác – Tốc độ từng mili-giây',
      specs: [
        'CẢM BIẾN QUANG HỌC: Độ phân giải 200 – 8.000 DPI siêu chuẩn',
        'TẦN SỐ PHẢN HỒI: 1000Hz (1ms) tốc độ phản xạ tức thì',
        'HỆ THỐNG ĐÈN LED: RGB 16.8 triệu màu rực rỡ',
        'SỐ NÚT BẤM: 6 nút bấm có thể lập trình macro tiện lợi',
        'ĐỘ BỀN NÚT BẤM: Switch cơ học tuổi thọ hơn 20 triệu lần bấm',
        'THIẾT KẾ: Công thái học đầm tay, trọng lượng siêu nhẹ'
      ],
      footerBadges: [
        { iconType: 'clock', val: '8.000 DPI', label: 'CẢM BIẾN QUANG HỌC' },
        { iconType: 'hz', val: '1000Hz (1ms)', label: 'TẦN SỐ PHẢN HỒI' },
        { iconType: 'color', val: 'LIGHTSYNC RGB', label: 'HỆ THỐNG ĐÈN' },
        { iconType: 'stream', val: '6 NÚT BẤM', label: 'LẬP TRÌNH MACRO' },
        { iconType: 'weight', val: 'SIÊU NHẸ 85G', label: 'CÔNG THÁI HỌC' },
        { iconType: 'feature', val: '20 TRIỆU LẦN', label: 'ĐỘ BỀN SWITCH' }
      ]
    };
  }

  if (t.includes('bàn phím') || t.includes('phím') || t.includes('keyboard') || t.includes('ek87') || t.includes('akko')) {
    const b = brand !== 'QUỐC VIỆT' ? brand : 'DAREU';
    return {
      brand: b,
      name: `Bàn phím cơ ${b} Gaming Mechanical Keyboard`,
      tag: 'Gõ phím êm ái – Bền bỉ cùng thời gian',
      specs: [
        'LOẠI BÀN PHÍM: Bàn phím cơ Tenkeyless thiết kế gọn gàng',
        'SWITCH CƠ HỌC: Switch cơ độ bền lên đến 50 triệu lần bấm',
        'HỆ THỐNG ĐÈN LED: LED RGB nhiều chế độ hiệu ứng rực rỡ',
        'CHẤT LIỆU KEYCAP: ABS / PBT Double-shot chống mài mòn',
        'KẾT NỐI: Cáp Type-C bọc dù chống đứt, tín hiệu tức thì',
        'TÍNH NĂNG NỔI BẬT: 100% Anti-Ghosting nhận diện trọn vẹn'
      ],
      footerBadges: [
        { iconType: 'feature', val: 'TKL 87 PHÍM', label: 'THIẾT KẾ GỌN GÀNG' },
        { iconType: 'stream', val: 'D-SWITCH', label: 'SWITCH CƠ HỌC' },
        { iconType: 'color', val: 'RAINBOW LED', label: 'HỆ THỐNG ĐÈN' },
        { iconType: 'clock', val: '50 TRIỆU LẦN', label: 'ĐỘ BỀN BẤM' },
        { iconType: 'ports', val: 'TYPE-C', label: 'CÁP BỌC DÙ' },
        { iconType: 'warranty', val: 'ANTI-GHOST', label: 'NHẬN DIỆN 100%' }
      ]
    };
  }

  if (t.includes('cpu') || t.includes('core') || t.includes('ryzen') || t.includes('13400') || t.includes('14400')) {
    const isAmd = t.includes('ryzen') || t.includes('amd');
    return {
      brand: isAmd ? 'AMD' : 'INTEL',
      name: isAmd ? 'Bộ vi xử lý AMD Ryzen™ 5 (Up to 5.1GHz / AM5)' : 'Bộ vi xử lý Intel® Core™ i5 (Up to 4.6GHz / Cache lớn)',
      tag: 'Hiệu năng đa nhiệm vượt trội – Chiến game đỉnh cao',
      specs: [
        'SỐ NHÂN & SỐ LUỒNG: Đa nhân đa luồng xử lý cực mượt',
        'XUNG NHỊP TỐI ĐA: Tần số Boost cực cao xử lý chớp nhoáng',
        'BỘ NHỚ ĐỆM: Bộ nhớ Cache dung lượng lớn tăng tốc truy xuất',
        isAmd ? 'CHUẨN SOCKET: AMD Socket AM5 thế hệ mới' : 'CHUẨN SOCKET: LGA1700 tương thích bo mạch hiện đại',
        'HỖ TRỢ BỘ NHỚ: Tương thích cả chuẩn RAM DDR4 và DDR5',
        'CÔNG SUẤT TIÊU THỤ: TDP tối ưu điện năng, vận hành mát mẻ'
      ],
      footerBadges: [
        { iconType: 'stream', val: isAmd ? '6N / 12L' : '10N / 16L', label: 'NHÂN & LUỒNG' },
        { iconType: 'clock', val: isAmd ? '5.10 GHz' : '4.60 GHz', label: 'TURBO BOOST' },
        { iconType: 'cpu', val: isAmd ? '38MB TOTAL' : '20MB CACHE', label: 'BỘ NHỚ ĐỆM' },
        { iconType: 'feature', val: isAmd ? 'SOCKET AM5' : 'LGA1700', label: 'CHUẨN SOCKET' },
        { iconType: 'ram', val: 'DDR4 / DDR5', label: 'HỖ TRỢ RAM' },
        { iconType: 'power', val: '65W TDP', label: 'CÔNG SUẤT TIÊU THỤ' }
      ]
    };
  }

  const b = brand !== 'QUỐC VIỆT' ? brand : 'DELL';
  return {
    brand: b,
    name: b === 'DELL' ? 'Màn hình vi tính DELL E2222H 21.5" FHD (E2222H)' : `Màn hình vi tính ${b} 24 Inch Full HD IPS`,
    tag: 'Hình ảnh sắc nét – Trải nghiệm mượt mà',
    specs: [
      'KÍCH THƯỚC 21.5 INCH: Kiểu dáng phẳng, viền mỏng thanh lịch',
      'ĐỘ PHÂN GIẢI FULL HD: 1920 x 1080 hình ảnh sắc nét, sống động',
      'TẤM NỀN VA: Màu sắc chân thực, góc nhìn rộng 178°',
      'TẦN SỐ QUÉT 100Hz: Hiển thị mượt mà, hạn chế tối đa xé hình',
      'THỜI GIAN PHẢN HỒI 5ms GTG: Tốc độ phản hồi nhanh, mượt',
      'ĐỘ SÁNG 250 NITS: Hiển thị rõ ràng trong mọi điều kiện ánh sáng'
    ],
    footerBadges: [
      { iconType: 'monitor', val: '21.5 INCH', label: 'KÍCH THƯỚC' },
      { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' },
      { iconType: 'va', val: 'TẤM NỀN VA', label: 'CÔNG NGHỆ PANEL' },
      { iconType: 'hz', val: '100Hz', label: 'TẦN SỐ QUÉT' },
      { iconType: 'ms', val: '5ms GTG', label: 'THỜI GIAN PHẢN HỒI' },
      { iconType: 'brightness', val: '250 NITS', label: 'ĐỘ SÁNG MÀN HÌNH' }
    ]
  };
}

const SPEC_FORMAT_RULES = [
  {
    test: (k, mainVal) => k.includes('KÍCH THƯỚC') || k.includes('KÍCH CỠ') || (k.includes('MÀN HÌNH') && (mainVal.includes('"') || mainVal.toLowerCase().includes('inch'))),
    build: (mainVal, subNote) => ({ title: `KÍCH THƯỚC ${mainVal}`, subtitle: subNote || 'Thiết kế viền mỏng, không gian hiển thị rộng' })
  },
  {
    test: k => k.includes('PHÂN GIẢI'),
    build: (mainVal, subNote) => ({ title: `ĐỘ PHÂN GIẢI ${mainVal}`, subtitle: `${subNote || mainVal}, hình ảnh sắc nét, chi tiết` })
  },
  {
    test: k => k.includes('TẦN SỐ') || k.includes('LÀM TƯƠI'),
    build: (mainVal, subNote) => ({ title: `TẦN SỐ QUÉT ${mainVal}`, subtitle: subNote || 'Chuyển động mượt mà, hạn chế xé hình' })
  },
  {
    test: k => k.includes('PHẢN HỒI') || k.includes('ĐÁP ỨNG'),
    build: (mainVal, subNote) => ({ title: `THỜI GIAN PHẢN HỒI ${mainVal}`, subtitle: subNote || 'Tốc độ phản hồi nhanh, hạn chế bóng mờ' })
  },
  {
    test: k => k.includes('TẤM NỀN') || k.includes('PANEL'),
    build: (mainVal, subNote) => ({ title: `TẤM NỀN ${mainVal}`, subtitle: subNote || 'Màu sắc chân thực, góc nhìn rộng 178°' })
  },
  {
    test: k => k.includes('ĐỘ SÁNG'),
    build: (mainVal, subNote) => ({ title: `ĐỘ SÁNG ${mainVal}`, subtitle: subNote || 'Hiển thị rõ ràng trong mọi điều kiện ánh sáng' })
  },
  {
    test: k => k.includes('TƯƠNG PHẢN'),
    build: (mainVal, subNote) => ({ title: `TỈ LỆ TƯƠNG PHẢN ${mainVal}`, subtitle: subNote || 'Hình ảnh có chiều sâu, sống động' })
  },
  {
    test: k => k.includes('TỈ LỆ') || k.includes('TỶ LỆ'),
    build: (mainVal, subNote) => ({ title: `TỈ LỆ KHUNG HÌNH ${mainVal}`, subtitle: subNote || 'Chuẩn tỉ lệ hiển thị sắc nét' })
  },
  {
    test: k => k.includes('MÃ SẢN PHẨM') || k.includes('MÃ HIỆU') || k.includes('MODEL'),
    build: (mainVal, subNote) => ({ title: `MÃ HIỆU MODEL ${mainVal}`, subtitle: subNote || 'Chính hãng, bảo hành tiêu chuẩn' })
  },
  {
    test: k => k.includes('LOẠI MÀN') || k.includes('KIỂU MÀN'),
    build: (_m, _s, vTrim) => ({ title: 'LOẠI MÀN HÌNH', subtitle: vTrim || 'Màn hình phẳng cao cấp' })
  },
  {
    test: k => k.includes('HÃNG') || k.includes('THƯƠNG HIỆU'),
    build: (mainVal, subNote) => ({ title: `HÃNG SẢN XUẤT ${mainVal}`, subtitle: subNote || 'Chính hãng, bảo hành tiêu chuẩn' })
  },
  {
    test: k => k.includes('TRỌNG LƯỢNG'),
    build: (_m, _s, vTrim) => ({ title: 'TRỌNG LƯỢNG', subtitle: vTrim || 'Thiết kế gọn gàng, tinh tế' })
  },
  {
    test: k => k.includes('GÓC NHÌN'),
    build: (mainVal, subNote) => ({ title: `GÓC NHÌN ${mainVal}`, subtitle: subNote || 'Góc nhìn siêu rộng 178°/178° toàn diện' })
  },
  {
    test: k => k.includes('MÀU SẮC') || k.includes('MÀU'),
    build: (mainVal, subNote) => ({ title: `MÀU SẮC ${mainVal}`, subtitle: subNote || 'Dải màu sống động, chân thực' })
  },
  {
    test: k => k.includes('KẾT NỐI') || k.includes('CỔNG'),
    build: (mainVal, subNote) => ({ title: `CỔNG KẾT NỐI ${mainVal}`, subtitle: subNote || 'Tương thích đa dạng thiết bị PC, Laptop' })
  },
  {
    test: k => k.includes('VESA') || k.includes('TREO TƯỜNG'),
    build: (mainVal, subNote) => ({ title: `NGÀM VESA ${mainVal}`, subtitle: subNote || 'Dễ dàng lắp đặt ngàm treo tường' })
  },
  {
    test: k => k.includes('BẢO HÀNH'),
    build: (mainVal, subNote) => ({ title: `BẢO HÀNH ${mainVal}`, subtitle: subNote || 'Chính hãng Quốc Việt Computer' })
  }
];

/** Chuyển đổi cặp Key/Value thành cấu trúc 2 tầng: Tiêu đề đỏ + Mô tả chi tiết + iconType. */
function formatSpecKeyVal(k, v, itemIndex = 0) {
  const kUpper = (k || '').toUpperCase().trim();
  const vTrim = (v || '').trim();
  const parenMatch = vTrim.match(/^(.*?)\s*\((.*?)\)$/);
  const mainVal = parenMatch ? parenMatch[1].trim() : vTrim;
  const subNote = parenMatch ? parenMatch[2].trim() : '';

  let title = '';
  let subtitle = '';

  const matchedRule = SPEC_FORMAT_RULES.find(r => r.test(kUpper, mainVal));
  if (matchedRule) {
    const built = matchedRule.build(mainVal, subNote, vTrim);
    title = built.title.toUpperCase();
    subtitle = built.subtitle;
  } else if (mainVal.length <= 16) {
    title = `${kUpper} ${mainVal.toUpperCase()}`;
    subtitle = subNote || '';
  } else {
    title = kUpper;
    subtitle = vTrim;
  }

  title = title.replace(/[:\-–]\s*$/, '').trim();
  if (title.length > 32) {
    const words = title.split(' ');
    let acc = '';
    for (const w of words) {
      if ((acc + ' ' + w).trim().length <= 30) {
        acc = (acc + ' ' + w).trim();
      } else {
        break;
      }
    }
    title = acc || title.slice(0, 30);
  }

  const iconType = detectIconType(`${title} ${subtitle} ${k} ${v}`, itemIndex);
  return { title, subtitle, iconType, val: mainVal || subtitle || title };
}

const KNOWN_SPEC_LABELS = [
  'hãng sản xuất', 'thương hiệu', 'nhà sản xuất',
  'loại màn hình', 'kiểu màn hình',
  'kích thước màn hình', 'kích cỡ màn hình', 'kích thước', 'kích cỡ',
  'độ phân giải màn hình', 'độ phân giải',
  'công nghệ tấm nền', 'công nghệ panel', 'tấm nền',
  'tốc độ làm tươi', 'tần số quét',
  'thời gian phản hồi', 'thời gian đáp ứng',
  'độ sáng màn hình', 'độ sáng',
  'độ tương phản', 'tỉ lệ tương phản', 'tương phản',
  'tỉ lệ màn hình', 'tỷ lệ khung hình', 'tỉ lệ',
  'góc nhìn', 'màu sắc', 'khả năng hiển thị màu',
  'chuẩn kết nối', 'cổng kết nối', 'kết nối',
  'chuẩn vesa', 'ngàm vesa', 'trọng lượng',
  'mã sản phẩm', 'mã hiệu', 'model',
  'nhân đồ họa', 'xung nhịp gpu', 'dung lượng vram', 'chuẩn giao tiếp'
];

const IGNORE_SPEC_PATTERNS = [
  /^thông số kỹ thuật/i,
  /^đặc điểm nổi bật/i,
  /^tổng quan/i,
  /^chi tiết sản phẩm/i,
  /^bảng thông số/i,
  /^thông tin chung/i,
  /^mô tả sản phẩm/i,
  /^chính sách bảo hành/i
];

/** Phân tách danh sách thông số văn bản người dùng nhập thành mảng item có icon phù hợp. */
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
    { title: 'NHÂN ĐỒ HỌA', subtitle: 'AMD Radeon™ RX 6500 XT (RDNA 2)', iconType: 'gpu' },
    { title: 'SỐ NHÂN STREAM', subtitle: '1024 Stream Processors đa luồng', iconType: 'stream' },
    { title: 'XUNG NHỊP GPU', subtitle: 'Boost Clock lên đến 2815 MHz', iconType: 'clock' },
    { title: 'DUNG LƯỢNG VRAM', subtitle: '4GB GDDR6 (Băng thông 64-bit)', iconType: 'vram' },
    { title: 'CHUẨN GIAO TIẾP', subtitle: 'PCI Express 4.0 thế hệ mới', iconType: 'pcie' },
    { title: 'TẢN NHIỆT KHÍ', subtitle: 'WINDFORCE 2X quạt xoay đảo chiều', iconType: 'cooling' }
  ];

  const trimmed = (rawSpecs || '').trim();
  if (!trimmed) {
    return defaultCategory === 'vga' ? defaultVgaSpecs : defaultMonitorSpecs;
  }

  const lines = trimmed.split('\n')
    .map(l => l.trim().replace(/^[-*•\d+.]\s*/, ''))
    .filter(l => l && !IGNORE_SPEC_PATTERNS.some(p => p.test(l)));

  return lines.map((line, index) => {
    if (/\t+|\s{2,}/.test(line)) {
      const parts = line.split(/\t+|\s{2,}/).map(p => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        return formatSpecKeyVal(parts[0], parts.slice(1).join(' '), index);
      }
    }

    if (line.includes(' - ') || line.includes(' | ')) {
      const sep = line.includes(' - ') ? ' - ' : ' | ';
      const parts = line.split(sep);
      return formatSpecKeyVal(parts[0], parts.slice(1).join(sep), index);
    }

    if (line.includes(':')) {
      const parts = line.split(':');
      return formatSpecKeyVal(parts[0], parts.slice(1).join(':'), index);
    }

    const lower = line.toLowerCase();
    for (const kl of KNOWN_SPEC_LABELS) {
      if (lower.startsWith(kl)) {
        const k = line.slice(0, kl.length).trim();
        const v = line.slice(kl.length).trim().replace(/^[:\-–\s]+/, '').trim();
        if (v) return formatSpecKeyVal(k, v, index);
      }
    }

    const words = line.split(' ');
    const title = words.length > 3 ? words.slice(0, 2).join(' ').toUpperCase() : line.toUpperCase();
    const subtitle = words.length > 3 ? words.slice(2).join(' ') : '';
    const iconType = detectIconType(`${title} ${subtitle} ${line}`, index);
    return { title, subtitle, iconType, val: subtitle || title };
  });
}

const SLOT_REPRESENTATION_TESTS = {
  size: t => t.includes('KÍCH THƯỚC') || t.includes('KÍCH CỠ') || t.includes('INCH') || t.includes('"'),
  resolution: t => t.includes('PHÂN GIẢI') || t.includes('FULL HD') || t.includes('FHD') || t.includes('1080') || t.includes('2K') || t.includes('4K'),
  panel: t => t.includes('TẤM NỀN') || t.includes('PANEL') || t.includes('IPS') || /\bVA\b/.test(t) || t.includes('OLED') || t.includes('TN'),
  hz: t => t.includes('TẦN SỐ') || t.includes('QUÉT') || t.includes('HZ'),
  ms: t => t.includes('PHẢN HỒI') || t.includes('ĐÁP ỨNG') || /\b\d+(\.\d+)?\s*MS\b/i.test(t) || t.includes('GTG'),
  brightness: t => t.includes('ĐỘ SÁNG') || t.includes('NITS') || t.includes('NIT') || t.includes('CD/M'),
  contrast: t => t.includes('TƯƠNG PHẢN'),
  color: t => t.includes('MÀU SẮC') || t.includes('SRGB') || t.includes('NTSC'),
  ports: t => t.includes('CỔNG') || t.includes('KẾT NỐI') || t.includes('HDMI') || t.includes('VGA') || t.includes('DISPLAYPORT'),
  vesa: t => t.includes('VESA'),
  warranty: t => t.includes('BẢO HÀNH') || t.includes('WARRANTY'),
  audio: t => t.includes('ÂM THANH') || t.includes('LOA') || t.includes('SPEAKER'),
  cooling: t => t.includes('TẢN NHIỆT') || t.includes('QUẠT') || t.includes('FAN') || t.includes('COOLING') || t.includes('TẢN'),
  power: t => t.includes('NGUỒN') || t.includes('CÔNG SUẤT') || t.includes('WATT') || t.includes('PIN'),
  cpu: t => t.includes('CPU') || t.includes('VI XỬ LÝ') || t.includes('INTEL') || t.includes('RYZEN'),
  ram: t => t.includes('RAM') || t.includes('DDR4') || t.includes('DDR5'),
  storage: t => t.includes('SSD') || t.includes('HDD') || t.includes('Ổ CỨNG') || t.includes('NVME'),
  network: t => t.includes('MẠNG') || t.includes('WIFI') || t.includes('BLUETOOTH'),
  weight: t => t.includes('TRỌNG LƯỢNG') || t.includes('CÂN NẶNG'),
  gpu: t => t.includes('NHÂN ĐỒ HỌA') || t.includes('GPU') || t.includes('VGA'),
  vram: t => t.includes('VRAM'),
  clock: t => t.includes('XUNG NHỊP') || t.includes('CLOCK'),
  mainboard: t => t.includes('MAIN') || t.includes('BO MẠCH') || t.includes('MOTHERBOARD'),
  case: t => t.includes('CASE') || t.includes('VỎ') || t.includes('THÙNG')
};

/** Trích xuất tối đa 6-8 huy hiệu chân trang chuẩn Quốc Việt theo đúng loại sản phẩm. */
function extractBottomBadges(specItems, fullName, isWhite = true, hasUserSpecs = false) {
  if (!hasUserSpecs && window.currentAiFooterBadges && Array.isArray(window.currentAiFooterBadges) && window.currentAiFooterBadges.length >= 6) {
    return window.currentAiFooterBadges;
  }

  const lowerFull = (fullName || '').toLowerCase();
  const isVga = lowerFull.includes('vga') || lowerFull.includes('card') || lowerFull.includes('rx ') || lowerFull.includes('rtx');
  const isPc = lowerFull.includes('pc') || lowerFull.includes('máy tính') || lowerFull.includes('workstation') || lowerFull.includes('case') || lowerFull.includes('đồng bộ');
  const maxBadgeCount = isWhite ? 8 : 6;

  const slots = {};

  if (!hasUserSpecs && !isPc) {
    const upperName = (fullName || '').toUpperCase();
    const nameSizeMatch = upperName.match(/(\d+(\.\d+)?\s*(INCH|"))/i) || upperName.match(/(\d+(\.\d+)?)\s*(?="|INCH)/i);
    if (nameSizeMatch) {
      const v = nameSizeMatch[0].includes('INCH') || nameSizeMatch[0].includes('"')
        ? nameSizeMatch[0].replace(/inch/i, '"').trim()
        : `${nameSizeMatch[0]}"`;
      slots.size = { iconType: 'monitor', val: v, label: 'KÍCH THƯỚC' };
    }
    if (upperName.includes('4K') || upperName.includes('UHD')) {
      slots.resolution = { iconType: 'resolution', val: '4K UHD', label: 'ĐỘ PHÂN GIẢI' };
    } else if (upperName.includes('2K') || upperName.includes('QHD')) {
      slots.resolution = { iconType: 'resolution', val: '2K QHD', label: 'ĐỘ PHÂN GIẢI' };
    } else if (upperName.includes('FHD') || upperName.includes('FULL HD') || upperName.includes('1080P')) {
      slots.resolution = { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' };
    }
  }

  for (const item of (specItems || [])) {
    const text = `${item.title || ''} ${item.subtitle || ''}`.toUpperCase();
    const isRamOrStorage = text.includes('RAM') || text.includes('DDR') || text.includes('SSD') || text.includes('HDD') || text.includes('NVME') || text.includes('VRAM') || text.includes('BỘ NHỚ');

    if (!isPc && !isRamOrStorage && !slots.size && (text.includes('KÍCH THƯỚC MÀN') || text.includes('KÍCH CỠ MÀN') || /\b\d+(\.\d+)?\s*(INCH|")\b/i.test(text))) {
      const m = text.match(/(\d+(\.\d+)?\s*(INCH|"))/i);
      if (m) slots.size = { iconType: 'monitor', val: m[0].replace(/inch/i, '"').trim(), label: 'KÍCH THƯỚC' };
    }

    if (!slots.resolution && (text.includes('PHÂN GIẢI') || text.includes('FULL HD') || text.includes('FHD') || text.includes('1920') || text.includes('4K') || text.includes('2K') || text.includes('QHD') || text.includes('UHD'))) {
      const v = text.includes('4K') ? '4K UHD' : (text.includes('2K') ? '2K QHD' : 'FULL HD 1080P');
      slots.resolution = { iconType: 'resolution', val: v, label: 'ĐỘ PHÂN GIẢI' };
    }

    if (!slots.panel && (text.includes('TẤM NỀN') || text.includes('PANEL') || text.includes('IPS') || /\bVA\b/.test(text) || text.includes('OLED') || text.includes('TN') || text.includes('WLED'))) {
      const v = text.includes('IPS') ? 'TẤM NỀN IPS' : (text.includes('OLED') ? 'TẤM NỀN OLED' : (text.includes('TN') ? 'TẤM NỀN TN' : 'TẤM NỀN VA'));
      const ic = text.includes('IPS') ? 'ips' : (text.includes('OLED') ? 'oled' : 'va');
      slots.panel = { iconType: ic, val: v, label: 'CÔNG NGHỆ PANEL' };
    }

    if (!slots.hz && (text.includes('TẦN SỐ') || text.includes('QUÉT') || text.includes('HZ'))) {
      const m = text.match(/(\d+\s*HZ)/i) || text.match(/(\d+)/);
      if (m) slots.hz = { iconType: 'hz', val: m[0].toUpperCase().includes('HZ') ? m[0].toUpperCase() : `${m[0]}Hz`, label: 'TẦN SỐ QUÉT' };
    }

    if (!slots.ms && (text.includes('PHẢN HỒI') || text.includes('ĐÁP ỨNG') || /\b\d+(\.\d+)?\s*MS\b/i.test(text) || text.includes('GTG') || text.includes('MPRT'))) {
      const m = text.match(/(\d+(\.\d+)?\s*MS(\s*\(?GTG\)?)?)/i) || text.match(/(\d+(\.\d+)?\s*MS)/i) || text.match(/(\d+(\.\d+)?)/);
      if (m) {
        let v = m[0].trim();
        if (!v.toUpperCase().includes('MS')) v += 'ms';
        slots.ms = { iconType: 'ms', val: v.toUpperCase(), label: 'THỜI GIAN PHẢN HỒI' };
      }
    }

    if (!slots.brightness && (text.includes('ĐỘ SÁNG') || text.includes('NITS') || text.includes('NIT') || text.includes('CD/M'))) {
      const m = text.match(/(\d+\s*CD\/M)/i) || text.match(/(\d+\s*NITS?)/i) || text.match(/(\d+)/);
      if (m) {
        const v = m[0].replace(/cd\/m.*$/i, 'NITS').replace(/nit.*$/i, 'NITS').trim();
        slots.brightness = { iconType: 'brightness', val: v.includes('NITS') ? v : `${v} NITS`, label: 'ĐỘ SÁNG MÀN HÌNH' };
      }
    }

    if (!slots.contrast && (text.includes('TƯƠNG PHẢN') || text.includes('1000:1') || text.includes('3000:1') || text.includes('4000:1'))) {
      const m = text.match(/(\d+:\d+)/);
      slots.contrast = { iconType: 'contrast', val: m ? m[0] : '1000:1', label: 'TỈ LỆ TƯƠNG PHẢN' };
    }

    if (!slots.color && (text.includes('TRIỆU MÀU') || text.includes('NTSC') || text.includes('SRGB') || (text.includes('MÀU SẮC') && text.includes('16.')))) {
      const m = text.match(/(\d+(\.\d+)?\s*TRIỆU MÀU)/i);
      slots.color = { iconType: 'color', val: m ? m[0] : '16.7 TRIỆU MÀU', label: 'KHẢ NĂNG HIỂN THỊ' };
    }

    if (!slots.ports && (text.includes('CỔNG KẾT NỐI') || text.includes('KẾT NỐI') || text.includes('HDMI') || text.includes('VGA') || text.includes('DISPLAYPORT'))) {
      let pVal = 'HDMI, VGA';
      if (text.includes('DISPLAYPORT') && text.includes('HDMI')) pVal = 'HDMI, DP';
      else if (text.includes('TYPE-C')) pVal = 'TYPE-C, HDMI';
      slots.ports = { iconType: 'ports', val: pVal, label: 'CỔNG KẾT NỐI' };
    }

    if (!slots.vesa && text.includes('VESA')) {
      const m = text.match(/(\d+\s*x\s*\d+)/i);
      slots.vesa = { iconType: 'vesa', val: m ? `VESA ${m[0]}` : 'VESA 75x75', label: 'NGÀM VESA' };
    }

    if (!slots.warranty && (text.includes('BẢO HÀNH') || text.includes('WARRANTY') || text.includes('CHÍNH HÃNG'))) {
      const m = text.match(/(\d+\s*(THÁNG|NĂM))/i);
      slots.warranty = { iconType: 'warranty', val: m ? m[0].toUpperCase() : (item.val || '36 THÁNG'), label: 'BẢO HÀNH CHÍNH HÃNG' };
    }

    if (!slots.audio && (text.includes('ÂM THANH') || text.includes('LOA') || text.includes('SPEAKER') || text.includes('AUDIO'))) {
      const m = text.match(/(\d+x\d+W|\d+W)/i);
      slots.audio = { iconType: 'audio', val: m ? `LOA ${m[0].toUpperCase()}` : (item.val || 'LOA TÍCH HỢP'), label: 'ÂM THANH TÍCH HỢP' };
    }

    if (!slots.cooling && (text.includes('TẢN') || text.includes('QUẠT') || text.includes('FAN') || text.includes('COOLING') || text.includes('WINDFORCE') || text.includes('XIGMATEK'))) {
      const m = text.match(/(LIQUID[- ]KILLER\s*X?\s*\d+|WINDFORCE\s*\d+X|\d+\s*QUẠT|\d+\s*AIO)/i);
      slots.cooling = { iconType: 'cooling', val: m ? m[0].toUpperCase() : (item.val || 'TẢN NHIỆT KHÍ'), label: 'TẢN NHIỆT' };
    }

    if (!slots.power && (text.includes('NGUỒN') || text.includes('CÔNG SUẤT') || text.includes('PSU') || /\b\d+W\b/i.test(text) || text.includes('PIN'))) {
      const m = text.match(/(\d+\s*W)/i);
      slots.power = { iconType: 'power', val: m ? m[0].toUpperCase() : (item.val || 'CÔNG SUẤT ĐỀ NGHỊ'), label: 'NGUỒN CÔNG SUẤT' };
    }

    if (!slots.cpu && (text.includes('CPU') || text.includes('VI XỬ LÝ') || text.includes('CORE I') || text.includes('RYZEN') || text.includes('INTEL'))) {
      const m = text.match(/(Core\s+i\d+[-\s]?\d+\w*|Ryzen\s*\d+\s*\d+\w*|i\d+[-\s]\d+\w*)/i);
      slots.cpu = { iconType: 'cpu', val: m ? m[0].toUpperCase() : (item.val || 'CPU INTEL'), label: 'VI XỬ LÝ' };
    }

    if (!slots.ram && (text.includes('RAM') || text.includes('DDR4') || text.includes('DDR5') || text.includes('BỘ NHỚ TRONG'))) {
      const m = text.match(/(\d+GB(\s*DDR\d+)?)/i);
      slots.ram = { iconType: 'ram', val: m ? m[0].toUpperCase() : (item.val || 'RAM'), label: 'BỘ NHỚ RAM' };
    }

    if (!slots.storage && (text.includes('SSD') || text.includes('HDD') || text.includes('NVME') || text.includes('Ổ CỨNG') || text.includes('STORAGE'))) {
      const m = text.match(/(\d+\s*(GB|TB)(\s*SSD|\s*NVME|\s*M\.?2)?)/i);
      slots.storage = { iconType: 'storage', val: m ? m[0].toUpperCase() : (item.val || 'SSD'), label: 'Ổ CỨNG LƯU TRỮ' };
    }

    if (!slots.network && (text.includes('MẠNG') || text.includes('WIFI') || text.includes('BLUETOOTH') || text.includes('LAN'))) {
      slots.network = { iconType: 'network', val: item.val || 'WIFI, LAN', label: 'KẾT NỐI MẠNG' };
    }

    if (!slots.weight && (text.includes('TRỌNG LƯỢNG') || text.includes('CÂN NẶNG') || text.includes('WEIGHT') || /\b\d+(\.\d+)?\s*(KG|GRAM)\b/i.test(text))) {
      const m = text.match(/(\d+(\.\d+)?\s*(KG|G))/i);
      slots.weight = { iconType: 'weight', val: m ? m[0].toUpperCase() : (item.val || 'TRỌNG LƯỢNG'), label: 'TRỌNG LƯỢNG' };
    }

    if (!slots.mainboard && (text.includes('MAIN') || text.includes('BO MẠCH') || text.includes('MOTHERBOARD') || /\b(Z690|Z790|B760|B660|H610|X670|B650)\b/.test(text))) {
      const m = text.match(/(Z690|B760|B660|H610|Z790|X670|B650)/i);
      slots.mainboard = { iconType: 'feature', val: m ? `MAIN ${m[0].toUpperCase()}` : (item.val || 'MAINBOARD'), label: 'BO MẠCH CHỦ' };
    }

    if (!slots.case && (text.includes('CASE') || text.includes('VỎ') || text.includes('THÙNG MÁY'))) {
      const m = text.match(/(NZXT\s*H\d+|CASE\s*\w+)/i);
      slots.case = { iconType: 'feature', val: m ? m[0].toUpperCase() : (item.val || 'VỎ CASE'), label: 'VỎ CASE' };
    }

    if (!slots.gpu && (text.includes('NHÂN ĐỒ HỌA') || text.includes('RADEON') || text.includes('GEFORCE') || text.includes('RTX') || text.includes('RX ') || text.includes('VGA'))) {
      const m = text.match(/(RTX\s*\d+(\s*TI)?(\s*\d+GB)?|RX\s*\d+(\s*XT)?(\s*\d+GB)?)/i);
      slots.gpu = { iconType: 'gpu', val: m ? m[0] : (item.val || 'GPU'), label: 'CARD ĐỒ HỌA' };
    }

    if (!slots.vram && (text.includes('VRAM') || text.includes('GDDR'))) {
      const m = text.match(/(\d+GB(\s*GDDR\d+)?)/i);
      slots.vram = { iconType: 'vram', val: m ? m[0] : (item.val || 'VRAM'), label: 'DUNG LƯỢNG VRAM' };
    }

    if (!slots.clock && (text.includes('XUNG NHỊP') || text.includes('CLOCK') || text.includes('MHZ'))) {
      const m = text.match(/(\d+\s*MHZ)/i);
      slots.clock = { iconType: 'clock', val: m ? m[0] : (item.val || 'BOOST CLOCK'), label: 'XUNG NHỊP GPU' };
    }
  }

  if (hasUserSpecs) {
    const userBadges = [];
    const usedKeys = new Set();
    const usedTexts = new Set();

    const slotOrder = isVga
      ? ['gpu', 'vram', 'clock', 'cooling', 'power', 'ports', 'warranty']
      : isPc
        ? ['cpu', 'gpu', 'ram', 'storage', 'mainboard', 'cooling', 'case', 'power', 'warranty', 'network']
        : ['size', 'resolution', 'panel', 'hz', 'ms', 'brightness', 'contrast', 'color', 'ports', 'vesa', 'warranty', 'audio', 'cooling', 'power', 'cpu', 'ram', 'storage', 'network', 'weight'];

    for (const key of slotOrder) {
      const slotObj = slots[key];
      if (slotObj && !usedKeys.has(key)) {
        userBadges.push(slotObj);
        usedKeys.add(key);
        if (slotObj.label) usedTexts.add(slotObj.label.toUpperCase());
        if (slotObj.val) usedTexts.add(slotObj.val.toUpperCase());
      }
    }

    const isItemRepresented = (item) => {
      const text = `${item.title || ''} ${item.subtitle || ''}`.toUpperCase();
      for (const key of usedKeys) {
        if (SLOT_REPRESENTATION_TESTS[key]?.(text)) return true;
      }
      return false;
    };

    for (const item of (specItems || [])) {
      if (userBadges.length >= maxBadgeCount) break;
      if (isItemRepresented(item)) continue;

      const t = (item.title || '').trim();
      const s = (item.subtitle || '').trim();
      const v = (item.val || '').trim();

      let displayVal = (v && v !== t ? v : (s || t)).toUpperCase();
      if (displayVal.length > 18) displayVal = displayVal.slice(0, 16) + '..';

      let displayLabel = t.toUpperCase();
      if (displayLabel.length > 18) displayLabel = displayLabel.slice(0, 16) + '..';

      if (!usedTexts.has(displayVal) && !usedTexts.has(displayLabel)) {
        userBadges.push({
          iconType: item.iconType || detectIconType(`${displayLabel} ${displayVal}`, userBadges.length),
          val: displayVal,
          label: displayLabel === displayVal ? '' : displayLabel
        });
        usedTexts.add(displayVal);
        usedTexts.add(displayLabel);
      }
    }

    if (userBadges.length > 0) {
      return userBadges.slice(0, maxBadgeCount);
    }
  }

  if (isVga) {
    return [
      slots.gpu || { iconType: 'gpu', val: 'RX 6500 XT', label: 'NHÂN ĐỒ HỌA' },
      slots.vram || { iconType: 'vram', val: '4GB GDDR6', label: 'DUNG LƯỢNG VRAM' },
      slots.clock || { iconType: 'clock', val: '2815 MHz', label: 'XUNG NHỊP BOOST' },
      { iconType: 'stream', val: '1024 CORES', label: 'STREAM PROCESSORS' },
      { iconType: 'pcie', val: 'PCIe 4.0', label: 'CHUẨN GIAO TIẾP' },
      slots.cooling || { iconType: 'cooling', val: 'WINDFORCE 2X', label: 'TẢN NHIỆT KÉP' }
    ].slice(0, maxBadgeCount);
  }

  if (isPc) {
    return [
      slots.cpu || { iconType: 'cpu', val: 'Core i9-12900K', label: 'VI XỬ LÝ' },
      slots.gpu || { iconType: 'gpu', val: 'RTX 3060 12GB', label: 'CARD ĐỒ HỌA' },
      slots.ram || { iconType: 'ram', val: '32GB DDR4', label: 'BỘ NHỚ RAM' },
      slots.storage || { iconType: 'storage', val: '500GB SSD M.2', label: 'Ổ CỨNG LƯU TRỮ' },
      slots.mainboard || { iconType: 'feature', val: 'MAIN Z690', label: 'BO MẠCH CHỦ' },
      slots.cooling || { iconType: 'cooling', val: 'TẢN AIO 240', label: 'TẢN NHIỆT' },
      slots.power || { iconType: 'power', val: '650W BRONZE', label: 'NGUỒN CÔNG SUẤT' },
      slots.case || { iconType: 'feature', val: 'CASE GAMING', label: 'VỎ CASE' }
    ].slice(0, maxBadgeCount);
  }

  return [
    slots.size || { iconType: 'monitor', val: '24.5"', label: 'KÍCH THƯỚC' },
    slots.resolution || { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' },
    slots.panel || { iconType: 'ips', val: 'TẤM NỀN IPS', label: 'CÔNG NGHỆ PANEL' },
    slots.hz || { iconType: 'hz', val: '100Hz', label: 'TẦN SỐ QUÉT' },
    slots.ms || { iconType: 'ms', val: '5ms GTG', label: 'THỜI GIAN PHẢN HỒI' },
    slots.brightness || { iconType: 'brightness', val: '250 NITS', label: 'ĐỘ SÁNG MÀN HÌNH' },
    slots.contrast || { iconType: 'contrast', val: '1000:1', label: 'TỈ LỆ TƯƠNG PHẢN' },
    slots.ports || { iconType: 'ports', val: 'HDMI, VGA', label: 'CỔNG KẾT NỐI' }
  ].slice(0, maxBadgeCount);
}

const TITLE_PREFIXES = [
  { key: 'bộ pc gaming - đồ hoạ', label: 'Bộ PC Gaming - Đồ Họa' },
  { key: 'bộ pc gaming - đồ họa', label: 'Bộ PC Gaming - Đồ Họa' },
  { key: 'bộ pc gaming', label: 'Bộ PC Gaming' },
  { key: 'bộ pc đồ hoạ', label: 'Bộ PC Đồ Họa' },
  { key: 'bộ pc đồ họa', label: 'Bộ PC Đồ Họa' },
  { key: 'bộ pc văn phòng', label: 'Bộ PC Văn Phòng' },
  { key: 'bộ pc workstation', label: 'PC Workstation' },
  { key: 'bộ pc', label: 'Bộ PC' },
  { key: 'bộ máy tính chơi game', label: 'PC Gaming' },
  { key: 'bộ máy tính văn phòng', label: 'PC Văn Phòng' },
  { key: 'bộ máy tính để bàn', label: 'Bộ PC' },
  { key: 'bộ máy tính', label: 'Bộ PC' },
  { key: 'máy tính chơi game', label: 'PC Gaming' },
  { key: 'máy tính đồng bộ', label: 'PC Đồng Bộ' },
  { key: 'máy tính để bàn', label: 'PC' },
  { key: 'máy tính văn phòng', label: 'PC Văn Phòng' },
  { key: 'máy tính trạm', label: 'PC Workstation' },
  { key: 'pc gaming - đồ hoạ', label: 'PC Gaming - Đồ Họa' },
  { key: 'pc gaming - đồ họa', label: 'PC Gaming - Đồ Họa' },
  { key: 'pc gaming', label: 'PC Gaming' },
  { key: 'pc đồ hoạ', label: 'PC Đồ Họa' },
  { key: 'pc đồ họa', label: 'PC Đồ Họa' },
  { key: 'pc văn phòng', label: 'PC Văn Phòng' },
  { key: 'pc workstation', label: 'PC Workstation' },
  { key: 'pc', label: 'PC' },
  { key: 'card màn hình', label: 'Card màn hình' },
  { key: 'card đồ họa', label: 'Card màn hình' },
  { key: 'card đồ hoạ', label: 'Card màn hình' },
  { key: 'vga', label: 'Card màn hình' },
  { key: 'màn hình vi tính gaming', label: 'Màn hình Gaming' },
  { key: 'màn hình máy tính gaming', label: 'Màn hình Gaming' },
  { key: 'màn hình gaming', label: 'Màn hình Gaming' },
  { key: 'màn hình vi tính', label: 'Màn hình' },
  { key: 'màn hình máy tính', label: 'Màn hình' },
  { key: 'màn hình đồ họa', label: 'Màn hình' },
  { key: 'màn hình', label: 'Màn hình' },
  { key: 'laptop gaming', label: 'Laptop Gaming' },
  { key: 'laptop', label: 'Laptop' },
  { key: 'bàn phím cơ', label: 'Bàn phím cơ' },
  { key: 'bàn phím', label: 'Bàn phím' },
  { key: 'chuột gaming', label: 'Chuột Gaming' },
  { key: 'chuột', label: 'Chuột' },
  { key: 'tai nghe gaming', label: 'Tai nghe Gaming' },
  { key: 'tai nghe', label: 'Tai nghe' },
  { key: 'bo mạch chủ', label: 'Bo mạch chủ' },
  { key: 'mainboard', label: 'Bo mạch chủ' },
  { key: 'bộ vi xử lý', label: 'CPU' },
  { key: 'vi xử lý', label: 'CPU' },
  { key: 'cpu', label: 'CPU' },
  { key: 'nguồn máy tính', label: 'Nguồn' },
  { key: 'nguồn', label: 'Nguồn' },
  { key: 'vỏ case gaming', label: 'Vỏ Case' },
  { key: 'vỏ case', label: 'Vỏ Case' },
  { key: 'case', label: 'Vỏ Case' },
  { key: 'ổ cứng ssd', label: 'Ổ cứng SSD' },
  { key: 'ổ cứng hdd', label: 'Ổ cứng HDD' },
  { key: 'ổ cứng', label: 'Ổ cứng' },
  { key: 'ram', label: 'RAM' }
];

const COMMON_TITLE_BRANDS = [
  'DELL', 'GIGABYTE', 'ASUS', 'MSI', 'SAMSUNG', 'LG', 'HP', 'ACER',
  'VIEWSONIC', 'VSP', 'SINGPC', 'E-DRA', 'EDRA', 'INTEL', 'AMD', 'AOC',
  'PHILIPS', 'CORSAIR', 'KINGSTON'
];

/** Phân tích tiêu đề sản phẩm thành dòng chính, banner đỏ và dòng chi tiết đầy đủ. */
function parsePosterTitle(fullName, brand = '', isVga = false) {
  let title = (fullName || '').trim();
  let subCode = '';
  let subTitle = '';

  const parenMatch = title.match(/^(.*?)\s*(\(.*?\))\s*$/);
  if (parenMatch && parenMatch[1].trim()) {
    title = parenMatch[1].trim();
    subCode = parenMatch[2].replace(/^[([{]\s*|[)\]}]\s*$/g, '').trim();
  }

  const brandUpper = (brand || '').trim().toUpperCase();
  const lowerTitle = title.toLowerCase();

  let line1 = '';
  let bannerText = '';
  let remainder = '';

  const matchedPrefix = TITLE_PREFIXES.find(p => lowerTitle.startsWith(p.key));
  if (matchedPrefix) {
    remainder = title.slice(matchedPrefix.key.length).trim().replace(/^[:\-–]\s*/, '').trim();
    let brandInTitle = '';
    if (brand && remainder.toUpperCase().startsWith(brandUpper)) {
      brandInTitle = brand;
      remainder = remainder.slice(brand.length).trim();
    } else {
      for (const b of COMMON_TITLE_BRANDS) {
        if (remainder.toUpperCase().startsWith(b)) {
          brandInTitle = remainder.slice(0, b.length);
          remainder = remainder.slice(b.length).trim();
          break;
        }
      }
    }
    const bDisplay = brandInTitle || (brand && !['LOTTE', 'QUỐC VIỆT'].includes(brandUpper) ? brand : '');
    line1 = bDisplay ? `${matchedPrefix.label} ${bDisplay}` : matchedPrefix.label;
  } else if (brandUpper && lowerTitle.includes(brandUpper.toLowerCase())) {
    const idx = lowerTitle.indexOf(brandUpper.toLowerCase());
    const bDisplay = title.slice(idx, idx + brand.length);
    line1 = isVga ? `Card màn hình ${bDisplay}` : (lowerTitle.includes('inch') ? `Màn hình ${bDisplay}` : bDisplay);
    const after = title.slice(idx + brand.length).trim().replace(/^[:\-–]\s*/, '');
    const before = title.slice(0, idx).trim();
    remainder = after || before;
  } else if (brand) {
    line1 = isVga ? `Card màn hình ${brand}` : (lowerTitle.includes('inch') ? `Màn hình ${brand}` : brand);
    remainder = title;
  } else {
    const words = title.split(' ');
    if (words.length > 2) {
      line1 = words.slice(0, 2).join(' ');
      remainder = words.slice(2).join(' ');
    } else {
      line1 = '';
      remainder = title;
    }
  }

  remainder = (remainder || '').replace(/^[:\-–\s]+/, '').trim();

  const cpuMatch = remainder.match(/(Intel\s+Core\s+i\d+\s*[-–]?\s*\d+\w*(\s*thế\s*hệ\s*\d+)?|Core\s+i\d+\s*[-–]?\s*\d+\w*(\s*thế\s*hệ\s*\d+)?|Ryzen\s*\d+\s*\d+\w*|i\d+\s*[-–]\s*\d+\w*)/i);
  const gpuMatch = remainder.match(/(GeForce\s+RTX\s*\d+(\s*Ti)?|RTX\s*\d+(\s*Ti)?|Radeon\s+RX\s*\d+(\s*XT)?|RX\s*\d+(\s*XT)?|GTX\s*\d+(\s*Ti)?)/i);

  if (cpuMatch) {
    const idx = remainder.indexOf(cpuMatch[0]);
    bannerText = cpuMatch[0].trim();
    const afterCpu = remainder.slice(idx + cpuMatch[0].length).trim().replace(/^[:\-–\s]+/, '');
    if (afterCpu && afterCpu.length <= 16 && !bannerText.toLowerCase().includes('thế hệ')) {
      bannerText = `${bannerText} ${afterCpu}`.trim();
    }
    const beforeCpu = remainder.slice(0, idx).trim().replace(/[:\-–\s]+$/, '');
    subTitle = [beforeCpu, afterCpu.length > 16 ? afterCpu : ''].filter(Boolean).join(' – ');
  } else if (gpuMatch) {
    const idx = remainder.indexOf(gpuMatch[0]);
    const gpuStr = gpuMatch[0].trim();
    const afterGpu = remainder.slice(idx + gpuMatch[0].length).trim().replace(/^[:\-–\s]+/, '');
    const beforeGpu = remainder.slice(0, idx).trim().replace(/[:\-–\s]+$/, '');
    if (afterGpu && afterGpu.length <= 16) {
      bannerText = `${gpuStr} ${afterGpu}`.trim();
      subTitle = beforeGpu;
    } else {
      bannerText = gpuStr;
      subTitle = [beforeGpu, afterGpu].filter(Boolean).join(' – ');
    }
  } else if (remainder.includes(' - ')) {
    const parts = remainder.split(' - ').map(p => p.trim()).filter(Boolean);
    bannerText = parts[0];
    subTitle = parts.slice(1).join(' – ');
  } else if (remainder.includes('|') || remainder.includes('/')) {
    const parts = remainder.split(/[|/]/).map(p => p.trim()).filter(Boolean);
    bannerText = parts[0];
    subTitle = parts.slice(1).join(' – ');
  } else {
    bannerText = remainder;
  }

  if (!bannerText) bannerText = title;
  if (line1 && line1.trim().toLowerCase() === bannerText.trim().toLowerCase()) {
    line1 = '';
  }

  return { line1, bannerText, subTitle, subCode };
}
