import { drawCleanOverlayText } from './cameraEngine';

/**
 * Clean, box-free AR canvas renderers for viral TikTok-style 9:16 camera games.
 * Strictly obeys the unbreakable rule: zero opaque panels/boxes behind text,
 * keeping the user's face completely clear in the center of the 9:16 frame.
 */

export function drawSparklerBomb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  urgency: number, // 0..1
  exploded: boolean,
  now: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  if (exploded) {
    // Festive crimson & gold starburst explosion
    const pulse = 1 + Math.sin(now * 0.03) * 0.08;
    ctx.scale(pulse, pulse);
    ctx.shadowColor = 'rgba(239,68,68,0.75)';
    ctx.shadowBlur = 32;
    ctx.fillStyle = '#F5DFA6';
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 6 + now * 0.002);
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.85);
      ctx.lineTo(size * 0.14, -size * 0.2);
      ctx.lineTo(0, 0);
      ctx.lineTo(-size * 0.14, -size * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Shake faster as detonation approaches
  const shakeAmp = urgency * urgency * 9;
  const shakeX = Math.sin(now * 0.065) * shakeAmp;
  const shakeY = Math.cos(now * 0.075) * shakeAmp * 0.6;
  const scalePulse = 1 + Math.sin(now * (0.008 + urgency * 0.025)) * (0.04 + urgency * 0.05);
  ctx.translate(shakeX, shakeY);
  ctx.scale(scalePulse, scalePulse);

  ctx.shadowColor = urgency > 0.65 ? 'rgba(239,68,68,0.75)' : 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;

  // Ornament-style festive crimson bomb sphere
  const r = size * 0.42;
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  grad.addColorStop(0, urgency > 0.7 ? '#EF4444' : '#3F3F46');
  grad.addColorStop(0.6, urgency > 0.7 ? '#991B1B' : '#18181B');
  grad.addColorStop(1, '#09090B');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 12, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = urgency > 0.7 ? '#FACC15' : '#E8C77B';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Golden cap
  ctx.fillStyle = '#E8C77B';
  ctx.beginPath();
  ctx.roundRect(-r * 0.3, 12 - r - 14, r * 0.6, 20, 6);
  ctx.fill();

  // Burning fuse arc
  const fuseLen = Math.max(0.18, 1 - urgency * 0.82);
  const fuseStartX = 0;
  const fuseStartY = 12 - r - 14;
  const fuseTipX = fuseLen * 48;
  const fuseTipY = fuseStartY - fuseLen * 34;

  ctx.strokeStyle = '#F5DFA6';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fuseStartX, fuseStartY);
  ctx.quadraticCurveTo(fuseStartX + 12, fuseStartY - 32, fuseTipX, fuseTipY);
  ctx.stroke();

  // Animated bright spark at tip of fuse
  const sparkR = 11 + Math.sin(now * 0.04) * 5;
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(fuseTipX, fuseTipY, sparkR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(fuseTipX, fuseTipY, sparkR * 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawLieDetectorScan(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scanProgress: number, // 0..1
  now: number
): void {
  ctx.save();
  // Delicate horizontal golden-emerald laser sweep across the frame (zero opaque box)
  const sweepY = h * 0.14 + Math.sin(scanProgress * Math.PI * 3) * (h * 0.32) + h * 0.32;
  const grad = ctx.createLinearGradient(0, sweepY - 50, 0, sweepY + 50);
  grad.addColorStop(0, 'rgba(34, 197, 94, 0)');
  grad.addColorStop(0.5, 'rgba(245, 223, 166, 0.48)');
  grad.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, sweepY - 50, w, 100);

  ctx.strokeStyle = '#F5DFA6';
  ctx.lineWidth = 4;
  ctx.shadowColor = '#22C55E';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, sweepY);
  ctx.lineTo(w * 0.92, sweepY);
  ctx.stroke();

  // Subtle corner reticle marks around center face (never obscuring face)
  const pulse = 0.65 + Math.sin(now * 0.02) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = '#F5DFA6';
  ctx.lineWidth = 5;
  const rx = w * 0.18;
  const ry = h * 0.32;
  const rw = w * 0.64;
  const rh = h * 0.36;
  const arm = 42;

  const corners = [
    [rx, ry, 1, 1],
    [rx + rw, ry, -1, 1],
    [rx, ry + rh, 1, -1],
    [rx + rw, ry + rh, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * arm, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * arm);
    ctx.stroke();
  }
  ctx.restore();
}

