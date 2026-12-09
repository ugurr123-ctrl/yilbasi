/**
 * Crisp, zero-dependency Canvas 2D vector flag renderer for all 45 countries.
 * Avoids OS emoji font limitations (e.g. Windows rendering 🇹🇷 as "TR" text)
 * and prevents CORS canvas tainting during live 9:16 video recording.
 */

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  points: number,
  outerR: number,
  innerR: number,
  color: string,
  rotation = -Math.PI / 2
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = rotation + (i * Math.PI) / points;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHorizontalStripes(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, colors: string[]): void {
  const sh = h / colors.length;
  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y + i * sh, w, sh + 0.5);
  });
}

function drawVerticalStripes(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, colors: string[]): void {
  const sw = w / colors.length;
  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(x + i * sw, y, sw + 0.5, h);
  });
}

function drawUnionJack(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.fillStyle = '#012169';
  ctx.fillRect(x, y, w, h);

  // White diagonals
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = h * 0.22;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();

  // Red diagonals
  ctx.strokeStyle = '#C8102E';
  ctx.lineWidth = h * 0.085;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();

  // White cross
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + w * 0.39, y, w * 0.22, h);
  ctx.fillRect(x, y + h * 0.34, w, h * 0.32);

  // Red St George cross
  ctx.fillStyle = '#C8102E';
  ctx.fillRect(x + w * 0.435, y, w * 0.13, h);
  ctx.fillRect(x, y + h * 0.405, w, h * 0.19);

  ctx.restore();
}

function drawNordicCross(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bg: string,
  crossColor: string,
  borderColor?: string
): void {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const cx = x + w * 0.36;
  const cy = y + h * 0.5;
  if (borderColor) {
    ctx.fillStyle = borderColor;
    ctx.fillRect(cx - h * 0.14, y, h * 0.28, h);
    ctx.fillRect(x, cy - h * 0.14, w, h * 0.28);
  }
  ctx.fillStyle = crossColor;
  const bar = borderColor ? h * 0.15 : h * 0.2;
  ctx.fillRect(cx - bar / 2, y, bar, h);
  ctx.fillRect(x, cy - bar / 2, w, bar);
}

