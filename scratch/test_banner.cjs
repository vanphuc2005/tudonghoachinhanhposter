function cleanBanner(rawTitle, brand = 'VSP') {
  let title = rawTitle.trim();
  // Strip prefix "Màn hình VSP"
  let remainder = title.replace(/^Màn hình\s*VSP\s*/i, '').trim();

  // If contains | or /
  if (remainder.includes('|') || remainder.includes('/')) {
    const parts = remainder.split(/[|/]/);
    const code = parts[0].trim();
    const rest = parts.slice(1).join(' ');
    const sizeM = rest.match(/(\d+(\.\d+)?\s*(inch|"))/i);
    if (sizeM && !code.toLowerCase().includes('inch')) {
      remainder = `${code} ${sizeM[0]}`.trim();
    } else {
      remainder = code;
    }
  }

  if (remainder.includes(',')) {
    remainder = remainder.split(',')[0].trim();
  }

  return remainder;
}

const res = cleanBanner('Màn hình VSP IP2510W1 | 24.5 Inch, Full HD, IPS, 100Hz, 5ms, phẳng');
console.log('Cleaned banner:', res);
