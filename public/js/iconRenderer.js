/**
 * ICON RENDERER MODULE
 * - Bảng quy tắc ánh xạ từ khóa -> iconType theo thứ tự ưu tiên ngữ nghĩa
 * - Bộ vẽ vector icon chuẩn Quốc Việt gọn nhẹ qua các helper dùng chung
 */

const ICON_KEYWORD_RULES = [
  { type: 'ports', test: t => t.includes('kết nối') || t.includes('hdmi') || (t.includes('vga') && (t.includes('cổng') || t.includes('kết nối'))) || t.includes('cổng') || t.includes('port') || t.includes('type-c') || t.includes('dp') || t.includes('displayport') || t.includes('thunderbolt') || t.includes('dvi') },
  { type: 'vesa', test: t => t.includes('vesa') || t.includes('ngàm') || t.includes('khung treo') || t.includes('chuẩn ngàm') || t.includes('treo tường') || t.includes('chân đế') || t.includes('pivot') || t.includes('nâng hạ') },
  { type: 'hz', test: t => t.includes('tần số') || t.includes('quét') || t.includes('làm tươi') || t.includes('hz') || t.includes('fps') || t.includes('g-sync') || t.includes('freesync') || t.includes('refresh') },
  { type: 'ms', test: t => t.includes('phản hồi') || t.includes('đáp ứng') || t.includes('gtg') || t.includes('mprt') || /\b\d+(\.\d+)?\s*ms\b/i.test(t) || t.includes('ms (gtg)') || t.includes('response') },
  { type: 'oled', test: t => t.includes('oled') || t.includes('amoled') || t.includes('mini led') },
  { type: 'ips', test: t => t.includes('ips') || t.includes('ah-ips') || t.includes('fast ips') },
  { type: 'va', test: t => t.includes('tấm nền') || t.includes('panel') || /\bva\b/i.test(t) || t.includes('cong') || t.includes('curved') },
  { type: 'resolution', test: t => t.includes('phân giải') || t.includes('full hd') || t.includes('fhd') || t.includes('4k') || t.includes('2k') || t.includes('qhd') || t.includes('uhd') || t.includes('1080p') || t.includes('1440p') || t.includes('2160p') || t.includes('pixel') || t.includes('retina') },
  { type: 'monitor', test: t => t.includes('kích thước') || t.includes('kích cỡ') || t.includes('màn hình') || t.includes('inch') || t.includes('display') || t.includes('size') },
  { type: 'brightness', test: t => t.includes('độ sáng') || t.includes('nits') || t.includes('nit') || t.includes('bright') || t.includes('cd/m') || t.includes('hdr') },
  { type: 'contrast', test: t => t.includes('tương phản') || t.includes('contrast') },
  { type: 'color', test: t => t.includes('màu') || t.includes('color') || t.includes('srgb') || t.includes('ntsc') || t.includes('dci') || t.includes('adobe rgb') || t.includes('triệu màu') || t.includes('tỷ màu') || t.includes('10-bit') || t.includes('8-bit') },
  { type: 'gpu', test: t => t.includes('nhân đồ họa') || t.includes('gpu') || t.includes('vga') || t.includes('card') || t.includes('geforce') || t.includes('radeon') || t.includes('rtx') || t.includes('gtx') },
  { type: 'stream', test: t => t.includes('stream') || t.includes('core') || t.includes('cuda') || t.includes('nhân') },
  { type: 'clock', test: t => t.includes('xung') || t.includes('mhz') || t.includes('ghz') || t.includes('clock') || t.includes('boost') || t.includes('tốc độ') },
  { type: 'vram', test: t => t.includes('vram') || t.includes('gddr') },
  { type: 'pcie', test: t => t.includes('pcie') || t.includes('bus') || t.includes('giao tiếp') },
  { type: 'cpu', test: t => t.includes('cpu') || t.includes('vi xử lý') || t.includes('chip') || t.includes('intel') || t.includes('ryzen') || t.includes('core i') },
  { type: 'ram', test: t => t.includes('ram') || t.includes('bộ nhớ trong') || t.includes('ddr4') || t.includes('ddr5') },
  { type: 'storage', test: t => t.includes('ssd') || t.includes('hdd') || t.includes('ổ cứng') || t.includes('nvme') || t.includes('m.2') || t.includes('dung lượng') || t.includes('lưu trữ') || t.includes('storage') || t.includes('rom') },
  { type: 'cooling', test: t => t.includes('tản') || t.includes('quạt') || t.includes('fan') || t.includes('cooling') || t.includes('windforce') || t.includes('khí') || t.includes('nước') || t.includes('heatsink') || t.includes('liquid') || t.includes('aio') },
  { type: 'feature', test: t => t.includes('main') || t.includes('bo mạch') || t.includes('motherboard') || t.includes('case') || t.includes('vỏ') || t.includes('thùng') },
  { type: 'power', test: t => t.includes('nguồn') || t.includes('công suất') || t.includes('psu') || t.includes('watt') || /\b\d+w\b/i.test(t) || t.includes('pin') || t.includes('battery') || t.includes('power') },
  { type: 'warranty', test: t => t.includes('bảo hành') || t.includes('chính hãng') || t.includes('cam kết') || t.includes('an tâm') || t.includes('tháng') || t.includes('năm') || t.includes('warranty') || t.includes('security') },
  { type: 'audio', test: t => t.includes('âm thanh') || t.includes('loa') || t.includes('speaker') || t.includes('audio') || t.includes('sound') || t.includes('mic') || t.includes('tai nghe') },
  { type: 'network', test: t => t.includes('mạng') || t.includes('wifi') || t.includes('wi-fi') || t.includes('bluetooth') || t.includes('lan') || t.includes('ethernet') || t.includes('không dây') },
  { type: 'weight', test: t => t.includes('trọng lượng') || t.includes('cân nặng') || t.includes('kg') || t.includes('gram') || t.includes('weight') },
  { type: 'feature', test: t => t.includes('thiết kế') || t.includes('viền mỏng') || t.includes('kim loại') || t.includes('led') || t.includes('rgb') || t.includes('tính năng') || t.includes('chống lóa') || t.includes('flicker') || t.includes('eye care') }
];