export interface VoiceJumpObstacle {
  x: number;
  height: number;
  passed: boolean;
}

export interface VoiceJumpState {
  playerY: number; // 0 = ground, positive = up in air
  velocityY: number;
  obstacles: VoiceJumpObstacle[];
  score: number;
  crashed: boolean;
  micLevel: number; // 0..1
  lastFrameMs: number;
}

export function drawVoiceJumpTrack(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: VoiceJumpState,
  hintText: string,
  crashedText: string,
  remainSec: number
): void {
  const groundY = h * 0.34;
  const playerX = w * 0.24;
  const starR = 34;

  // Score & instruction cleanly at top (zero boxes)
  drawCleanOverlayText(
    ctx,
    hintText,
    w / 2,
    h * 0.095,
    w * 0.86,
    46,
    '500 36px "Rubik", "Plus Jakarta Sans", "Noto Sans Arabic", "Noto Sans JP", "Noto Sans KR", "Noto Sans SC", sans-serif',
    '#F5DFA6'
  );

  drawCleanOverlayText(
    ctx,
    `${state.score}`,
    w / 2,
    h * 0.155,
    300,
    90,
    '800 84px "JetBrains Mono", monospace',
    state.crashed ? '#F87171' : '#FFFFFF'
  );

  // Delicate snow ground hairline across upper band
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 4;
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(w * 0.07, groundY);
  ctx.lineTo(w * 0.93, groundY);
  ctx.stroke();

  // Subtle voice equalizer bar along left edge of ground line
  const barH = Math.min(110, state.micLevel * 180);
  if (barH > 4) {
    ctx.strokeStyle = '#F5DFA6';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * 0.08, groundY);
    ctx.lineTo(w * 0.08, groundY - barH);
    ctx.stroke();
  }

  // Incoming festive candy-cane pillars
  for (const obs of state.obstacles) {
    const ow = 44;
    const oh = obs.height;
    const ox = obs.x - ow / 2;
    const oy = groundY - oh;

    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(ox, oy, ow, oh, [18, 18, 4, 4]);
    ctx.fill();

    // Diagonal white candy-cane stripes
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(ox, oy, ow, oh, [18, 18, 4, 4]);
    ctx.clip();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 10;
    for (let sy = oy - 30; sy < groundY + 40; sy += 28) {
      ctx.beginPath();
      ctx.moveTo(ox - 10, sy);
      ctx.lineTo(ox + ow + 10, sy + 20);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = '#F5DFA6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(ox, oy, ow, oh, [18, 18, 4, 4]);
    ctx.stroke();
  }

  // Player glowing golden 2027 Star character
  const py = groundY - starR - state.playerY;
  ctx.save();
  ctx.translate(playerX, py);
  ctx.shadowColor = state.crashed ? 'rgba(239,68,68,0.9)' : 'rgba(245,223,166,0.9)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = state.crashed ? '#EF4444' : '#FACC15';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? starR : starR * 0.48;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const sx = Math.cos(a) * r;
    const sy = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  if (state.crashed) {
    drawCleanOverlayText(
      ctx,
      crashedText,
      w / 2,
      h * 0.405,
      w * 0.85,
      54,
      '800 44px "Rubik", "Plus Jakarta Sans", "Noto Sans Arabic", "Noto Sans JP", "Noto Sans KR", "Noto Sans SC", sans-serif',
      '#F87171'
    );
  } else if (remainSec > 0 && remainSec <= 35) {
    drawCleanOverlayText(
      ctx,
      `${remainSec}s`,
      w * 0.88,
      h * 0.155,
      140,
      44,
      '600 34px "JetBrains Mono", monospace',
      'rgba(245,223,166,0.85)'
    );
  }
}
