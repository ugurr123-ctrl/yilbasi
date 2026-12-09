export interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rotation: number;
  vRot: number;
  color: string;
  alpha: number;
  shimmerPhase: number;
}

const CHAMPAGNE_PALETTE = [
  '#E11D48',
  '#EF4444',
  '#16A34A',
  '#22C55E',
  '#F3C969',
  '#FDE68A',
  '#FFFFFF',
];

export class GoldConfettiSystem {
  private pieces: ConfettiPiece[] = [];
  private active = false;
  private lastRenderMs = 0;

  burst(width: number, height: number, count = 160): void {
    this.active = true;
    this.lastRenderMs = performance.now();
    this.pieces = [];
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const spreadX = (Math.random() - 0.5) * width * 0.9;
      this.pieces.push({
        x: width * 0.5 + spreadX * 0.65,
        y: -Math.random() * height * 0.45 - 20,
        vx: (fromLeft ? 1 : -1) * (Math.random() * 2.4) + (Math.random() - 0.5) * 3.2,
        vy: 3.5 + Math.random() * 6.5,
        w: 8 + Math.random() * 14,
        h: 5 + Math.random() * 9,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        color: CHAMPAGNE_PALETTE[Math.floor(Math.random() * CHAMPAGNE_PALETTE.length)],
        alpha: 0.95,
        shimmerPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  stop(): void {
    this.active = false;
    this.lastRenderMs = 0;
    this.pieces = [];
  }

  isActive(): boolean {
    return this.active;
  }

  render(ctx: CanvasRenderingContext2D, width: number, height: number, dtScale?: number): void {
    if (!this.active || this.pieces.length === 0) return;

    const now = performance.now();
    const scale =
      dtScale !== undefined
        ? dtScale
        : this.lastRenderMs > 0
          ? Math.max(0.25, Math.min(2.5, (now - this.lastRenderMs) / 16.67))
          : 1;
    this.lastRenderMs = now;

    const drag = Math.pow(0.992, scale);
    for (const p of this.pieces) {
      p.x += p.vx * scale;
      p.y += p.vy * scale;
      p.vx *= drag;
      p.vx += Math.sin(p.shimmerPhase) * 0.12 * scale;
      p.rotation += p.vRot * scale;
      p.shimmerPhase += 0.08 * scale;

      // Continuous champagne snowfall once midnight hits
      if (p.y > height + 30) {
        p.y = -25;
        p.x = Math.random() * width;
        p.vy = 3 + Math.random() * 5.2;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      const scaleX = Math.cos(p.shimmerPhase);
      ctx.scale(scaleX, 1);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
  }
}