// Bảng icon trung tính (không chứa chữ cố định FHD/ms/Hz/VA/IPS) cho dòng nhập tự do
const NEUTRAL_TECH_PALETTE = [
  'feature', 'warranty', 'clock', 'cooling', 'ports', 'brightness',
  'contrast', 'power', 'color', 'monitor', 'weight', 'network'
];

/** Nhận diện loại icon phù hợp với nội dung thông số kỹ thuật. */
function detectIconType(text, itemIndex = 0) {
  const t = (text || '').toLowerCase();
  for (const rule of ICON_KEYWORD_RULES) {
    if (rule.test(t)) return rule.type;
  }
  const idx = Math.abs(Number(itemIndex) || 0) % NEUTRAL_TECH_PALETTE.length;
  return NEUTRAL_TECH_PALETTE[idx];
}

const BOXED_TEXT_ICONS = {
  resolution: { text: 'FHD', font: '900 12px "Plus Jakarta Sans", Arial, sans-serif' },
  fhd: { text: 'FHD', font: '900 12px "Plus Jakarta Sans", Arial, sans-serif' },
  hd: { text: 'FHD', font: '900 12px "Plus Jakarta Sans", Arial, sans-serif' },
  va: { text: 'VA', font: '900 13.5px "Plus Jakarta Sans", Arial, sans-serif' },
  ips: { text: 'IPS', font: '900 12.5px "Plus Jakarta Sans", Arial, sans-serif' },
  oled: { text: 'OLED', font: '900 11.5px "Plus Jakarta Sans", Arial, sans-serif' },
  hz: { text: 'Hz', font: 'italic 900 13px "Plus Jakarta Sans", Arial, sans-serif' },
  ms: { text: 'ms', font: 'italic 900 12.5px "Plus Jakarta Sans", Arial, sans-serif' }
};

