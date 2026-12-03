const pcSpecsRaw = `MAIN Z690
CPU INTEL Core i9-12900K
RAM 128GB (4X32GB)
SSD 500GB M2
VGA RTX 3060 12GB
TẢN ALL in one XIGMATEK LIQUID-KILLER X 240
CASE NZXT H710 Black`;

// Let's test bottom badges extraction logic with our new rules
function testBottomBadgesPC() {
  const isPc = true;
  const isVga = false;
  const maxBadgeCount = 8;
  const slots = {};

  const lines = pcSpecsRaw.split('\n');
  const specItems = lines.map(line => {
    const text = line.toUpperCase();
    let iconType = 'feature';
    if (text.includes('CPU') || text.includes('CORE I')) iconType = 'cpu';
    else if (text.includes('RAM') || text.includes('DDR')) iconType = 'ram';
    else if (text.includes('SSD') || text.includes('HDD')) iconType = 'storage';
    else if (text.includes('VGA') || text.includes('RTX')) iconType = 'gpu';
    else if (text.includes('TẢN') || text.includes('COOLING')) iconType = 'cooling';
    else if (text.includes('MAIN') || text.includes('Z690')) iconType = 'feature';
    else if (text.includes('CASE') || text.includes('NZXT')) iconType = 'feature';

    return { title: line, subtitle: '', iconType, val: line };
  });

  for (const item of specItems) {
    const text = item.title.toUpperCase();
    if (!slots.cpu && (text.includes('CPU') || text.includes('CORE I') || text.includes('INTEL') || text.includes('RYZEN'))) {
      const m = text.match(/(Core\s+i\d+[-\s]?\d+\w*|Ryzen\s*\d+\s*\d+\w*|i\d+[-\s]\d+\w*)/i);
      slots.cpu = { iconType: 'cpu', val: m ? m[0].toUpperCase() : 'INTEL CORE I9', label: 'VI XỬ LÝ' };
    }
    if (!slots.gpu && (text.includes('VGA') || text.includes('RTX') || text.includes('RX ') || text.includes('GTX'))) {
      const m = text.match(/(RTX\s*\d+(\s*TI)?(\s*\d+GB)?|RX\s*\d+(\s*XT)?(\s*\d+GB)?)/i);
      slots.gpu = { iconType: 'gpu', val: m ? m[0].toUpperCase() : 'VGA RỜI', label: 'CARD ĐỒ HỌA' };
    }
    if (!slots.ram && (text.includes('RAM') || text.includes('DDR'))) {
      const m = text.match(/(\d+GB)/i);
      slots.ram = { iconType: 'ram', val: m ? m[0].toUpperCase() : '128GB', label: 'BỘ NHỚ RAM' };
    }
    if (!slots.storage && (text.includes('SSD') || text.includes('HDD') || text.includes('NVME'))) {
      const m = text.match(/(\d+\s*(GB|TB)(\s*M\.?2)?)/i);
      slots.storage = { iconType: 'storage', val: m ? m[0].toUpperCase() : '500GB SSD', label: 'Ổ CỨNG LƯU TRỮ' };
    }
    if (!slots.mainboard && (text.includes('MAIN') || text.includes('BO MẠCH') || text.includes('Z690') || text.includes('B760'))) {
      const m = text.match(/(Z690|B760|B660|H610|Z790|X670|B650)/i);
      slots.mainboard = { iconType: 'feature', val: m ? `MAIN ${m[0].toUpperCase()}` : 'MAINBOARD', label: 'BO MẠCH CHỦ' };
    }
    if (!slots.cooling && (text.includes('TẢN') || text.includes('COOLING') || text.includes('XIGMATEK'))) {
      const m = text.match(/(LIQUID[- ]KILLER\s*X?\s*\d+|XIGMATEK\s*\d+|\d+\s*QUẠT|\d+\s*AIO)/i);
      slots.cooling = { iconType: 'cooling', val: m ? m[0].toUpperCase() : 'TẢN NHIỆT NƯỚC', label: 'TẢN NHIỆT' };
    }
    if (!slots.case && (text.includes('CASE') || text.includes('NZXT') || text.includes('THÙNG'))) {
      const m = text.match(/(NZXT\s*H\d+|CASE\s*\w+)/i);
      slots.case = { iconType: 'feature', val: m ? m[0].toUpperCase() : 'CASE GAMING', label: 'VỎ CASE' };
    }
  }

  const userBadges = [];
  const usedKeys = new Set();
  const checkAndAddSlot = (key, slotObj) => {
    if (slotObj && !usedKeys.has(key)) {
      userBadges.push(slotObj);
      usedKeys.add(key);
    }
  };

  if (isPc) {
    checkAndAddSlot('cpu', slots.cpu);
    checkAndAddSlot('gpu', slots.gpu);
    checkAndAddSlot('ram', slots.ram);
    checkAndAddSlot('storage', slots.storage);
    checkAndAddSlot('mainboard', slots.mainboard);
    checkAndAddSlot('cooling', slots.cooling);
    checkAndAddSlot('case', slots.case);
  }

  console.log('Final PC Badges:');
  userBadges.forEach((b, i) => console.log(`${i+1}. icon: ${b.iconType} | val: ${b.val} | label: ${b.label}`));
}

testBottomBadgesPC();
