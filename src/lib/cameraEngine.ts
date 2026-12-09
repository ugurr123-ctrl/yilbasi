import { RecordingResult } from '../types';

export type FacingMode = 'user' | 'environment';
export type CameraFramingScale = 0.85 | 1 | 1.2;

export interface CameraInitResult {
  stream: MediaStream | null;
  hasVideo: boolean;
  hasAudio: boolean;
  isPreviewFallback: boolean;
  errorName?: string;
}

export function selectBestVideoMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

/**
 * Requests the cleanest native camera resolution matching the device's natural orientation
 * so mobile cameras shoot native portrait 9:16 while desktop webcams capture crisp full HD
 * without forcing distorted hardware cropping.
 */
export async function requestCameraStream(facingMode: FacingMode): Promise<CameraInitResult> {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return {
      stream: null,
      hasVideo: false,
      hasAudio: false,
      isPreviewFallback: true,
      errorName: 'NotSupportedError',
    };
  }

  const isPortraitViewport = window.innerHeight >= window.innerWidth;
  const videoConstraints: MediaTrackConstraints = isPortraitViewport
    ? {
        facingMode: { ideal: facingMode },
        width: { ideal: 1080 },
        height: { ideal: 1920 },
        frameRate: { ideal: 30, max: 30 },
      }
    : {
        facingMode: { ideal: facingMode },
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30, max: 30 },
      };

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: videoConstraints,
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    return {
      stream,
      hasVideo: stream.getVideoTracks().length > 0,
      hasAudio: stream.getAudioTracks().length > 0,
      isPreviewFallback: false,
    };
  } catch (err) {
    const errorName = err instanceof Error ? err.name : 'UnknownError';
    if (errorName === 'NotFoundError' || errorName === 'OverconstrainedError') {
      try {
        const videoOnly = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode } },
          audio: false,
        });
        return {
          stream: videoOnly,
          hasVideo: true,
          hasAudio: false,
          isPreviewFallback: false,
        };
      } catch (err2) {
        return {
          stream: null,
          hasVideo: false,
          hasAudio: false,
          isPreviewFallback: false,
          errorName: err2 instanceof Error ? err2.name : errorName,
        };
      }
    }

    return {
      stream: null,
      hasVideo: false,
      hasAudio: false,
      isPreviewFallback: false,
      errorName,
    };
  }
}

export function stopStreamTracks(stream: MediaStream | null): void {
  if (!stream) return;
  stream.getTracks().forEach((track) => {
    try {
      track.stop();
    } catch {
      // Ignore
    }
  });
}

/**
 * Draws the live HTMLVideoElement cleanly into 9:16 vertical recording geometry with adjustable
 * framing scale:
 * - zoomScale === 1.0: natural balanced cover crop (full-bleed 9:16)
 * - zoomScale === 1.2: closer portrait framing
 * - zoomScale === 0.85: wider angle framing — when using a wide landscape webcam (16:9),
 *   expands horizontal field of view so groups fit comfortably while softly blending vertical edges.
 */