function drawBoxedTextIcon(ctx, cx, cy, s, cfg) {
  const sw = s * 1.05;
  const sh = s * 0.72;
  ctx.lineWidth = 1.8;
  drawRoundRect(ctx, cx - sw / 2, cy - sh / 2, sw, sh, 4);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = cfg.font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.text, cx, cy + 0.5);
}

function drawChipIcon(ctx, cx, cy, s, label) {
  const cw = s * 0.65;
  ctx.lineWidth = 1.9;
  ctx.strokeRect(cx - cw / 2, cy - cw / 2, cw, cw);
  ctx.font = '900 9px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy);

  ctx.lineWidth = 1.4;
  [-cw * 0.25, cw * 0.25].forEach(p => {
    ctx.beginPath();
    ctx.moveTo(cx + p, cy - cw / 2); ctx.lineTo(cx + p, cy - cw / 2 - 3);
    ctx.moveTo(cx + p, cy + cw / 2); ctx.lineTo(cx + p, cy + cw / 2 + 3);
    ctx.moveTo(cx - cw / 2, cy + p); ctx.lineTo(cx - cw / 2 - 3, cy + p);
    ctx.moveTo(cx + cw / 2, cy + p); ctx.lineTo(cx + cw / 2 + 3, cy + p);
    ctx.stroke();
  });
}

function drawLightningBolt(ctx, cx, cy, s, halfWidth = 0.32) {
  ctx.beginPath();
  ctx.moveTo(cx + 1, cy - s * 0.48);
  ctx.lineTo(cx - s * halfWidth, cy + 1);
  ctx.lineTo(cx, cy + 1);
  ctx.lineTo(cx - 1, cy + s * 0.48);
  ctx.lineTo(cx + s * halfWidth, cy - 1);
  ctx.lineTo(cx, cy - 1);
  ctx.closePath();
  ctx.fill();
}

function drawMonitorOutline(ctx, cx, cy, s, lineWidth = 2.0, shRatio = 0.70) {
  const sw = s * 1.05;
  const sh = s * shRatio;
  ctx.lineWidth = lineWidth;
  drawRoundRect(ctx, cx - sw / 2, cy - sh / 2 - 2, sw, sh, 3);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy + sh / 2 - 2);
  ctx.lineTo(cx, cy + sh / 2 + 5);
  ctx.moveTo(cx - sw * 0.35, cy + sh / 2 + 5);
  ctx.lineTo(cx + sw * 0.35, cy + sh / 2 + 5);
  ctx.stroke();
}