function drawCrescent(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  offsetX: number,
  fg: string,
  bg: string
): void {
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx + offsetX, cy, innerR, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCountryFlag(
  ctx: CanvasRenderingContext2D,
  code: string,
  cx: number,
  cy: number,
  w = 276,
  h = 184
): void {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const r = 16;

  ctx.save();
  // Soft cinematic drop shadow so white stripes remain legible over bright backgrounds
  ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.restore();

  // Clip flag contents inside rounded 3:2 frame
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();

  switch (code) {
    case 'TR': {
      ctx.fillStyle = '#E30A17';
      ctx.fillRect(x, y, w, h);
      drawCrescent(ctx, x + w * 0.41, cy, h * 0.25, h * 0.2, h * 0.065, '#FFFFFF', '#E30A17');
      drawStar(ctx, x + w * 0.59, cy, 5, h * 0.125, h * 0.05, '#FFFFFF', Math.PI);
      break;
    }
    case 'BR': {
      ctx.fillStyle = '#009C3B';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#FFDF00';
      ctx.beginPath();
      ctx.moveTo(cx, y + h * 0.12);
      ctx.lineTo(x + w * 0.88, cy);
      ctx.lineTo(cx, y + h * 0.88);
      ctx.lineTo(x + w * 0.12, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#002776';
      ctx.beginPath();
      ctx.arc(cx, cy, h * 0.24, 0, Math.PI * 2);
      ctx.fill();
      // White curved equatorial band clipped inside globe
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, h * 0.24, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = h * 0.045;
      ctx.beginPath();
      ctx.arc(cx - h * 0.08, cy + h * 0.42, h * 0.5, -Math.PI * 0.72, -Math.PI * 0.18);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'JP': {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#BC002D';
      ctx.beginPath();
      ctx.arc(cx, cy, h * 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'FR':
      drawVerticalStripes(ctx, x, y, w, h, ['#0055A4', '#FFFFFF', '#EF4135']);
      break;
    case 'IT':
      drawVerticalStripes(ctx, x, y, w, h, ['#009246', '#FFFFFF', '#CE2B37']);
      break;
    case 'DE':
      drawHorizontalStripes(ctx, x, y, w, h, ['#000000', '#DD0000', '#FFCE00']);
      break;
    case 'US': {
      for (let i = 0; i < 13; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#B22234' : '#FFFFFF';
        ctx.fillRect(x, y + (i * h) / 13, w, h / 13 + 0.5);
      }
      const cw = w * 0.42;
      const ch = (h * 7) / 13;
      ctx.fillStyle = '#3C3B6E';
      ctx.fillRect(x, y, cw, ch);
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 6; col++) {
          drawStar(
            ctx,
            x + (col + 0.65) * (cw / 6.3),
            y + (row + 0.65) * (ch / 5.3),
            5,
            h * 0.025,
            h * 0.011,
            '#FFFFFF'
          );
        }
      }
      break;
    }
    case 'GB':
      drawUnionJack(ctx, x, y, w, h);
      break;
    case 'ES': {
      ctx.fillStyle = '#AA151B';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#F1BF00';
      ctx.fillRect(x, y + h * 0.25, w, h * 0.5);
      // Simplified heraldic emblem
      ctx.fillStyle = '#AA151B';
      ctx.beginPath();
      ctx.roundRect(x + w * 0.24, cy - h * 0.13, w * 0.13, h * 0.25, 6);
      ctx.fill();
      ctx.fillStyle = '#F1BF00';
      ctx.fillRect(x + w * 0.265, cy - h * 0.09, w * 0.08, h * 0.07);
      ctx.fillStyle = '#C8102E';
      ctx.beginPath();
      ctx.arc(x + w * 0.305, cy - h * 0.17, w * 0.045, Math.PI, 0);
      ctx.fill();
      break;
    }
    case 'KR': {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y, w, h);
      const tr = h * 0.22;
      // Red upper half
      ctx.fillStyle = '#CD2E3A';
      ctx.beginPath();
      ctx.arc(cx, cy, tr, Math.PI, 0);
      ctx.fill();
      // Blue lower half
      ctx.fillStyle = '#0047A0';
      ctx.beginPath();
      ctx.arc(cx, cy, tr, 0, Math.PI);
      ctx.fill();
      // Taegeuk S-curve circles
      ctx.fillStyle = '#CD2E3A';
      ctx.beginPath();
      ctx.arc(cx - tr / 2, cy, tr / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0047A0';
      ctx.beginPath();
      ctx.arc(cx + tr / 2, cy, tr / 2, 0, Math.PI * 2);
      ctx.fill();
      // 4 black corner trigrams
      const corners = [
        { dx: -w * 0.26, dy: -h * 0.24, rot: -0.6 },
        { dx: w * 0.26, dy: -h * 0.24, rot: 0.6 },
        { dx: -w * 0.26, dy: h * 0.24, rot: 0.6 },
        { dx: w * 0.26, dy: h * 0.24, rot: -0.6 },
      ];
      corners.forEach((c, ci) => {
        ctx.save();
        ctx.translate(cx + c.dx, cy + c.dy);
        ctx.rotate(c.rot);
        ctx.fillStyle = '#111111';
        for (let b = -1; b <= 1; b++) {
          const bw = w * 0.14;
          const bh = h * 0.032;
          const by = b * h * 0.052 - bh / 2;
          const broken = (ci === 1 && b !== 0) || (ci === 2 && b === 0) || ci === 3;
          if (broken) {
            ctx.fillRect(-bw / 2, by, bw * 0.44, bh);
            ctx.fillRect(bw * 0.06, by, bw * 0.44, bh);
          } else {
            ctx.fillRect(-bw / 2, by, bw, bh);
          }
        }
        ctx.restore();
      });
      break;
    }
    case 'CA': {
      ctx.fillStyle = '#FF0000';
      ctx.fillRect(x, y, w * 0.25, h);
      ctx.fillRect(x + w * 0.75, y, w * 0.25, h);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + w * 0.25, y, w * 0.5, h);
      // Stylized crimson maple leaf
      ctx.save();
      ctx.translate(cx, cy + h * 0.02);
      ctx.fillStyle = '#FF0000';
      ctx.beginPath();
      const s = h * 0.36;
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.2, -s * 0.42);
      ctx.lineTo(s * 0.58, -s * 0.52);
      ctx.lineTo(s * 0.44, -s * 0.12);
      ctx.lineTo(s * 0.82, -s * 0.05);
      ctx.lineTo(s * 0.52, s * 0.28);
      ctx.lineTo(s * 0.62, s * 0.45);
      ctx.lineTo(s * 0.12, s * 0.36);
      ctx.lineTo(s * 0.06, s * 0.78);
      ctx.lineTo(-s * 0.06, s * 0.78);
      ctx.lineTo(-s * 0.12, s * 0.36);
      ctx.lineTo(-s * 0.62, s * 0.45);
      ctx.lineTo(-s * 0.52, s * 0.28);
      ctx.lineTo(-s * 0.82, -s * 0.05);
      ctx.lineTo(-s * 0.44, -s * 0.12);
      ctx.lineTo(-s * 0.58, -s * 0.52);
      ctx.lineTo(-s * 0.2, -s * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'GR': {
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#0D5EAF' : '#FFFFFF';
        ctx.fillRect(x, y + (i * h) / 9, w, h / 9 + 0.5);
      }
      const cs = (h * 5) / 9;
      ctx.fillStyle = '#0D5EAF';
      ctx.fillRect(x, y, cs, cs);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + cs * 0.4, y, cs * 0.2, cs);
      ctx.fillRect(x, y + cs * 0.4, cs, cs * 0.2);
      break;
    }
    case 'AR': {
      drawHorizontalStripes(ctx, x, y, w, h, ['#74ACDF', '#FFFFFF', '#74ACDF']);
      drawStar(ctx, cx, cy, 12, h * 0.13, h * 0.08, '#F6B40E');
      ctx.fillStyle = '#F6B40E';
      ctx.beginPath();
      ctx.arc(cx, cy, h * 0.075, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'CH': {
      ctx.fillStyle = '#DA291C';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - h * 0.1, cy - h * 0.31, h * 0.2, h * 0.62);
      ctx.fillRect(cx - h * 0.31, cy - h * 0.1, h * 0.62, h * 0.2);
      break;
    }
    case 'AZ': {
      drawHorizontalStripes(ctx, x, y, w, h, ['#00B5E2', '#EF3340', '#509E2F']);
      drawCrescent(ctx, cx - w * 0.02, cy, h * 0.125, h * 0.1, h * 0.032, '#FFFFFF', '#EF3340');
      drawStar(ctx, cx + w * 0.075, cy, 8, h * 0.07, h * 0.035, '#FFFFFF');
      break;
    }
    case 'MX': {
      drawVerticalStripes(ctx, x, y, w, h, ['#006847', '#FFFFFF', '#CE1126']);
      ctx.fillStyle = '#8B5A2B';
      ctx.beginPath();
      ctx.arc(cx, cy, h * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#006847';
      ctx.lineWidth = h * 0.035;
      ctx.beginPath();
      ctx.arc(cx, cy + h * 0.02, h * 0.145, 0.2, Math.PI - 0.2);
      ctx.stroke();
      break;
    }
    case 'PT': {
      ctx.fillStyle = '#006600';
      ctx.fillRect(x, y, w * 0.4, h);
      ctx.fillStyle = '#FF0000';
      ctx.fillRect(x + w * 0.4, y, w * 0.6, h);
      const ex = x + w * 0.4;
      ctx.fillStyle = '#FFCC00';
      ctx.beginPath();
      ctx.arc(ex, cy, h * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#C8102E';
      ctx.beginPath();
      ctx.roundRect(ex - h * 0.09, cy - h * 0.11, h * 0.18, h * 0.22, 5);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(ex - h * 0.055, cy - h * 0.07, h * 0.11, h * 0.14);
      break;
    }
    case 'SE':
      drawNordicCross(ctx, x, y, w, h, '#006AA7', '#FECC00');
      break;
    case 'NO':
      drawNordicCross(ctx, x, y, w, h, '#BA0C2F', '#00205B', '#FFFFFF');
      break;
    case 'NL':
      drawHorizontalStripes(ctx, x, y, w, h, ['#AE1C28', '#FFFFFF', '#21468B']);
      break;
    case 'BE':
      drawVerticalStripes(ctx, x, y, w, h, ['#000000', '#FAE042', '#ED2939']);
      break;
    case 'EG': {
      drawHorizontalStripes(ctx, x, y, w, h, ['#CE1126', '#FFFFFF', '#000000']);
      ctx.fillStyle = '#C09300';
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 0.11);
      ctx.lineTo(cx + h * 0.1, cy - h * 0.03);
      ctx.lineTo(cx + h * 0.07, cy + h * 0.11);
      ctx.lineTo(cx - h * 0.07, cy + h * 0.11);
      ctx.lineTo(cx - h * 0.1, cy - h * 0.03);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'IN': {
      drawHorizontalStripes(ctx, x, y, w, h, ['#FF9933', '#FFFFFF', '#138808']);
      const cr = h * 0.125;
      ctx.strokeStyle = '#000080';
      ctx.lineWidth = h * 0.022;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * cr, cy + Math.sin(a) * cr);
        ctx.stroke();
      }
      break;
    }
    case 'AU': {
      ctx.fillStyle = '#00008B';
      ctx.fillRect(x, y, w, h);
      drawUnionJack(ctx, x, y, w * 0.5, h * 0.5);
      drawStar(ctx, x + w * 0.25, y + h * 0.75, 7, h * 0.11, h * 0.05, '#FFFFFF');
      const sc = [
        { sx: 0.75, sy: 0.22, r: 0.055 },
        { sx: 0.65, sy: 0.45, r: 0.055 },
        { sx: 0.86, sy: 0.39, r: 0.055 },
        { sx: 0.75, sy: 0.8, r: 0.06 },
        { sx: 0.81, sy: 0.55, r: 0.036 },
      ];
      sc.forEach((s) => drawStar(ctx, x + w * s.sx, y + h * s.sy, 7, h * s.r, h * s.r * 0.45, '#FFFFFF'));
      break;
    }
    case 'MA': {
      ctx.fillStyle = '#C1272D';
      ctx.fillRect(x, y, w, h);
      ctx.save();
      ctx.strokeStyle = '#006233';
      ctx.lineWidth = h * 0.04;
      ctx.lineJoin = 'miter';
      const pr = h * 0.22;
      ctx.beginPath();
      const order = [0, 2, 4, 1, 3, 0];
      order.forEach((idx, i) => {
        const a = -Math.PI / 2 + (idx * Math.PI * 2) / 5;
        const px = cx + Math.cos(a) * pr;
        const py = cy + Math.sin(a) * pr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'UA':
      drawHorizontalStripes(ctx, x, y, w, h, ['#005BBB', '#FFD500']);
      break;
    case 'PL':
      drawHorizontalStripes(ctx, x, y, w, h, ['#FFFFFF', '#DC143C']);
      break;
    case 'TH':
      drawHorizontalStripes(ctx, x, y, w, h, ['#A51931', '#FFFFFF', '#2D2A4A', '#2D2A4A', '#FFFFFF', '#A51931']);
      break;
    case 'CO': {
      ctx.fillStyle = '#FCD116';
      ctx.fillRect(x, y, w, h * 0.5);
      ctx.fillStyle = '#003893';
      ctx.fillRect(x, y + h * 0.5, w, h * 0.25);
      ctx.fillStyle = '#CE1126';
      ctx.fillRect(x, y + h * 0.75, w, h * 0.25);
      break;
    }
    case 'ZA': {
      ctx.fillStyle = '#E03C31';
      ctx.fillRect(x, y, w, h * 0.5);
      ctx.fillStyle = '#001489';
      ctx.fillRect(x, y + h * 0.5, w, h * 0.5);

      // White Y border
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = h * 0.34;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.44, cy);
      ctx.lineTo(x, y + h);
      ctx.moveTo(x + w * 0.44, cy);
      ctx.lineTo(x + w, cy);
      ctx.stroke();

      // Green Y
      ctx.strokeStyle = '#007749';
      ctx.lineWidth = h * 0.22;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.44, cy);
      ctx.lineTo(x, y + h);
      ctx.moveTo(x + w * 0.44, cy);
      ctx.lineTo(x + w, cy);
      ctx.stroke();

      // Gold hoist triangle border + black hoist triangle
      ctx.fillStyle = '#FFB81C';
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.14);
      ctx.lineTo(x + w * 0.31, cy);
      ctx.lineTo(x, y + h * 0.86);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.22);
      ctx.lineTo(x + w * 0.24, cy);
      ctx.lineTo(x, y + h * 0.78);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'IS':
      drawNordicCross(ctx, x, y, w, h, '#02529C', '#DC1E35', '#FFFFFF');
      break;
    case 'HR': {
      drawHorizontalStripes(ctx, x, y, w, h, ['#FF0000', '#FFFFFF', '#171796']);
      // Red & white checkerboard crest
      const sw = w * 0.18;
      const sh = h * 0.32;
      const sx = cx - sw / 2;
      const sy = cy - sh / 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 4);
      ctx.clip();
      for (let rIdx = 0; rIdx < 4; rIdx++) {
        for (let cIdx = 0; cIdx < 4; cIdx++) {
          ctx.fillStyle = (rIdx + cIdx) % 2 === 0 ? '#FF0000' : '#FFFFFF';
          ctx.fillRect(sx + (cIdx * sw) / 4, sy + (rIdx * sh) / 4, sw / 4 + 0.5, sh / 4 + 0.5);
        }
      }
      ctx.restore();
      break;
    }
    case 'PE':
      drawVerticalStripes(ctx, x, y, w, h, ['#D91023', '#FFFFFF', '#D91023']);
      break;
    case 'CL': {
      drawHorizontalStripes(ctx, x, y, w, h, ['#FFFFFF', '#D52B1E']);
      const cs = h * 0.5;
      ctx.fillStyle = '#0039A6';
      ctx.fillRect(x, y, cs, cs);
      drawStar(ctx, x + cs / 2, y + cs / 2, 5, cs * 0.28, cs * 0.11, '#FFFFFF');
      break;
    }
    case 'NZ': {
      ctx.fillStyle = '#00247D';
      ctx.fillRect(x, y, w, h);
      drawUnionJack(ctx, x, y, w * 0.5, h * 0.5);
      const stars = [
        { sx: 0.75, sy: 0.22 },
        { sx: 0.65, sy: 0.45 },
        { sx: 0.85, sy: 0.4 },
        { sx: 0.75, sy: 0.79 },
      ];
      stars.forEach((s) => {
        drawStar(ctx, x + w * s.sx, y + h * s.sy, 5, h * 0.08, h * 0.036, '#FFFFFF');
        drawStar(ctx, x + w * s.sx, y + h * s.sy, 5, h * 0.056, h * 0.024, '#CC142B');
      });
      break;
    }
    case 'VN': {
      ctx.fillStyle = '#DA251D';
      ctx.fillRect(x, y, w, h);
      drawStar(ctx, cx, cy, 5, h * 0.28, h * 0.11, '#FFFF00');
      break;
    }
    case 'PH': {
      drawHorizontalStripes(ctx, x, y, w, h, ['#0038A8', '#CE1126']);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.44, cy);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
      drawStar(ctx, x + w * 0.16, cy, 8, h * 0.13, h * 0.07, '#FCD116');
      drawStar(ctx, x + w * 0.06, y + h * 0.18, 5, h * 0.045, h * 0.02, '#FCD116');
      drawStar(ctx, x + w * 0.06, y + h * 0.82, 5, h * 0.045, h * 0.02, '#FCD116');
      drawStar(ctx, x + w * 0.34, cy, 5, h * 0.045, h * 0.02, '#FCD116');
      break;
    }
    case 'MY': {
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#CC0001' : '#FFFFFF';
        ctx.fillRect(x, y + (i * h) / 14, w, h / 14 + 0.5);
      }
      const cw = w * 0.48;
      const ch = (h * 8) / 14;
      ctx.fillStyle = '#010066';
      ctx.fillRect(x, y, cw, ch);
      drawCrescent(ctx, x + cw * 0.39, y + ch * 0.5, ch * 0.34, ch * 0.28, ch * 0.09, '#FFCC00', '#010066');
      drawStar(ctx, x + cw * 0.68, y + ch * 0.5, 14, ch * 0.25, ch * 0.11, '#FFCC00');
      break;
    }
    case 'SG': {
      drawHorizontalStripes(ctx, x, y, w, h, ['#EF3340', '#FFFFFF']);
      drawCrescent(ctx, x + w * 0.22, y + h * 0.25, h * 0.16, h * 0.145, h * 0.065, '#FFFFFF', '#EF3340');
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        drawStar(
          ctx,
          x + w * 0.33 + Math.cos(a) * h * 0.085,
          y + h * 0.25 + Math.sin(a) * h * 0.085,
          5,
          h * 0.036,
          h * 0.015,
          '#FFFFFF'
        );
      }
      break;
    }
    case 'CZ': {
      drawHorizontalStripes(ctx, x, y, w, h, ['#FFFFFF', '#D7141A']);
      ctx.fillStyle = '#11457E';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.48, cy);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'KE': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(x, y, w, h * 0.3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y + h * 0.3, w, h * 0.05);
      ctx.fillStyle = '#BB0000';
      ctx.fillRect(x, y + h * 0.35, w, h * 0.3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y + h * 0.65, w, h * 0.05);
      ctx.fillStyle = '#006600';
      ctx.fillRect(x, y + h * 0.7, w, h * 0.3);
      // Maasai shield & crossed spears
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = h * 0.025;
      ctx.beginPath();
      ctx.moveTo(cx - h * 0.14, cy + h * 0.26);
      ctx.lineTo(cx + h * 0.14, cy - h * 0.26);
      ctx.moveTo(cx + h * 0.14, cy + h * 0.26);
      ctx.lineTo(cx - h * 0.14, cy - h * 0.26);
      ctx.stroke();
      ctx.fillStyle = '#BB0000';
      ctx.beginPath();
      ctx.ellipse(cx, cy, h * 0.12, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(cx - h * 0.07, cy, h * 0.04, h * 0.15, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + h * 0.07, cy, h * 0.04, h * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - h * 0.014, cy - h * 0.19, h * 0.028, h * 0.38);
      break;
    }
    case 'NG':
      drawVerticalStripes(ctx, x, y, w, h, ['#008751', '#FFFFFF', '#008751']);
      break;
    case 'UY': {
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#0038A8';
        ctx.fillRect(x, y + (i * h) / 9, w, h / 9 + 0.5);
      }
      const cs = (h * 5) / 9;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y, cs, cs);
      drawStar(ctx, x + cs / 2, y + cs / 2, 12, cs * 0.34, cs * 0.2, '#FCD116');
      break;
    }
    case 'GE': {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#FF0000';
      ctx.fillRect(cx - h * 0.1, y, h * 0.2, h);
      ctx.fillRect(x, cy - h * 0.1, w, h * 0.2);
      const qx = [x + w * 0.22, x + w * 0.78];
      const qy = [y + h * 0.22, y + h * 0.78];
      qx.forEach((px) => {
        qy.forEach((py) => {
          ctx.fillRect(px - h * 0.025, py - h * 0.085, h * 0.05, h * 0.17);
          ctx.fillRect(px - h * 0.085, py - h * 0.025, h * 0.17, h * 0.05);
        });
      });
      break;
    }
    case 'LB': {
      ctx.fillStyle = '#EE161F';
      ctx.fillRect(x, y, w, h * 0.25);
      ctx.fillRect(x, y + h * 0.75, w, h * 0.25);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y + h * 0.25, w, h * 0.5);
      // Stylized green cedar tree
      ctx.fillStyle = '#00A651';
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 0.21);
      ctx.lineTo(cx + h * 0.17, cy + h * 0.12);
      ctx.lineTo(cx + h * 0.04, cy + h * 0.12);
      ctx.lineTo(cx + h * 0.04, cy + h * 0.2);
      ctx.lineTo(cx - h * 0.04, cy + h * 0.2);
      ctx.lineTo(cx - h * 0.04, cy + h * 0.12);
      ctx.lineTo(cx - h * 0.17, cy + h * 0.12);
      ctx.closePath();
      ctx.fill();
      break;
    }
    default: {
      ctx.fillStyle = '#151926';
      ctx.fillRect(x, y, w, h);
      break;
    }
  }

  // Subtle fabric sheen & crisp 1px white rim
  const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, r - 1);
  ctx.stroke();

  ctx.restore();
}