export function drawVideoCover(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement | null,
  canvasWidth: number,
  canvasHeight: number,
  mirror: boolean,
  timeMs: number,
  zoomScale: CameraFramingScale = 1
): void {
  if (video && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const videoRatio = vw / vh;
    const canvasRatio = canvasWidth / canvasHeight;

    // Wide mode (< 1) on a landscape webcam: show full wide group cleanly over soft dark ambient fill
    if (zoomScale < 1 && videoRatio > canvasRatio * 1.15) {
      // Soft dark ambient backdrop using blurred cover frame
      ctx.save();
      if (mirror) {
        ctx.translate(canvasWidth, 0);
        ctx.scale(-1, 1);
      }
      ctx.filter = 'blur(34px) brightness(0.45)';
      const bgSw = vh * canvasRatio;
      const bgSx = (vw - bgSw) / 2;
      ctx.drawImage(video, bgSx, 0, bgSw, vh, -20, -20, canvasWidth + 40, canvasHeight + 40);
      ctx.restore();

      // Draw wider-FOV crop centered vertically with generous room for faces & group
      const targetRatio = canvasRatio / zoomScale; // wider effective crop
      const cropW = Math.min(vw, vh * targetRatio);
      const cropH = vh;
      const sx = (vw - cropW) / 2;
      const drawW = canvasWidth;
      const drawH = Math.min(canvasHeight, canvasWidth / (cropW / cropH));
      const drawY = (canvasHeight - drawH) / 2;

      ctx.save();
      if (mirror) {
        ctx.translate(canvasWidth, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, sx, 0, cropW, cropH, 0, drawY, drawW, drawH);
      ctx.restore();

      // Seamless top & bottom vignette feathering into ambient dark edges
      const topGrad = ctx.createLinearGradient(0, drawY - 12, 0, drawY + 80);
      topGrad.addColorStop(0, 'rgba(9,9,11,0.55)');
      topGrad.addColorStop(1, 'rgba(9,9,11,0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, Math.max(0, drawY - 12), canvasWidth, 92);

      const botGrad = ctx.createLinearGradient(0, drawY + drawH - 80, 0, drawY + drawH + 12);
      botGrad.addColorStop(0, 'rgba(9,9,11,0)');
      botGrad.addColorStop(1, 'rgba(9,9,11,0.55)');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, drawY + drawH - 80, canvasWidth, 92);
      return;
    }

    // Standard full-bleed cover crop with clean optical zoom scale
    let sw = vw;
    let sh = vh;
    if (videoRatio > canvasRatio) {
      sw = vh * canvasRatio;
    } else {
      sh = vw / canvasRatio;
    }

    const effectiveZoom = Math.max(1, zoomScale);
    sw = sw / effectiveZoom;
    sh = sh / effectiveZoom;
    const sx = (vw - sw) / 2;
    const sy = (vh - sh) / 2;

    ctx.save();
    if (mirror) {
      ctx.translate(canvasWidth, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvasWidth, canvasHeight);
    ctx.restore();
    return;
  }

  // Studio Preview Canvas Backdrop (festive deep pine & crimson-gold bokeh)
  const grad = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
  grad.addColorStop(0, '#07130E');
  grad.addColorStop(0.5, '#12261D');
  grad.addColorStop(1, '#09110D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const t = timeMs * 0.0005;
  const orbs = [
    { x: 0.22 + Math.sin(t) * 0.08, y: 0.3 + Math.cos(t * 0.8) * 0.06, r: 0.36, color: 'rgba(217,38,56,0.18)' },
    { x: 0.78 + Math.cos(t * 0.7) * 0.07, y: 0.68 + Math.sin(t * 0.9) * 0.08, r: 0.42, color: 'rgba(22,163,74,0.17)' },
    { x: 0.5 + Math.sin(t * 1.2) * 0.06, y: 0.14, r: 0.28, color: 'rgba(243,201,105,0.14)' },
  ];
  for (const orb of orbs) {
    const rg = ctx.createRadialGradient(
      orb.x * canvasWidth,
      orb.y * canvasHeight,
      10,
      orb.x * canvasWidth,
      orb.y * canvasHeight,
      orb.r * canvasWidth
    );
    rg.addColorStop(0, orb.color);
    rg.addColorStop(1, 'rgba(9,9,11,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }
}

/**
 * Draws a festive, non-intrusive New Year's Eve red, pine-green, gold & snow perimeter shimmer
 * strictly around the top corners & edges of the 9:16 frame (never covers faces, zero boxes).
 */
export function drawNewYearCameraShimmer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeMs: number
): void {
  const t = timeMs * 0.0012;
  ctx.save();

  // Gentle warm holiday crimson + emerald corner aura at very top edge
  const leftGlow = ctx.createRadialGradient(width * 0.1, 0, 10, width * 0.1, 80, width * 0.55);
  leftGlow.addColorStop(0, 'rgba(22, 163, 74, 0.18)');
  leftGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = leftGlow;
  ctx.fillRect(0, 0, width * 0.65, height * 0.32);

  const rightGlow = ctx.createRadialGradient(width * 0.9, 0, 10, width * 0.9, 80, width * 0.55);
  rightGlow.addColorStop(0, 'rgba(217, 38, 56, 0.18)');
  rightGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rightGlow;
  ctx.fillRect(width * 0.35, 0, width * 0.65, height * 0.32);

  // Delicate twinkling holiday stars & snowflakes strictly along outer perimeter
  const stars = [
    { x: 0.08, y: 0.07, s: 14, phase: 0.2, color: '#F3C969' },
    { x: 0.92, y: 0.08, s: 15, phase: 1.4, color: '#EF4444' },
    { x: 0.12, y: 0.21, s: 10, phase: 2.5, color: '#22C55E' },
    { x: 0.89, y: 0.22, s: 11, phase: 3.7, color: '#FDE68A' },
    { x: 0.06, y: 0.44, s: 9, phase: 4.8, color: '#FFFFFF' },
    { x: 0.94, y: 0.48, s: 9, phase: 5.4, color: '#FFFFFF' },
    { x: 0.1, y: 0.84, s: 11, phase: 1.9, color: '#EF4444' },
    { x: 0.9, y: 0.83, s: 12, phase: 3.1, color: '#22C55E' },
  ];

  for (const st of stars) {
    const twinkle = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(t * 2.5 + st.phase));
    const sx = st.x * width;
    const sy = st.y * height + Math.sin(t + st.phase) * 9;
    const size = st.s * (0.85 + twinkle * 0.25);

    ctx.save();
    ctx.translate(sx, sy);
    ctx.globalAlpha = twinkle * 0.82;
    ctx.fillStyle = st.color;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0);
    ctx.quadraticCurveTo(size * 0.16, size * 0.16, 0, size);
    ctx.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0);
    ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Gentle tiny snow sparkles falling along extreme left/right borders
  for (let i = 0; i < 12; i++) {
    const sideX = i % 2 === 0 ? 0.04 + (i * 0.011) : 0.96 - (i * 0.011);
    const fallY = ((timeMs * 0.045 + i * 173) % (height + 40)) - 20;
    const driftX = Math.sin(t + i * 1.3) * 14;
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.beginPath();
    ctx.arc(sideX * width + driftX, fallY, 3 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Wraps multi-line pure white typography directly onto the recording canvas.
 * Follows the unbreakable rule: NO boxes, NO panels, NO bars — only crisp white text with subtle shadow.
 */
const GLOBAL_CANVAS_FONT_FALLBACK =
  '"Noto Sans Arabic", "Noto Sans JP", "Noto Sans KR", "Noto Sans SC", sans-serif';

export function drawCleanOverlayText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  font: string,
  color = '#FFFFFF',
  align: CanvasTextAlign = 'center'
): number {
  ctx.save();
  const normalizedFont = font.includes('Noto Sans')
    ? font
    : font.replace(/,\s*(sans-serif|monospace)\s*$/i, `, ${GLOBAL_CANVAS_FONT_FALLBACK}`);
  ctx.font = normalizedFont;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 3;

  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  const pushWrappedLongToken = (token: string) => {
    let chunk = '';
    for (const ch of Array.from(token)) {
      const next = chunk + ch;
      if (ctx.measureText(next).width > maxWidth && chunk) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk = next;
      }
    }
    current = chunk;
  };

  for (const word of words) {
    if (ctx.measureText(word).width > maxWidth) {
      if (current) {
        lines.push(current);
        current = '';
      }
      pushWrappedLongToken(word);
      continue;
    }
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight, maxWidth);
  });

  ctx.restore();
  return y + lines.length * lineHeight;
}

/**
 * Captures the composited 9:16 canvas stream + microphone audio tracks into a real recorded video file.
 */
export class CompositeVideoRecorder {
  private recorder: MediaRecorder | null = null;
  private canvasStream: MediaStream | null = null;
  private chunks: Blob[] = [];
  private mimeType = '';
  private startTime = 0;
  private thumbnailDataUrl = '';
  private isRecording = false;
  private resolveStop: ((res: RecordingResult | null) => void) | null = null;

  private cleanupCanvasTracks(): void {
    if (this.canvasStream) {
      this.canvasStream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore
        }
      });
      this.canvasStream = null;
    }
  }

  start(canvas: HTMLCanvasElement, sourceStream: MediaStream | null): boolean {
    if (this.isRecording) return false;
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      return false;
    }

    try {
      this.cleanupCanvasTracks();
      const canvasStream = canvas.captureStream(30);
      this.canvasStream = canvasStream;
      const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

      if (sourceStream) {
        sourceStream.getAudioTracks().forEach((audioTrack) => {
          if (audioTrack.readyState === 'live') {
            tracks.push(audioTrack);
          }
        });
      }

      const combinedStream = new MediaStream(tracks);
      this.mimeType = selectBestVideoMimeType();
      this.chunks = [];
      this.startTime = Date.now();

      try {
        const thumbCanvas = document.createElement('canvas');
        thumbCanvas.width = 270;
        thumbCanvas.height = 480;
        const tctx = thumbCanvas.getContext('2d');
        if (tctx) {
          tctx.drawImage(canvas, 0, 0, 270, 480);
          this.thumbnailDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.72);
        }
      } catch {
        this.thumbnailDataUrl = '';
      }

      const options: MediaRecorderOptions = {
        videoBitsPerSecond: 4_500_000,
      };
      if (this.mimeType) {
        options.mimeType = this.mimeType;
      }

      this.recorder = new MediaRecorder(combinedStream, options);
      this.recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.chunks.push(event.data);
        }
      };

      this.recorder.onstop = () => {
        this.isRecording = false;
        this.cleanupCanvasTracks();
        const finalMime = this.recorder?.mimeType || this.mimeType || 'video/webm';
        const blob = new Blob(this.chunks, { type: finalMime });
        const durationSec = Math.max(1, Math.round((Date.now() - this.startTime) / 1000));
        const result: RecordingResult = {
          blob,
          mimeType: finalMime,
          durationSec,
          thumbnailDataUrl: this.thumbnailDataUrl,
        };
        if (this.resolveStop) {
          const cb = this.resolveStop;
          this.resolveStop = null;
          cb(result);
        }
      };

      this.recorder.onerror = () => {
        this.isRecording = false;
        this.cleanupCanvasTracks();
        if (this.resolveStop) {
          const cb = this.resolveStop;
          this.resolveStop = null;
          cb(null);
        }
      };

      this.recorder.start(500);
      this.isRecording = true;
      return true;
    } catch {
      this.isRecording = false;
      this.cleanupCanvasTracks();
      return false;
    }
  }

  captureMidThumbnail(canvas: HTMLCanvasElement): void {
    try {
      const thumbCanvas = document.createElement('canvas');
      thumbCanvas.width = 270;
      thumbCanvas.height = 480;
      const tctx = thumbCanvas.getContext('2d');
      if (tctx) {
        tctx.drawImage(canvas, 0, 0, 270, 480);
        this.thumbnailDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.75);
      }
    } catch {
      // Ignore
    }
  }

  stop(): Promise<RecordingResult | null> {
    if (!this.recorder || !this.isRecording) {
      this.cleanupCanvasTracks();
      return Promise.resolve(null);
    }
    if (this.recorder.state === 'inactive') {
      this.isRecording = false;
      this.cleanupCanvasTracks();
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      this.resolveStop = resolve;
      try {
        this.recorder?.stop();
      } catch {
        this.isRecording = false;
        this.cleanupCanvasTracks();
        this.resolveStop = null;
        resolve(null);
      }
    });
  }

  get active(): boolean {
    return this.isRecording;
  }
}

export async function acquireWakeLock(): Promise<WakeLockSentinel | null> {
  try {
    if ('wakeLock' in navigator && navigator.wakeLock) {
      return await navigator.wakeLock.request('screen');
    }
  } catch {
    // Wake Lock unsupported or denied
  }
  return null;
}

/**
 * Shared Tailwind layout class for full-screen 9:16 camera stages:
 * - Portrait phones: fills screen edge-to-edge cleanly without over-zooming
 * - Landscape tablets & desktops: fills 100% viewport height at exact 9:16 proportion
 *   so zero pixels of the top-center game prompt or user's face ever get clipped off-screen.
 */
export const CAMERA_STAGE_WRAPPER_CLASS =
  'relative h-[100dvh] w-full max-w-[calc(100dvh*9/16)] aspect-[9/16] mx-auto overflow-hidden bg-black';