/** Vẽ vector biểu tượng công nghệ màu trắng bên trong ô icon. */
function drawTechVectorIcon(ctx, type, cx, cy, boxSize) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const s = boxSize * 0.52;

  if (BOXED_TEXT_ICONS[type]) {
    drawBoxedTextIcon(ctx, cx, cy, s, BOXED_TEXT_ICONS[type]);
    ctx.restore();
    return;
  }

  switch (type) {
    case 'monitor':
    case 'screen':
      drawMonitorOutline(ctx, cx, cy, s, 2.0, 0.70);
      break;

    case 'brightness': {
      const r = s * 0.22;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      const rayIn = r + 2.5;
      const rayOut = r + 6.5;
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * rayIn, cy + Math.sin(ang) * rayIn);
        ctx.lineTo(cx + Math.cos(ang) * rayOut, cy + Math.sin(ang) * rayOut);
        ctx.stroke();
      }
      break;
    }

    case 'contrast': {
      const r = s * 0.38;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.5, Math.PI * 1.5);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'color': {
      const r = s * 0.38;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      [-3.5, 3.5].forEach(dx => {
        ctx.beginPath();
        ctx.arc(cx + dx, cy - 2.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.beginPath();
      ctx.arc(cx, cy + 3.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'ports': {
      const pw = s * 0.88;
      const ph = s * 0.54;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(cx - pw * 0.5, cy - ph * 0.5);
      ctx.lineTo(cx + pw * 0.5, cy - ph * 0.5);
      ctx.lineTo(cx + pw * 0.38, cy + ph * 0.5);
      ctx.lineTo(cx - pw * 0.38, cy + ph * 0.5);
      ctx.closePath();
      ctx.stroke();

      ctx.lineWidth = 1.4;
      [-3.5, 0, 3.5].forEach(dx => {
        ctx.beginPath();
        ctx.moveTo(cx + dx, cy - ph * 0.25);
        ctx.lineTo(cx + dx, cy + ph * 0.25);
        ctx.stroke();
      });
      break;
    }

    case 'vesa': {
      const vw = s * 0.80;
      const vh = s * 0.80;
      const len = 4.5;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(cx - vw / 2, cy - vh / 2 + len); ctx.lineTo(cx - vw / 2, cy - vh / 2); ctx.lineTo(cx - vw / 2 + len, cy - vh / 2);
      ctx.moveTo(cx + vw / 2 - len, cy - vh / 2); ctx.lineTo(cx + vw / 2, cy - vh / 2); ctx.lineTo(cx + vw / 2, cy - vh / 2 + len);
      ctx.moveTo(cx - vw / 2, cy + vh / 2 - len); ctx.lineTo(cx - vw / 2, cy + vh / 2); ctx.lineTo(cx - vw / 2 + len, cy + vh / 2);
      ctx.moveTo(cx + vw / 2 - len, cy + vh / 2); ctx.lineTo(cx + vw / 2, cy + vh / 2); ctx.lineTo(cx + vw / 2, cy + vh / 2 - len);
      ctx.moveTo(cx - 3.5, cy); ctx.lineTo(cx + 3.5, cy);
      ctx.moveTo(cx, cy - 3.5); ctx.lineTo(cx, cy + 3.5);
      ctx.stroke();
      break;
    }

    case 'gpu':
      drawChipIcon(ctx, cx, cy, s, 'GPU');
      break;

    case 'cpu':
      drawChipIcon(ctx, cx, cy, s, 'CPU');
      break;

    case 'ram': {
      const mw = s * 0.95;
      const mh = s * 0.50;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(cx - mw / 2, cy - mh / 2, mw, mh);
      [-mw * 0.28, 0, mw * 0.28].forEach(dx => {
        ctx.fillRect(cx + dx - 2.5, cy - mh * 0.3, 5, mh * 0.4);
      });
      ctx.beginPath();
      ctx.moveTo(cx - 2, cy + mh / 2);
      ctx.lineTo(cx - 2, cy + mh / 2 - 3);
      ctx.lineTo(cx + 2, cy + mh / 2 - 3);
      ctx.lineTo(cx + 2, cy + mh / 2);
      ctx.stroke();
      break;
    }

    case 'storage':
    case 'ssd':
    case 'hdd': {
      const sw = s * 0.72;
      const sh = s * 0.92;
      ctx.lineWidth = 1.8;
      drawRoundRect(ctx, cx - sw / 2, cy - sh / 2, sw, sh, 3);
      ctx.stroke();
      ctx.font = '900 8.5px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SSD', cx, cy - 2);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - sw * 0.3, cy + sh * 0.3);
      ctx.lineTo(cx + sw * 0.3, cy + sh * 0.3);
      ctx.stroke();
      break;
    }

    case 'cooling':
    case 'fan': {
      const r = s * 0.16;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      const bl = s * 0.38;
      ctx.lineWidth = 2.0;
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * (r + 1), cy + Math.sin(ang) * (r + 1));
        ctx.quadraticCurveTo(
          cx + Math.cos(ang + 0.4) * bl * 0.8,
          cy + Math.sin(ang + 0.4) * bl * 0.8,
          cx + Math.cos(ang + 0.6) * bl,
          cy + Math.sin(ang + 0.6) * bl
        );
        ctx.stroke();
      }
      break;
    }

    case 'power':
    case 'psu':
      drawLightningBolt(ctx, cx, cy, s, 0.32);
      break;

    case 'pcie':
      drawLightningBolt(ctx, cx, cy, s, 0.35);
      break;

    case 'warranty':
    case 'shield': {
      const sw = s * 0.80;
      const sh = s * 0.90;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(cx - sw / 2, cy - sh / 2);
      ctx.lineTo(cx + sw / 2, cy - sh / 2);
      ctx.quadraticCurveTo(cx + sw / 2, cy + sh * 0.15, cx, cy + sh / 2);
      ctx.quadraticCurveTo(cx - sw / 2, cy + sh * 0.15, cx - sw / 2, cy - sh / 2);
      ctx.closePath();
      ctx.stroke();

      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx - sw * 0.22, cy);
      ctx.lineTo(cx - sw * 0.05, cy + sh * 0.15);
      ctx.lineTo(cx + sw * 0.24, cy - sh * 0.15);
      ctx.stroke();
      break;
    }

    case 'audio':
    case 'sound':
    case 'speaker': {
      const lw = s * 0.40;
      const lh = s * 0.50;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - lw, cy - lh * 0.25);
      ctx.lineTo(cx - lw * 0.4, cy - lh * 0.25);
      ctx.lineTo(cx, cy - lh * 0.5);
      ctx.lineTo(cx, cy + lh * 0.5);
      ctx.lineTo(cx - lw * 0.4, cy + lh * 0.25);
      ctx.lineTo(cx - lw, cy + lh * 0.25);
      ctx.closePath();
      ctx.fill();

      [0.24, 0.40].forEach(rad => {
        ctx.beginPath();
        ctx.arc(cx, cy, s * rad, -Math.PI * 0.35, Math.PI * 0.35);
        ctx.stroke();
      });
      break;
    }

    case 'network':
    case 'wifi':
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.32, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.9;
      [0.32, 0.55].forEach(rad => {
        ctx.beginPath();
        ctx.arc(cx, cy + s * 0.32, s * rad, -Math.PI * 0.75, -Math.PI * 0.25);
        ctx.stroke();
      });
      break;

    case 'weight': {
      const tw = s * 0.40;
      const bw = s * 0.70;
      const th = s * 0.60;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(cx, cy - th * 0.45, s * 0.16, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - tw / 2, cy - th * 0.25);
      ctx.lineTo(cx + tw / 2, cy - th * 0.25);
      ctx.lineTo(cx + bw / 2, cy + th * 0.45);
      ctx.lineTo(cx - bw / 2, cy + th * 0.45);
      ctx.closePath();
      ctx.stroke();
      break;
    }

    case 'feature':
    case 'star': {
      const rOut = s * 0.48;
      const rIn = s * 0.16;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = (i % 2 === 0) ? rOut : rIn;
        const x = cx + Math.cos(ang) * rad;
        const y = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'stream': {
      const sz = s * 0.32;
      const off = s * 0.22;
      ctx.lineWidth = 1.6;
      [-off, off].forEach(dx => {
        [-off, off].forEach(dy => {
          ctx.strokeRect(cx + dx - sz / 2, cy + dy - sz / 2, sz, sz);
        });
      });
      break;
    }

    case 'clock': {
      const r = s * 0.38;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(cx, cy + 2, r, Math.PI * 0.8, Math.PI * 2.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 2);
      ctx.lineTo(cx + r * 0.65, cy - r * 0.4);
      ctx.stroke();
      break;
    }

    case 'vram': {
      const mw = s * 0.95;
      const mh = s * 0.54;
      ctx.lineWidth = 1.9;
      ctx.strokeRect(cx - mw / 2, cy - mh / 2, mw, mh);
      [-mw * 0.28, 0, mw * 0.28].forEach(dx => {
        ctx.fillRect(cx + dx - 2, cy - mh * 0.25, 4, mh * 0.5);
      });
      break;
    }

    default:
      drawMonitorOutline(ctx, cx, cy, s, 1.9, 0.68);
      break;
  }

  ctx.restore();
}
