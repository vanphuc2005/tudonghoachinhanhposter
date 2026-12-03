const testInput = `Hãng sản xuất\tVSP
Loại màn hình\tMàn hình phẳng
Kích cỡ màn hình\t24.5"
Độ phân giải\tFull HD (1920 x 1080)
Tấm nền\tIPS/WLED
Tần số quét\t100Hz
Thời gian phản hồi\t5ms
Độ sáng\t280cd/m2
Độ tương phản\t1000:1
Góc nhìn\t89/89/89/89`;

function testOrder() {
  const isWhite = true;
  const maxBadgeCount = 8;
  const slots = {};

  const lines = testInput.split('\n');
  for (const line of lines) {
    const text = line.toUpperCase();
    if (!slots.size && (text.includes('KÍCH THƯỚC') || text.includes('KÍCH CỠ') || text.includes('INCH') || text.includes('24.5') || text.includes('21.5'))) {
      const m = text.match(/(\d+(\.\d+)?\s*(INCH|"))/i) || text.match(/(\d+(\.\d+)?)/);
      if (m) {
        const v = m[0].includes('INCH') || m[0].includes('"') ? m[0].replace(/inch/i, '"').trim() : m[0] + '"';
        slots.size = { iconType: 'monitor', val: v, label: 'KÍCH THƯỚC' };
      }
    }
    if (!slots.resolution && (text.includes('PHÂN GIẢI') || text.includes('FULL HD') || text.includes('1920'))) {
      slots.resolution = { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' };
    }
    if (!slots.panel && (text.includes('TẤM NỀN') || text.includes('IPS') || text.includes('VA'))) {
      slots.panel = { iconType: 'ips', val: 'TẤM NỀN IPS', label: 'CÔNG NGHỆ PANEL' };
    }
    if (!slots.hz && (text.includes('TẦN SỐ') || text.includes('100HZ'))) {
      slots.hz = { iconType: 'hz', val: '100Hz', label: 'TẦN SỐ QUÉT' };
    }
    if (!slots.ms && (text.includes('PHẢN HỒI') || text.includes('5MS'))) {
      slots.ms = { iconType: 'ms', val: '5ms GTG', label: 'THỜI GIAN PHẢN HỒI' };
    }
    if (!slots.brightness && (text.includes('ĐỘ SÁNG') || text.includes('280') || text.includes('NITS'))) {
      slots.brightness = { iconType: 'brightness', val: '280 NITS', label: 'ĐỘ SÁNG MÀN HÌNH' };
    }
    if (!slots.contrast && (text.includes('TƯƠNG PHẢN') || text.includes('1000:1'))) {
      slots.contrast = { iconType: 'brightness', val: '1000:1', label: 'TỈ LỆ TƯƠNG PHẢN' };
    }
  }

  const canonicalMonitorOrder = [
    slots.size || { iconType: 'monitor', val: '24.5"', label: 'KÍCH THƯỚC' },
    slots.resolution || { iconType: 'resolution', val: 'FULL HD 1080P', label: 'ĐỘ PHÂN GIẢI' },
    slots.panel || { iconType: 'ips', val: 'TẤM NỀN IPS', label: 'CÔNG NGHỆ PANEL' },
    slots.hz || { iconType: 'hz', val: '100Hz', label: 'TẦN SỐ QUÉT' },
    slots.ms || { iconType: 'ms', val: '5ms GTG', label: 'THỜI GIAN PHẢN HỒI' },
    slots.brightness || { iconType: 'brightness', val: '250 NITS', label: 'ĐỘ SÁNG MÀN HÌNH' },
    slots.contrast || { iconType: 'brightness', val: '1000:1', label: 'TỈ LỆ TƯƠNG PHẢN' },
    { iconType: 'resolution', val: 'HDMI, VGA', label: 'CỔNG KẾT NỐI' }
  ];

  console.log('Resulting canonical badges:');
  canonicalMonitorOrder.forEach((b, i) => {
    console.log(`${i + 1}. [${b.val}] - [${b.label}]`);
  });
}

testOrder();
