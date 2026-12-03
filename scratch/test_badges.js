function extractBottomBadgesFromSpecs(specItems, fullName = '', defaultCategory = 'monitor') {
  const isMonitor = defaultCategory !== 'vga' && (!fullName.toLowerCase().includes('vga') && !fullName.toLowerCase().includes('card'));

  const defaultMonitorBadges = [
    { iconType: 'monitor', val: '24 INCH', label: 'KÍCH THƯỚC' },
    { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' },
    { iconType: 'va', val: 'TẤM NỀN VA', label: 'CÔNG NGHỆ PANEL' },
    { iconType: 'hz', val: '100Hz', label: 'TẦN SỐ QUÉT' },
    { iconType: 'ms', val: '5ms GTG', label: 'THỜI GIAN PHẢN HỒI' },
    { iconType: 'brightness', val: '250 NITS', label: 'ĐỘ SÁNG MÀN HÌNH' }
  ];

  const defaultVgaBadges = [
    { iconType: 'gpu', val: 'GAMING GPU', label: 'NHÂN ĐỒ HỌA' },
    { iconType: 'vram', val: 'GDDR6 VRAM', label: 'DUNG LƯỢNG VRAM' },
    { iconType: 'clock', val: 'BOOST CLOCK', label: 'XUNG NHỊP GPU' },
    { iconType: 'stream', val: 'MULTI-CORES', label: 'STREAM PROCESSORS' },
    { iconType: 'pcie', val: 'PCIe 4.0', label: 'CHUẨN GIAO TIẾP' },
    { iconType: 'resolution', val: 'DUAL FAN', label: 'TẢN NHIỆT KHÍ' }
  ];

  const fallback = isMonitor ? defaultMonitorBadges : defaultVgaBadges;
  const badges = [];
  const usedLabels = new Set();

  function addBadge(iconType, val, label) {
    if (badges.length >= 6) return;
    if (usedLabels.has(label)) return;
    usedLabels.add(label);
    badges.push({
      iconType,
      val: val.slice(0, 16),
      label: label.slice(0, 18)
    });
  }

  // 1. Quét từng mục trong specItems người dùng nhập
  for (const item of (specItems || [])) {
    const text = `${item.title || ''} ${item.subtitle || ''}`.toUpperCase();

    if (text.includes('KÍCH THƯỚC') || text.includes('INCH') || text.includes('24.5') || text.includes('21.5') || text.includes('27') || text.includes('32')) {
      const m = text.match(/(\d+(\.\d+)?\s*(INCH|"))/i) || text.match(/(\d+(\.\d+)?)/);
      const v = m ? (m[0].includes('INCH') || m[0].includes('"') ? m[0] : m[0] + ' INCH') : '24.5 INCH';
      addBadge('monitor', v, 'KÍCH THƯỚC');
    } else if (text.includes('PHÂN GIẢI') || text.includes('FULL HD') || text.includes('FHD') || text.includes('1920') || text.includes('4K') || text.includes('2K')) {
      const v = text.includes('4K') ? '4K UHD' : (text.includes('2K') ? '2K QHD' : 'FULL HD 1080P');
      addBadge('resolution', v, 'ĐỘ PHÂN GIẢI');
    } else if (text.includes('TẤM NỀN') || text.includes('PANEL') || text.includes('IPS') || /\bVA\b/.test(text) || text.includes('OLED')) {
      const v = text.includes('IPS') ? 'TẤM NỀN IPS' : (text.includes('OLED') ? 'TẤM NỀN OLED' : 'TẤM NỀN VA');
      const ic = text.includes('IPS') ? 'ips' : 'va';
      addBadge(ic, v, 'CÔNG NGHỆ PANEL');
    } else if (text.includes('TẦN SỐ') || text.includes('QUÉT') || text.includes('HZ')) {
      const m = text.match(/(\d+\s*HZ)/i) || text.match(/(\d+)/);
      const v = m ? (m[0].toUpperCase().includes('HZ') ? m[0].toUpperCase() : m[0] + 'Hz') : '100Hz';
      addBadge('hz', v, 'TẦN SỐ QUÉT');
    } else if (text.includes('PHẢN HỒI') || text.includes('ĐÁP ỨNG') || text.includes('MS') || text.includes('GTG')) {
      const m = text.match(/(\d+\s*MS(\s*GTG)?)/i) || text.match(/(\d+MS)/i) || text.match(/(\d+)/);
      const v = m ? (m[0].toUpperCase().includes('MS') ? m[0] : m[0] + 'ms GTG') : '5ms GTG';
      addBadge('ms', v, 'THỜI GIAN PHẢN HỒI');
    } else if (text.includes('ĐỘ SÁNG') || text.includes('NITS') || text.includes('NIT')) {
      const m = text.match(/(\d+\s*NITS?)/i) || text.match(/(\d+)/);
      const v = m ? (m[0].toUpperCase().includes('NIT') ? m[0] : m[0] + ' NITS') : '250 NITS';
      addBadge('brightness', v, 'ĐỘ SÁNG MÀN HÌNH');
    } else if (text.includes('TỈ LỆ') || text.includes('TỶ LỆ') || text.includes('16:9')) {
      const m = text.match(/(\d+:\d+)/);
      const v = m ? m[0] : '16:9';
      addBadge('monitor', v, 'TỈ LỆ KHUNG HÌNH');
    } else if (text.includes('VRAM') || text.includes('GDDR')) {
      const m = text.match(/(\d+GB(\s*GDDR\d+)?)/i);
      addBadge('vram', m ? m[0] : 'VRAM', 'DUNG LƯỢNG VRAM');
    } else if (text.includes('XUNG NHỊP') || text.includes('CLOCK') || text.includes('MHZ')) {
      const m = text.match(/(\d+\s*MHZ)/i);
      addBadge('clock', m ? m[0] : 'BOOST CLOCK', 'XUNG NHỊP GPU');
    }
  }

  // 2. Điền bổ sung từ fallback nếu chưa đủ 6 huy hiệu
  for (const fb of fallback) {
    if (badges.length >= 6) break;
    addBadge(fb.iconType, fb.val, fb.label);
  }

  return badges;
}

const sampleItems = [
  { title: 'HÃNG SẢN XUẤT VSP', subtitle: '' },
  { title: 'LOẠI MÀN HÌNH', subtitle: 'Màn hình phẳng' },
  { title: 'KÍCH THƯỚC 24.5 INCH', subtitle: 'Kiểu dáng phẳng, viền mỏng thanh lịch' },
  { title: 'TRỌNG LƯỢNG ĐANG CẬP NHẬT', subtitle: '' },
  { title: 'ĐỘ PHÂN GIẢI FULL HD', subtitle: '1920 x 1080 hình ảnh sắc nét' },
  { title: 'TỈ LỆ KHUNG HÌNH 16:9', subtitle: 'Chuẩn tỉ lệ hiển thị sắc nét' },
  { title: 'TẦN SỐ QUÉT 100HZ', subtitle: 'Hiển thị mượt mà, hạn chế xé hình' },
  { title: 'THỜI GIAN PHẢN HỒI 5MS', subtitle: 'Tốc độ phản hồi nhanh, mượt mà' }
];

console.log(extractBottomBadgesFromSpecs(sampleItems, 'Màn hình VSP 24.5 inch'));
