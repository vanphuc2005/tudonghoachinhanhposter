function drawRoundRect(ctx, x, y, w, h, r) {}

function drawTechVectorIcon(ctx, type, cx, cy, boxSize) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const s = boxSize * 0.52;

  switch (type) {
    case 'monitor':
    case 'screen': {
      const sw = s * 1.05;
      const sh = s * 0.70;
      ctx.lineWidth = 2.0;
      drawRoundRect(ctx, cx - sw / 2, cy - sh / 2 - 2, sw, sh, 3);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy + sh / 2 - 2);
      ctx.lineTo(cx, cy + sh / 2 + 5);
      ctx.moveTo(cx - sw * 0.35, cy + sh / 2 + 5);
      ctx.lineTo(cx + sw * 0.35, cy + sh / 2 + 5);
      ctx.stroke();
      break;
    }

    case 'resolution':
    case 'fhd':
    case 'hd': {
      const sw = s * 1.05;
      const sh = s * 0.72;
      ctx.lineWidth = 1.8;
      drawRoundRect(ctx, cx - sw / 2, cy - sh / 2, sw, sh, 4);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 12px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FHD', cx, cy + 0.5);
      break;
    }

    case 'va': {
      const sw = s * 1.05;
      const sh = s * 0.72;
      ctx.lineWidth = 1.8;
      drawRoundRect(ctx, cx - sw / 2, cy - sh / 2, sw, sh, 4);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 13.5px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VA', cx, cy + 0.5);
      break;
    }

    case 'ips': {
      const sw = s * 1.05;
      const sh = s * 0.72;
      ctx.lineWidth = 1.8;
      drawRoundRect(ctx, cx - sw / 2, cy - sh / 2, sw, sh, 4);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 12.5px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('IPS', cx, cy + 0.5);
      break;
    }

    case 'oled': {
      const sw = s * 1.05;
      const sh = s * 0.72;
      ctx.lineWidth = 1.8;
      drawRoundRect(ctx, cx - sw / 2, cy - sh / 2, sw, sh, 4);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 11.5px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('OLED', cx, cy + 0.5);
      break;
    }

    case 'hz': {
      const sw = s * 1.05;
      const sh = s * 0.72;
      ctx.lineWidth = 1.8;
      drawRoundRect(ctx, cx - sw / 2, cy - sh / 2, sw, sh, 4);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'italic 900 13px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Hz', cx, cy + 0.5);
      break;
    }

    case 'ms': {
      const sw = s * 1.05;
      const sh = s * 0.72;
      ctx.lineWidth = 1.8;
      drawRoundRect(ctx, cx - sw / 2, cy - sh / 2, sw, sh, 4);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'italic 900 12.5px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ms', cx, cy + 0.5);
      break;
    }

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
      ctx.moveTo(cx - vw / 2, cy - vh / 2 + len);
      ctx.lineTo(cx - vw / 2, cy - vh / 2);
      ctx.lineTo(cx - vw / 2 + len, cy - vh / 2);

      ctx.moveTo(cx + vw / 2 - len, cy - vh / 2);
      ctx.lineTo(cx + vw / 2, cy - vh / 2);
      ctx.lineTo(cx + vw / 2, cy - vh / 2 + len);

      ctx.moveTo(cx - vw / 2, cy + vh / 2 - len);
      ctx.lineTo(cx - vw / 2, cy + vh / 2);
      ctx.lineTo(cx - vw / 2 + len, cy + vh / 2);

      ctx.moveTo(cx + vw / 2 - len, cy + vh / 2);
      ctx.lineTo(cx + vw / 2, cy + vh / 2);
      ctx.lineTo(cx + vw / 2, cy + vh / 2 - len);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 3.5, cy); ctx.lineTo(cx + 3.5, cy);
      ctx.moveTo(cx, cy - 3.5); ctx.lineTo(cx, cy + 3.5);
      ctx.stroke();
      break;
    }

    case 'gpu': {
      const cw = s * 0.65;
      ctx.lineWidth = 1.9;
      ctx.strokeRect(cx - cw / 2, cy - cw / 2, cw, cw);

      ctx.font = '900 9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GPU', cx, cy);

      ctx.lineWidth = 1.4;
      [-cw * 0.25, cw * 0.25].forEach(p => {
        ctx.beginPath();
        ctx.moveTo(cx + p, cy - cw / 2); ctx.lineTo(cx + p, cy - cw / 2 - 3);
        ctx.moveTo(cx + p, cy + cw / 2); ctx.lineTo(cx + p, cy + cw / 2 + 3);
        ctx.moveTo(cx - cw / 2, cy + p); ctx.lineTo(cx - cw / 2 - 3, cy + p);
        ctx.moveTo(cx + cw / 2, cy + p); ctx.lineTo(cx + cw / 2 + 3, cy + p);
        ctx.stroke();
      });
      break;
    }

    case 'cpu': {
      const cw = s * 0.65;
      ctx.lineWidth = 1.9;
      ctx.strokeRect(cx - cw / 2, cy - cw / 2, cw, cw);

      ctx.font = '900 9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('CPU', cx, cy);

      ctx.lineWidth = 1.4;
      [-cw * 0.25, cw * 0.25].forEach(p => {
        ctx.beginPath();
        ctx.moveTo(cx + p, cy - cw / 2); ctx.lineTo(cx + p, cy - cw / 2 - 3);
        ctx.moveTo(cx + p, cy + cw / 2); ctx.lineTo(cx + p, cy + cw / 2 + 3);
        ctx.moveTo(cx - cw / 2, cy + p); ctx.lineTo(cx - cw / 2 - 3, cy + p);
        ctx.moveTo(cx + cw / 2, cy + p); ctx.lineTo(cx + cw / 2 + 3, cy + p);
        ctx.stroke();
      });
      break;
    }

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
        const cpAng = ang + 0.4;
        const endAng = ang + 0.6;
        ctx.quadraticCurveTo(
          cx + Math.cos(cpAng) * bl * 0.8,
          cy + Math.sin(cpAng) * bl * 0.8,
          cx + Math.cos(endAng) * bl,
          cy + Math.sin(endAng) * bl
        );
        ctx.stroke();
      }
      break;
    }

    case 'power':
    case 'psu': {
      ctx.beginPath();
      ctx.moveTo(cx + 1, cy - s * 0.48);
      ctx.lineTo(cx - s * 0.32, cy + 1);
      ctx.lineTo(cx, cy + 1);
      ctx.lineTo(cx - 1, cy + s * 0.48);
      ctx.lineTo(cx + s * 0.32, cy - 1);
      ctx.lineTo(cx, cy - 1);
      ctx.closePath();
      ctx.fill();
      break;
    }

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

      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.24, -Math.PI * 0.35, Math.PI * 0.35);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.40, -Math.PI * 0.35, Math.PI * 0.35);
      ctx.stroke();
      break;
    }

    case 'network':
    case 'wifi': {
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.32, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.32, s * 0.32, -Math.PI * 0.75, -Math.PI * 0.25);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.32, s * 0.55, -Math.PI * 0.75, -Math.PI * 0.25);
      ctx.stroke();
      break;
    }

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

    case 'pcie': {
      ctx.beginPath();
      ctx.moveTo(cx + 1, cy - s * 0.48);
      ctx.lineTo(cx - s * 0.35, cy + 1);
      ctx.lineTo(cx, cy + 1);
      ctx.lineTo(cx - 1, cy + s * 0.48);
      ctx.lineTo(cx + s * 0.35, cy - 1);
      ctx.lineTo(cx, cy - 1);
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

    default: {
      const sw = s * 1.05;
      const sh = s * 0.68;
      ctx.lineWidth = 1.9;
      drawRoundRect(ctx, cx - sw / 2, cy - sh / 2 - 2, sw, sh, 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + sh / 2 - 2);
      ctx.lineTo(cx, cy + sh / 2 + 5);
      ctx.moveTo(cx - sw * 0.35, cy + sh / 2 + 5);
      ctx.lineTo(cx + sw * 0.35, cy + sh / 2 + 5);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

// Mock context to test all 26 icons
const mockCtx = {
  save: () => {},
  restore: () => {},
  beginPath: () => {},
  moveTo: () => {},
  lineTo: () => {},
  arc: () => {},
  quadraticCurveTo: () => {},
  stroke: () => {},
  fill: () => {},
  closePath: () => {},
  strokeRect: () => {},
  fillRect: () => {},
  fillText: () => {}
};

const allTypes = [
  'monitor', 'screen', 'resolution', 'fhd', 'hd', 'va', 'ips', 'oled',
  'hz', 'ms', 'brightness', 'contrast', 'color', 'ports', 'vesa',
  'gpu', 'cpu', 'ram', 'storage', 'ssd', 'hdd', 'clock', 'cooling', 'fan',
  'power', 'psu', 'warranty', 'shield', 'audio', 'sound', 'speaker',
  'network', 'wifi', 'weight', 'feature', 'star', 'vram', 'pcie', 'stream', 'unknown'
];

allTypes.forEach(t => {
  drawTechVectorIcon(mockCtx, t, 50, 50, 40);
  console.log(`Rendered icon: [${t}] - OK`);
});

console.log('\nAll 40 icon types rendered with 0 errors!');
