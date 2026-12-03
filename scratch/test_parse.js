function parsePosterTitle(fullName, brand = '', isVga = false) {
  let title = (fullName || '').trim();
  let subCode = '';

  const parenMatch = title.match(/^(.*?)\s*(\(.*?\))\s*$/);
  if (parenMatch && parenMatch[1].trim()) {
    title = parenMatch[1].trim();
    subCode = parenMatch[2].trim();
  }

  const brandUpper = (brand || '').trim().toUpperCase();
  const lowerTitle = title.toLowerCase();

  let line1 = '';
  let bannerText = '';

  const prefixes = [
    { key: 'card màn hình', label: 'Card màn hình' },
    { key: 'màn hình vi tính', label: 'Màn hình' },
    { key: 'màn hình máy tính', label: 'Màn hình' },
    { key: 'màn hình', label: 'Màn hình' },
    { key: 'vga', label: 'Card màn hình' },
    { key: 'laptop', label: 'Laptop' },
    { key: 'máy tính để bàn', label: 'PC' },
    { key: 'pc gaming', label: 'PC Gaming' },
    { key: 'pc', label: 'PC' },
    { key: 'bàn phím', label: 'Bàn phím' },
    { key: 'chuột', label: 'Chuột' },
    { key: 'tai nghe', label: 'Tai nghe' },
    { key: 'bo mạch chủ', label: 'Bo mạch chủ' },
    { key: 'mainboard', label: 'Bo mạch chủ' },
    { key: 'bộ vi xử lý', label: 'CPU' },
    { key: 'cpu', label: 'CPU' },
    { key: 'nguồn máy tính', label: 'Nguồn' },
    { key: 'nguồn', label: 'Nguồn' },
    { key: 'vỏ case', label: 'Vỏ Case' },
    { key: 'case', label: 'Vỏ Case' },
    { key: 'ổ cứng', label: 'Ổ cứng' },
    { key: 'ram', label: 'RAM' }
  ];

  let matchedPrefix = prefixes.find(p => lowerTitle.startsWith(p.key));

  if (matchedPrefix) {
    let remainder = title.slice(matchedPrefix.key.length).trim().replace(/^[:\-–]\s*/, '').trim();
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
    const bDisplay = brandInTitle || brand || '';
    line1 = bDisplay ? `${matchedPrefix.label} ${bDisplay}` : matchedPrefix.label;
    bannerText = remainder;
  } else {
    if (brandUpper && lowerTitle.includes(brandUpper.toLowerCase())) {
      const idx = lowerTitle.indexOf(brandUpper.toLowerCase());
      const bDisplay = title.slice(idx, idx + brand.length);
      line1 = isVga ? `Card màn hình ${bDisplay}` : (lowerTitle.includes('inch') ? `Màn hình ${bDisplay}` : bDisplay);
      const after = title.slice(idx + brand.length).trim().replace(/^[:\-–]\s*/, '');
      const before = title.slice(0, idx).trim();
      bannerText = after || before;
    } else if (brand) {
      line1 = isVga ? `Card màn hình ${brand}` : (lowerTitle.includes('inch') ? `Màn hình ${brand}` : brand);
      bannerText = title;
    } else {
      const words = title.split(' ');
      if (words.length > 2) {
        line1 = words.slice(0, 2).join(' ');
        bannerText = words.slice(2).join(' ');
      } else {
        line1 = title;
        bannerText = title;
      }
    }
  }

  bannerText = (bannerText || '').replace(/^[:\-–]\s*/, '').trim();
  if (bannerText.includes(' - ')) {
    bannerText = bannerText.split(' - ')[0].trim();
  }
  bannerText = bannerText.replace(/\s+(HDMI\s*\+?\s*VGA|Black|White|Trắng|Đen).*$/i, '').trim();
  bannerText = bannerText.replace(/\s+(FHD|IPS|VA)\s+\d+Hz\s+\d+ms.*$/i, '').trim();

  // NẾU bannerText rỗng hoặc trùng line1: Fallback sang mã trong ngoặc subCode hoặc model
  if (!bannerText || bannerText.toLowerCase() === line1.toLowerCase()) {
    if (subCode) {
      bannerText = subCode.replace(/^[([{]\s*|[)\]}]\s*$/g, '').trim();
      subCode = ''; // Đã đưa vào banner thì không lặp lại ở dòng dưới
    } else {
      bannerText = title;
    }
  }

  // Nếu subCode trùng với bannerText thì ẩn subCode để không bị lặp chữ
  if (subCode && subCode.replace(/^[([{]\s*|[)\]}]\s*$/g, '').trim().toUpperCase() === bannerText.toUpperCase()) {
    subCode = '';
  }

  return { line1, bannerText, subCode };
}

console.log('Test 1:', parsePosterTitle('Màn hình DELL (E2222H)', 'DELL', false));
console.log('Test 2:', parsePosterTitle('Màn hình vi tính DELL E2222H 21.5" FHD (E2222H)', 'DELL', false));
console.log('Test 3:', parsePosterTitle('Màn hình Dell SE2225HM 21.5 inch FHD - VA - 100Hz', 'Dell', false));
console.log('Test 4:', parsePosterTitle('Card màn hình Gigabyte Radeon™ RX 6500 XT EAGLE 4G (GV-R65XTEAGLE-4GD)', 'Gigabyte', true));
console.log('Test 5:', parsePosterTitle('Màn hình DELL', 'DELL', false));
