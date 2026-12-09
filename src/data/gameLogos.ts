import { Difficulty, Language } from '../types';
import { LOGO_HINTS_I18N, OLYMPICS_NAME_I18N } from './gameCatalogLocales';

export interface GeometricLogoItem {
  id: string;
  answer: { tr: string; en: string };
  hint: { tr: string; en: string };
  difficulty: Difficulty;
  draw: (ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) => void;
}

export function getLogoAnswer(item: GeometricLogoItem, lang: Language): string {
  if (item.id === 'olympics') return OLYMPICS_NAME_I18N[lang];
  if (lang === 'tr') return item.answer.tr;
  return item.answer.en;
}

export function getLogoHint(item: GeometricLogoItem, lang: Language): string {
  return LOGO_HINTS_I18N[item.id]?.[lang] ?? (lang === 'tr' ? item.hint.tr : item.hint.en);
}

/**
 * Clean, usage-right-free minimalist geometric brand puzzles drawn directly on Canvas 2D.
 * Rendered crisply onto the live camera feed and recorded video with zero external assets.
 */
export const LOGO_PUZZLES: GeometricLogoItem[] = [
  {
    id: 'olympics',
    answer: { tr: 'Olimpiyatlar', en: 'Olympics' },
    hint: { tr: 'Beş kıtanın halkaları', en: 'Five interlocking rings' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      const r = size * 0.16;
      const lw = size * 0.032;
      const rings = [
        { x: -r * 2.2, y: -r * 0.45, color: '#38BDF8' },
        { x: 0, y: -r * 0.45, color: '#FFFFFF' },
        { x: r * 2.2, y: -r * 0.45, color: '#EF4444' },
        { x: -r * 1.1, y: r * 0.55, color: '#FACC15' },
        { x: r * 1.1, y: r * 0.55, color: '#22C55E' },
      ];
      ctx.save();
      ctx.lineWidth = lw;
      for (const ring of rings) {
        ctx.beginPath();
        ctx.strokeStyle = ring.color;
        ctx.arc(cx + ring.x, cy + ring.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },
  },
  {
    id: 'youtube',
    answer: { tr: 'YouTube', en: 'YouTube' },
    hint: { tr: 'Video platformu', en: 'Video platform' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      const w = size * 0.9;
      const h = size * 0.62;
      ctx.save();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.roundRect(cx - w / 2, cy - h / 2, w, h, size * 0.16);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.12, cy - size * 0.16);
      ctx.lineTo(cx + size * 0.18, cy);
      ctx.lineTo(cx - size * 0.12, cy + size * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
  },
  {
    id: 'target',
    answer: { tr: 'Target', en: 'Target' },
    hint: { tr: 'Perakende markası', en: 'Retail chain' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      ctx.save();
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = size * 0.13;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  },
  {
    id: 'mastercard',
    answer: { tr: 'Mastercard', en: 'Mastercard' },
    hint: { tr: 'Ödeme ağı', en: 'Payment network' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      const r = size * 0.3;
      ctx.save();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(cx - r * 0.58, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.88)';
      ctx.beginPath();
      ctx.arc(cx + r * 0.58, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  },
  {
    id: 'spotify',
    answer: { tr: 'Spotify', en: 'Spotify' },
    hint: { tr: 'Müzik akışı', en: 'Music streaming' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      const r = size * 0.42;
      ctx.save();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#09090B';
      ctx.lineCap = 'round';
      const arcs = [
        { dy: -r * 0.24, rad: r * 0.72, lw: size * 0.055 },
        { dy: 0.04 * r, rad: r * 0.58, lw: size * 0.048 },
        { dy: 0.3 * r, rad: r * 0.44, lw: size * 0.042 },
      ];
      for (const a of arcs) {
        ctx.lineWidth = a.lw;
        ctx.beginPath();
        ctx.arc(cx, cy + a.dy + a.rad * 0.7, a.rad, Math.PI * 1.25, Math.PI * 1.75);
        ctx.stroke();
      }
      ctx.restore();
    },
  },
  {
    id: 'audi',
    answer: { tr: 'Audi', en: 'Audi' },
    hint: { tr: 'Alman otomobil', en: 'German automaker' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      const r = size * 0.16;
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = size * 0.032;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(cx + (i - 1.5) * r * 1.38, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },
  },
  {
    id: 'mercedes',
    answer: { tr: 'Mercedes-Benz', en: 'Mercedes-Benz' },
    hint: { tr: 'Üç köşeli yıldız', en: 'Three-pointed star' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      const r = size * 0.42;
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = size * 0.04;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * r * 0.92, cy + Math.sin(angle) * r * 0.92);
        ctx.stroke();
      }
      ctx.restore();
    },
  },
  {
    id: 'adidas',
    answer: { tr: 'Adidas', en: 'Adidas' },
    hint: { tr: 'Üç şeritli spor markası', en: 'Three-stripe sportswear' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      const bars = [
        { x: -size * 0.28, h: size * 0.24 },
        { x: -size * 0.06, h: size * 0.42 },
        { x: size * 0.16, h: size * 0.6 },
      ];
      for (const b of bars) {
        ctx.save();
        ctx.translate(cx + b.x, cy + size * 0.28);
        ctx.transform(1, 0, -0.35, 1, 0, 0);
        ctx.fillRect(0, -b.h, size * 0.14, b.h);
        ctx.restore();
      }
      ctx.restore();
    },
  },
  {
    id: 'nike',
    answer: { tr: 'Nike', en: 'Nike' },
    hint: { tr: 'Spor giyim', en: 'Athletic brand' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.35, cy - size * 0.06);
      ctx.quadraticCurveTo(cx - size * 0.44, cy + size * 0.28, cx - size * 0.12, cy + size * 0.18);
      ctx.lineTo(cx + size * 0.45, cy - size * 0.16);
      ctx.lineTo(cx - size * 0.1, cy + size * 0.04);
      ctx.quadraticCurveTo(cx - size * 0.28, cy + size * 0.08, cx - size * 0.35, cy - size * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
  },
  {
    id: 'mitsubishi',
    answer: { tr: 'Mitsubishi', en: 'Mitsubishi' },
    hint: { tr: 'Üç elmas', en: 'Three diamonds' },
    difficulty: 'medium',
    draw: (ctx, cx, cy, size) => {
      const r = size * 0.22;
      const drawDiamond = (angle: number) => {
        ctx.save();
        ctx.translate(cx, cy + size * 0.08);
        ctx.rotate(angle);
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-r * 0.55, -r);
        ctx.lineTo(0, -r * 2);
        ctx.lineTo(r * 0.55, -r);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawDiamond(0);
      drawDiamond((Math.PI * 2) / 3);
      drawDiamond((Math.PI * 4) / 3);
    },
  },
  {
    id: 'windows',
    answer: { tr: 'Microsoft', en: 'Microsoft' },
    hint: { tr: 'Dört kareli teknoloji devi', en: 'Four-square tech giant' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      const s = size * 0.3;
      const gap = size * 0.05;
      ctx.save();
      ctx.fillStyle = '#F25022';
      ctx.fillRect(cx - s - gap / 2, cy - s - gap / 2, s, s);
      ctx.fillStyle = '#7FBA00';
      ctx.fillRect(cx + gap / 2, cy - s - gap / 2, s, s);
      ctx.fillStyle = '#00A4EF';
      ctx.fillRect(cx - s - gap / 2, cy + gap / 2, s, s);
      ctx.fillStyle = '#FFB900';
      ctx.fillRect(cx + gap / 2, cy + gap / 2, s, s);
      ctx.restore();
    },
  },
  {
    id: 'bmw',
    answer: { tr: 'BMW', en: 'BMW' },
    hint: { tr: 'Mavi beyaz çeyrek daireler', en: 'Blue and white quadrants' },
    difficulty: 'medium',
    draw: (ctx, cx, cy, size) => {
      const r = size * 0.4;
      const ir = size * 0.26;
      ctx.save();
      ctx.fillStyle = '#18181B';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = size * 0.035;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const quads = [
        { start: Math.PI, end: Math.PI * 1.5, color: '#38BDF8' },
        { start: Math.PI * 1.5, end: Math.PI * 2, color: '#FFFFFF' },
        { start: 0, end: Math.PI * 0.5, color: '#38BDF8' },
        { start: Math.PI * 0.5, end: Math.PI, color: '#FFFFFF' },
      ];
      for (const q of quads) {
        ctx.fillStyle = q.color;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, ir, q.start, q.end);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },
  },
  {
    id: 'netflix',
    answer: { tr: 'Netflix', en: 'Netflix' },
    hint: { tr: 'Kırmızı N şeridi', en: 'Red ribbon letter' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      const w = size * 0.44;
      const h = size * 0.72;
      const bar = size * 0.12;
      ctx.save();
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(cx - w / 2, cy - h / 2, bar, h);
      ctx.fillRect(cx + w / 2 - bar, cy - h / 2, bar, h);
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(cx - w / 2, cy - h / 2);
      ctx.lineTo(cx - w / 2 + bar, cy - h / 2);
      ctx.lineTo(cx + w / 2, cy + h / 2);
      ctx.lineTo(cx + w / 2 - bar, cy + h / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
  },
  {
    id: 'chanel',
    answer: { tr: 'Chanel', en: 'Chanel' },
    hint: { tr: 'İç içe iki C', en: 'Interlocking C monogram' },
    difficulty: 'medium',
    draw: (ctx, cx, cy, size) => {
      const r = size * 0.28;
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = size * 0.085;
      ctx.beginPath();
      ctx.arc(cx - r * 0.52, cy, r, Math.PI * 0.25, Math.PI * 1.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + r * 0.52, cy, r, Math.PI * 1.25, Math.PI * 0.75);
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'instagram',
    answer: { tr: 'Instagram', en: 'Instagram' },
    hint: { tr: 'Kare kamera simgesi', en: 'Rounded camera glyph' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      const s = size * 0.72;
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = size * 0.055;
      ctx.beginPath();
      ctx.roundRect(cx - s / 2, cy - s / 2, s, s, size * 0.18);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + size * 0.19, cy - size * 0.19, size * 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  },
  {
    id: 'mcdonalds',
    answer: { tr: "McDonald's", en: "McDonald's" },
    hint: { tr: 'Altın kemerler', en: 'Golden arches' },
    difficulty: 'easy',
    draw: (ctx, cx, cy, size) => {
      ctx.save();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = size * 0.095;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.34, cy + size * 0.32);
      ctx.quadraticCurveTo(cx - size * 0.18, cy - size * 0.65, cx, cy + size * 0.2);
      ctx.quadraticCurveTo(cx + size * 0.18, cy - size * 0.65, cx + size * 0.34, cy + size * 0.32);
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'airbnb',
    answer: { tr: 'Airbnb', en: 'Airbnb' },
    hint: { tr: 'Konaklama platformu', en: 'Travel & stays' },
    difficulty: 'hard',
    draw: (ctx, cx, cy, size) => {
      ctx.save();
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = size * 0.065;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy - size * 0.36);
      ctx.bezierCurveTo(cx + size * 0.42, cy + size * 0.25, cx + size * 0.25, cy + size * 0.42, cx, cy + size * 0.22);
      ctx.bezierCurveTo(cx - size * 0.25, cy + size * 0.42, cx - size * 0.42, cy + size * 0.25, cx, cy - size * 0.36);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + size * 0.08, size * 0.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'rolex',
    answer: { tr: 'Rolex', en: 'Rolex' },
    hint: { tr: 'Beş uçlu altın taç', en: 'Five-pointed gold crown' },
    difficulty: 'hard',
    draw: (ctx, cx, cy, size) => {
      ctx.save();
      ctx.fillStyle = '#E8C77B';
      const tips = [
        { x: -0.34, y: -0.14 },
        { x: -0.17, y: -0.28 },
        { x: 0, y: -0.34 },
        { x: 0.17, y: -0.28 },
        { x: 0.34, y: -0.14 },
      ];
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.24, cy + size * 0.28);
      for (const tip of tips) {
        ctx.lineTo(cx + tip.x * size, cy + tip.y * size);
        ctx.lineTo(cx + tip.x * size * 0.55, cy + size * 0.08);
      }
      ctx.lineTo(cx + size * 0.24, cy + size * 0.28);
      ctx.closePath();
      ctx.fill();
      for (const tip of tips) {
        ctx.beginPath();
        ctx.arc(cx + tip.x * size, cy + tip.y * size - size * 0.04, size * 0.045, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  },
  {
    id: 'playstation',
    answer: { tr: 'PlayStation', en: 'PlayStation' },
    hint: { tr: 'Dört oyun tuşu simgesi', en: 'Four controller symbols' },
    difficulty: 'medium',
    draw: (ctx, cx, cy, size) => {
      const r = size * 0.12;
      const gap = size * 0.26;
      ctx.save();
      ctx.lineWidth = size * 0.04;
      // Triangle (green)
      ctx.strokeStyle = '#34D399';
      ctx.beginPath();
      ctx.moveTo(cx - gap * 1.5, cy - r);
      ctx.lineTo(cx - gap * 1.5 - r, cy + r);
      ctx.lineTo(cx - gap * 1.5 + r, cy + r);
      ctx.closePath();
      ctx.stroke();
      // Circle (coral)
      ctx.strokeStyle = '#F87171';
      ctx.beginPath();
      ctx.arc(cx - gap * 0.5, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      // Cross (blue)
      ctx.strokeStyle = '#60A5FA';
      ctx.beginPath();
      ctx.moveTo(cx + gap * 0.5 - r, cy - r);
      ctx.lineTo(cx + gap * 0.5 + r, cy + r);
      ctx.moveTo(cx + gap * 0.5 + r, cy - r);
      ctx.lineTo(cx + gap * 0.5 - r, cy + r);
      ctx.stroke();
      // Square (pink)
      ctx.strokeStyle = '#F472B6';
      ctx.strokeRect(cx + gap * 1.5 - r, cy - r, r * 2, r * 2);
      ctx.restore();
    },
  },
  {
    id: 'shell',
    answer: { tr: 'Shell', en: 'Shell' },
    hint: { tr: 'Deniz kabuğu amblemi', en: 'Scallop shell emblem' },
    difficulty: 'hard',
    draw: (ctx, cx, cy, size) => {
      ctx.save();
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = size * 0.05;
      ctx.beginPath();
      ctx.arc(cx, cy + size * 0.04, size * 0.34, Math.PI, 0);
      ctx.lineTo(cx + size * 0.16, cy + size * 0.34);
      ctx.lineTo(cx - size * 0.16, cy + size * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + size * 0.3);
        ctx.lineTo(cx + i * size * 0.12, cy - size * 0.24);
        ctx.stroke();
      }
      ctx.restore();
    },
  },
];
