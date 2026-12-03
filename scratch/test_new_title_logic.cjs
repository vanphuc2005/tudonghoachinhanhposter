// Test script to prototype the enhanced parsePosterTitle and extractBottomBadges
const fs = require('fs');
const vm = require('vm');

// Let's test the new parsePosterTitle implementation
function parsePosterTitleNew(fullName, brand = '', isVga = false) {
  let title = (fullName || '').trim();
  let subCode = '';
  let subTitle = '';

  // 1. Tách mã trong ngoặc nếu có ở cuối: ví dụ (GV-R65XTEAGLE-4GD) hoặc (E2222H)
  const parenMatch = title.match(/^(.*?)\s*(\(.*?\))\s*$/);
  if (parenMatch && parenMatch[1].trim()) {
    title = parenMatch[1].trim();
    subCode = parenMatch[2].replace(/^[([{]\s*|[)\]}]\s*$/g, '').trim();
  }

  const brandUpper = (brand || '').trim().toUpperCase();
  const lowerTitle = title.toLowerCase();

  let line1 = '';
  let bannerText = '';

  const prefixes = [
    // PC & Máy tính để bàn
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

    // Card màn hình
    { key: 'card màn hình', label: 'Card màn hình' },
    { key: 'card đồ họa', label: 'Card màn hình' },
    { key: 'card đồ hoạ', label: 'Card màn hình' },
    { key: 'vga', label: 'Card màn hình' },

    // Màn hình
    { key: 'màn hình vi tính gaming', label: 'Màn hình Gaming' },
    { key: 'màn hình máy tính gaming', label: 'Màn hình Gaming' },
    { key: 'màn hình gaming', label: 'Màn hình Gaming' },
    { key: 'màn hình vi tính', label: 'Màn hình' },
    { key: 'màn hình máy tính', label: 'Màn hình' },
    { key: 'màn hình đồ họa', label: 'Màn hình' },
    { key: 'màn hình', label: 'Màn hình' },

    // Laptop & Thiết bị khác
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

  let matchedPrefix = prefixes.find(p => lowerTitle.startsWith(p.key));
  let remainder = '';

  if (matchedPrefix) {
    remainder = title.slice(matchedPrefix.key.length).trim().replace(/^[:\-–]\s*/, '').trim();
    let brandInTitle = '';
    if (brand && remainder.toUpperCase().startsWith(brandUpper)) {
      brandInTitle = brand;
      remainder = remainder.slice(brand.length).trim();
    } else {
      const commonBrands = ['DELL', 'GIGABYTE', 'ASUS', 'MSI', 'SAMSUNG', 'LG', 'HP', 'ACER', 'VIEWSONIC', 'VSP', 'SINGPC', 'E-DRA', 'EDRA', 'INTEL', 'AMD', 'AOC', 'PHILIPS', 'CORSAIR', 'KINGSTON'];
      for (const b of commonBrands) {
        if (remainder.toUpperCase().startsWith(b)) {
          brandInTitle = remainder.slice(0, b.length);
          remainder = remainder.slice(b.length).trim();
          break;
        }
      }
    }
    const bDisplay = brandInTitle || (brand && !['LOTTE', 'QUỐC VIỆT'].includes(brand.toUpperCase()) ? brand : '');
    line1 = bDisplay ? `${matchedPrefix.label} ${bDisplay}` : matchedPrefix.label;
  } else {
    if (brandUpper && lowerTitle.includes(brandUpper.toLowerCase())) {
      const idx = lowerTitle.indexOf(brandUpper.toLowerCase());
      const bDisplay = title.slice(idx, idx + brand.length);
      line1 = isVga ? `Card màn hình ${bDisplay}` : (lowerTitle.includes('inch') ? `Màn hình ${bDisplay}` : bDisplay);
      const after = title.slice(idx + brand.length).trim().replace(/^[:\-–]\s*/, '');
      const before = title.slice(0, idx).trim();
      remainder = after || before;
    } else {
      const words = title.split(' ');
      if (words.length > 2) {
        line1 = words.slice(0, 2).join(' ');
        remainder = words.slice(2).join(' ');
      } else {
        line1 = title;
        remainder = title;
      }
    }
  }

  remainder = (remainder || '').replace(/^[:\-–\s]+/, '').trim();

  // NẾU remainder CÓ DẤU ' - ' HOẶC DÀI (Ví dụ: "Đồ hoạ Alder Lake Intel Core i9 - 12900K thế hệ 12")
  // TUYỆT ĐỐI KHÔNG ĐƯỢC VỨT BỎ PHẦN ĐUÔI!
  // Phân tích thông minh: Trích xuất phần cấu hình / model cốt lõi vào Banner, phần còn lại vào subTitle
  const cpuMatch = remainder.match(/(Intel\s+Core\s+i\d+\s*[-–]?\s*\d+\w*(\s*thế\s*hệ\s*\d+)?|Core\s+i\d+\s*[-–]?\s*\d+\w*(\s*thế\s*hệ\s*\d+)?|Ryzen\s*\d+\s*\d+\w*|i\d+\s*[-–]\s*\d+\w*)/i);
  const gpuMatch = remainder.match(/(RTX\s*\d+(\s*Ti)?|RX\s*\d+(\s*XT)?|GTX\s*\d+(\s*Ti)?)/i);

  if (cpuMatch) {
    // Có chứa thông tin CPU mạnh mẽ (VD: Intel Core i9 - 12900K)
    const cpuStr = cpuMatch[0].trim();
    // Banner làm nổi bật con chip / cấu hình
    bannerText = cpuStr;
    // Kiểm tra xem có đuôi "thế hệ 12" hay "Gen 12" ngay sau đó không
    const afterCpu = remainder.slice(remainder.indexOf(cpuMatch[0]) + cpuMatch[0].length).trim().replace(/^[:\-–\s]+/, '');
    if (afterCpu && afterCpu.length <= 15) {
      bannerText = `${bannerText} ${afterCpu}`.trim();
    }
    // Dòng phụ hiển thị phần còn lại (VD: "Đồ hoạ Alder Lake")
    const beforeCpu = remainder.slice(0, remainder.indexOf(cpuMatch[0])).trim().replace(/[:\-–\s]+$/, '');
    subTitle = [beforeCpu, afterCpu.length > 15 ? afterCpu : ''].filter(Boolean).join(' – ');
    if (!subTitle && subCode) {
      subTitle = subCode;
      subCode = '';
    }
  } else if (gpuMatch) {
    const gpuStr = gpuMatch[0].trim();
    bannerText = gpuStr;
    const beforeGpu = remainder.slice(0, remainder.indexOf(gpuMatch[0])).trim().replace(/[:\-–\s]+$/, '');
    const afterGpu = remainder.slice(remainder.indexOf(gpuMatch[0]) + gpuMatch[0].length).trim().replace(/^[:\-–\s]+/, '');
    subTitle = [beforeGpu, afterGpu].filter(Boolean).join(' – ');
  } else if (remainder.includes(' - ')) {
    const parts = remainder.split(' - ').map(p => p.trim()).filter(Boolean);
    bannerText = parts[0];
    subTitle = parts.slice(1).join(' – ');
  } else {
    bannerText = remainder;
  }

  // Đảm bảo không bị rỗng
  if (!bannerText) bannerText = title;

  return { line1, bannerText, subTitle, subCode };
}

const input1 = 'Bộ PC Gaming - Đồ hoạ Alder Lake Intel Core i9 - 12900K thế hệ 12';
console.log('Test 1 with brand LOTTE:');
console.log(parsePosterTitleNew(input1, 'LOTTE', false));

const input2 = 'Màn hình vi tính DELL E2222H 21.5" FHD (E2222H)';
console.log('\nTest 2 with brand DELL:');
console.log(parsePosterTitleNew(input2, 'DELL', false));

const input3 = 'Card màn hình Gigabyte GeForce RTX 4060 Ti EAGLE OC 8G (GV-R65XTEAGLE-4GD)';
console.log('\nTest 3 with brand GIGABYTE:');
console.log(parsePosterTitleNew(input3, 'GIGABYTE', true));
