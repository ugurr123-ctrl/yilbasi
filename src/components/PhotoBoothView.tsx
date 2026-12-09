import { useCallback, useEffect, useRef, useState } from 'react';
import { BookmarkCheck, Check, Download, RefreshCw, RotateCcw, Share2, X } from 'lucide-react';
import { Translations } from '../i18n';
import { getLanguageMeta } from '../i18n/languages';
import { Language, PhotoFilterId, StoredMemory, StripFrameId } from '../types';
import {
  CAMERA_STAGE_WRAPPER_CLASS,
  CameraFramingScale,
  drawCleanOverlayText,
  drawVideoCover,
  FacingMode,
  requestCameraStream,
  stopStreamTracks,
} from '../lib/cameraEngine';
import { playShutterSound, playSoftTick } from '../lib/audio';
import { downloadBlob, saveMemory, shareBlob } from '../lib/storage';
import { CameraPermissionGate } from './CameraPermissionGate';

interface PhotoBoothViewProps {
  t: Translations;
  lang: Language;
  onClose: () => void;
  onMemorySaved: () => void;
}

const CANVAS_W = 1080;
const CANVAS_H = 1920;
const FILTERS: PhotoFilterId[] = ['analog', 'bw', 'nostalgic', 'golden'];
const FRAMES: StripFrameId[] = ['obsidian', 'gold2027', 'film', 'minimal'];

function applyCanvasFilter(ctx: CanvasRenderingContext2D, filter: PhotoFilterId, w: number, h: number): void {
  if (filter === 'bw') {
    ctx.save();
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    // Gentle contrast vignette
    const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.85);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  } else if (filter === 'nostalgic') {
    ctx.save();
    ctx.fillStyle = 'rgba(210, 155, 78, 0.16)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(24, 16, 40, 0.14)';
    ctx.globalCompositeOperation = 'lighten';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  } else if (filter === 'golden') {
    ctx.save();
    const glow = ctx.createRadialGradient(w * 0.25, h * 0.18, 20, w * 0.25, h * 0.18, w * 0.9);
    glow.addColorStop(0, 'rgba(245, 223, 166, 0.34)');
    glow.addColorStop(0.55, 'rgba(232, 199, 123, 0.12)');
    glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  } else {
    // Analog subtle warm vignette
    const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.9);
    vg.addColorStop(0, 'rgba(255, 244, 224, 0.04)');
    vg.addColorStop(1, 'rgba(9, 9, 11, 0.35)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }
}

async function composePhotoStrip(
  frames: string[],
  frameStyle: StripFrameId,
  lang: Language
): Promise<{ blob: Blob; dataUrl: string }> {
  const stripW = 900;
  const padX = 56;
  const padTop = 70;
  const gap = 28;
  const photoW = stripW - padX * 2;
  const photoH = Math.round(photoW * 0.72);
  const footerH = 190;
  const stripH = padTop + photoH * 4 + gap * 3 + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = stripW;
  canvas.height = stripH;
  const ctx = canvas.getContext('2d')!;

  // Background style
  if (frameStyle === 'minimal') {
    ctx.fillStyle = '#F7F5F0';
    ctx.fillRect(0, 0, stripW, stripH);
  } else if (frameStyle === 'gold2027') {
    const grad = ctx.createLinearGradient(0, 0, stripW, stripH);
    grad.addColorStop(0, '#07160F');
    grad.addColorStop(0.5, '#190B10');
    grad.addColorStop(1, '#07130E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, stripW, stripH);
    ctx.strokeStyle = '#D92638';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, stripW - 36, stripH - 36);
    ctx.strokeStyle = '#F3C969';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, stripW - 56, stripH - 56);
  } else {
    ctx.fillStyle = '#07130E';
    ctx.fillRect(0, 0, stripW, stripH);
  }

  // Optional 35mm sprocket perforations
  if (frameStyle === 'film') {
    ctx.fillStyle = '#27272A';
    for (let y = 36; y < stripH - 36; y += 68) {
      ctx.fillRect(14, y, 22, 34);
      ctx.fillRect(stripW - 36, y, 22, 34);
    }
  }

  // Load and draw 4 captured shots
  for (let i = 0; i < frames.length; i++) {
    const img = await new Promise<HTMLImageElement>((resolve) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => resolve(el);
      el.src = frames[i];
    });
    const y = padTop + i * (photoH + gap);
    if (!img.naturalWidth || !img.naturalHeight) {
      ctx.fillStyle = '#18181B';
      ctx.fillRect(padX, y, photoW, photoH);
      continue;
    }

    // Center-crop 9:16 source into 4:3 booth frame
    const srcRatio = img.naturalWidth / img.naturalHeight;
    const dstRatio = photoW / photoH;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (srcRatio > dstRatio) {
      sw = img.naturalHeight * dstRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / dstRatio;
      sy = (img.naturalHeight - sh) / 2;
    }

    ctx.drawImage(img, sx, sy, sw, sh, padX, y, photoW, photoH);
  }

  // Editorial footer stamp
  const isLight = frameStyle === 'minimal';
  ctx.fillStyle = isLight ? '#09090B' : frameStyle === 'gold2027' ? '#E8C77B' : '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '700 58px "Rubik", "Plus Jakarta Sans", "Noto Sans Arabic", "Noto Sans JP", "Noto Sans KR", "Noto Sans SC", sans-serif';
  ctx.fillText('00:00  ·  2027', stripW / 2, stripH - 102);

  ctx.fillStyle = isLight ? '#52525B' : '#C4C4CC';
  ctx.font = '500 24px "JetBrains Mono", "Noto Sans Arabic", "Noto Sans JP", "Noto Sans KR", "Noto Sans SC", monospace';
  const dateStr = new Date().toLocaleDateString(getLanguageMeta(lang).locale);
  ctx.fillText(dateStr, stripW / 2, stripH - 52);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b || new Blob()), 'image/png')
  );
  return { blob, dataUrl };
}

export function PhotoBoothView({ t, lang, onClose, onMemorySaved }: PhotoBoothViewProps) {
  const [stage, setStage] = useState<'permission' | 'camera' | 'result'>('camera');
  const [permStatus, setPermStatus] = useState<'prompt' | 'denied'>('prompt');
  const [facingMode, setFacingMode] = useState<FacingMode>('user');
  const [zoomScale, setZoomScale] = useState<CameraFramingScale>(() =>
    window.innerWidth > window.innerHeight ? 0.85 : 1
  );
  const [previewCanvasMode, setPreviewCanvasMode] = useState<boolean>(false);
  const [filter, setFilter] = useState<PhotoFilterId>('golden');
  const [frameStyle, setFrameStyle] = useState<StripFrameId>('gold2027');
  const [isShooting, setIsShooting] = useState<boolean>(false);
  const [flashActive, setFlashActive] = useState<boolean>(false);
  const [shots, setShots] = useState<string[]>([]);
  const [stripDataUrl, setStripDataUrl] = useState<string>('');
  const [stripBlob, setStripBlob] = useState<Blob | null>(null);
  const [saved, setSaved] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const facingRef = useRef<FacingMode>(facingMode);
  const zoomRef = useRef<CameraFramingScale>(zoomScale);
  const filterRef = useRef<PhotoFilterId>(filter);
  const countdownTextRef = useRef<string>('');
  const shotBadgeRef = useRef<string>('');
  const unmountedRef = useRef<boolean>(false);

  facingRef.current = facingMode;
  zoomRef.current = zoomScale;
  filterRef.current = filter;

  const startCamera = useCallback(async (mode: FacingMode) => {
    stopStreamTracks(streamRef.current);
    const res = await requestCameraStream(mode);
    if (res.stream) {
      streamRef.current = res.stream;
      setPreviewCanvasMode(false);
      if (videoRef.current) {
        videoRef.current.srcObject = res.stream;
        videoRef.current.play().catch(() => {});
      }
      setStage('camera');
    } else {
      setPermStatus('denied');
      setStage('permission');
    }
  }, []);

  useEffect(() => {
    startCamera('user');
  }, [startCamera]);

  const handleFlipCamera = async () => {
    const next: FacingMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    if (!previewCanvasMode) {
      const res = await requestCameraStream(next);
      if (res.stream) {
        stopStreamTracks(streamRef.current);
        streamRef.current = res.stream;
        if (videoRef.current) {
          videoRef.current.srcObject = res.stream;
          videoRef.current.play().catch(() => {});
        }
      }
    }
  };

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      stopStreamTracks(streamRef.current);
    };
  }, []);

  // Re-attach active MediaStream whenever <video> remounts (e.g., after Retake)
  useEffect(() => {
    if (stage !== 'camera') return;
    const videoEl = videoRef.current;
    const stream = streamRef.current;
    if (videoEl && stream && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
      videoEl.play().catch(() => {});
    }
  }, [stage]);

  // Re-render strip whenever frameStyle changes on result view
  useEffect(() => {
    if (stage !== 'result' || shots.length !== 4) return;
    let active = true;
    composePhotoStrip(shots, frameStyle, lang).then(({ blob, dataUrl }) => {
      if (!active) return;
      setStripBlob(blob);
      setStripDataUrl(dataUrl);
      setSaved(false);
      setSaveError('');
    });
    return () => {
      active = false;
    };
  }, [frameStyle, lang, shots, stage]);

  // Live camera preview with active filter
  useEffect(() => {
    if (stage !== 'camera') return;
    let rafId = 0;

    const loop = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawVideoCover(
            ctx,
            videoRef.current,
            CANVAS_W,
            CANVAS_H,
            facingRef.current === 'user',
            now,
            zoomRef.current
          );
          applyCanvasFilter(ctx, filterRef.current, CANVAS_W, CANVAS_H);

          if (shotBadgeRef.current) {
            drawCleanOverlayText(
              ctx,
              shotBadgeRef.current,
              CANVAS_W / 2,
              CANVAS_H * 0.115,
              500,
              46,
              '600 40px "JetBrains Mono", monospace',
              '#F5DFA6'
            );
          }

          if (countdownTextRef.current) {
            drawCleanOverlayText(
              ctx,
              countdownTextRef.current,
              CANVAS_W / 2,
              CANVAS_H * 0.24,
              400,
              210,
              '800 200px "Rubik", "Plus Jakarta Sans", sans-serif',
              '#FFFFFF'
            );
          }
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [stage]);

  const runFourShotSequence = async () => {
    if (isShooting) return;
    setIsShooting(true);
    const captured: string[] = [];

    for (let shot = 1; shot <= 4; shot++) {
      if (unmountedRef.current) return;
      shotBadgeRef.current = t.photoBooth.shotOf(shot, 4);
      for (let sec = 3; sec >= 1; sec--) {
        if (unmountedRef.current) return;
        countdownTextRef.current = String(sec);
        playSoftTick(sec === 1);
        await new Promise((r) => setTimeout(r, 850));
      }

      if (unmountedRef.current) return;
      // Clear overlay right before capturing clean filtered frame
      countdownTextRef.current = '';
      shotBadgeRef.current = '';
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      if (unmountedRef.current) return;
      if (canvasRef.current) {
        playShutterSound();
        setFlashActive(true);
        captured.push(canvasRef.current.toDataURL('image/jpeg', 0.92));
        setTimeout(() => {
          if (!unmountedRef.current) setFlashActive(false);
        }, 180);
      }

      if (shot < 4) {
        await new Promise((r) => setTimeout(r, 650));
      }
    }

    if (unmountedRef.current) return;
    setShots(captured);
    setIsShooting(false);
    setStage('result');
  };

  const handleSaveStrip = async () => {
    if (!stripBlob || saved) return;
    setSaveError('');
    try {
      const memory: StoredMemory = {
        id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: t.photoBooth.savedTitle,
        subtitle: t.photoBooth.filters[filter],
        category: 'photo',
        mediaType: 'image',
        mimeType: 'image/png',
        blob: stripBlob,
        thumbnailDataUrl: stripDataUrl,
        createdAt: Date.now(),
        favorite: false,
      };
      await saveMemory(memory);
      setSaved(true);
      onMemorySaved();
    } catch {
      setSaveError(t.camera.lowStorageWarning);
    }
  };

  if (stage === 'permission') {
    return (
      <CameraPermissionGate
        t={t}
        status={permStatus}
        onRequest={() => startCamera(facingMode)}
        onUsePreview={() => {
          setPreviewCanvasMode(true);
          setStage('camera');
        }}
        onClose={onClose}
      />
    );
  }

  if (stage === 'result') {
    return (
      <div className="fixed inset-0 z-50 bg-[#F8F5EE] text-[#141926] overflow-y-auto animate-view-enter">
        <div className="sticky top-0 z-20 bg-[#FFFDF9]/90 backdrop-blur-xl border-b border-[#E6DFD1] px-4 sm:px-8 h-14 flex items-center justify-between">
          <span className="font-display font-extrabold text-base uppercase tracking-tight">{t.photoBooth.title}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.camera.close}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#5C6475] hover:text-[#141926] transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="max-w-4xl mx-auto px-5 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="flex justify-center">
            {stripDataUrl && (
              <img
                src={stripDataUrl}
                alt="2027 Photo Strip"
                className="w-full max-w-[300px] rounded-2xl shadow-[0_22px_48px_rgba(20,25,38,0.22)] border border-[#E6DFD1]"
              />
            )}
          </div>

          <div className="surface-card p-6 rounded-3xl space-y-6">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#767E8F] mb-3">
                {t.photoBooth.frameTitle}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {FRAMES.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFrameStyle(id)}
                    className={`min-h-[50px] px-4 py-2.5 rounded-2xl border text-sm font-bold transition-all active:scale-[0.98] ${
                      frameStyle === id
                        ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                        : 'bg-[#F8F5EE] border-[#E6DFD1] text-[#141926] hover:border-[#CFC7B7]'
                    }`}
                  >
                    {t.photoBooth.frames[id]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {saveError && (
                <p className="text-xs font-semibold text-[#C81D34] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
                  {saveError}
                </p>
              )}
              <button
                type="button"
                onClick={handleSaveStrip}
                disabled={saved}
                className={`w-full min-h-[54px] px-5 py-3 rounded-2xl font-display font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                  saved
                    ? 'bg-[#0F7E4E] text-white shadow-[0_6px_16px_rgba(15,126,78,0.22)]'
                    : 'btn-primary-festive'
                }`}
              >
                {saved ? <Check className="w-4 h-4" /> : <BookmarkCheck className="w-4 h-4 text-[#F5C833]" />}
                <span>{saved ? t.camera.savedToast : t.photoBooth.saveStrip}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => stripBlob && shareBlob(stripBlob, '00_00_2027_Photo_Strip', 'image/png')}
                  className="min-h-[48px] px-3 py-2.5 rounded-2xl bg-[#F8F5EE] border border-[#E6DFD1] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 hover:border-[#CFC7B7] active:scale-[0.98] transition-all"
                >
                  <Share2 className="w-4 h-4 text-[#0F7E4E] shrink-0" />
                  <span className="truncate">{t.photoBooth.shareStrip}</span>
                </button>
                <button
                  type="button"
                  onClick={() => stripBlob && downloadBlob(stripBlob, '00_00_2027_Photo_Strip', 'image/png')}
                  className="min-h-[48px] px-3 py-2.5 rounded-2xl bg-[#F8F5EE] border border-[#E6DFD1] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 hover:border-[#CFC7B7] active:scale-[0.98] transition-all"
                >
                  <Download className="w-4 h-4 text-[#C81D34] shrink-0" />
                  <span className="truncate">{t.photoBooth.downloadStrip}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShots([]);
                  setStripDataUrl('');
                  setStage('camera');
                }}
                className="w-full min-h-[46px] text-sm font-bold text-[#5C6475] hover:text-[#141926] flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.photoBooth.retake}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const cycleZoomScale = () => {
    const steps: CameraFramingScale[] = [0.85, 1, 1.2];
    setZoomScale((prev) => steps[(steps.indexOf(prev) + 1) % steps.length]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#07130E] flex items-center justify-center select-none overflow-hidden">
      <video ref={videoRef} playsInline muted className="hidden" />

      <div dir="ltr" className={CAMERA_STAGE_WRAPPER_CLASS}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="w-full h-full object-contain block"
        />

        {/* Camera shutter flash */}
        {flashActive && <div className="absolute inset-0 z-40 bg-white pointer-events-none" />}

        {/* Top minimal buttons */}
        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pt-safe">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.camera.close}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white drop-shadow-md"
          >
            <X className="w-7 h-7" />
          </button>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={cycleZoomScale}
              aria-label={t.gameplay.cameraScaleAria}
              className="min-w-[44px] min-h-[44px] px-2 font-mono text-xs font-semibold text-white drop-shadow-md hover:text-[#F5DFA6] tabular-nums"
            >
              {zoomScale}x
            </button>
            <button
              type="button"
              onClick={handleFlipCamera}
              aria-label={t.camera.flipCamera}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white drop-shadow-md"
            >
              <RefreshCw className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Bottom filter selector + 4-shot trigger */}
        {!isShooting && (
          <div className="absolute bottom-7 left-0 right-0 z-20 flex flex-col items-center gap-5 px-4 pb-safe">
            <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap border ${
                    filter === f
                      ? 'bg-[#D92638] border-[#F3C969]/70 text-white'
                      : 'bg-black/45 border-white/15 text-white backdrop-blur-sm hover:bg-black/65'
                  }`}
                >
                  {t.photoBooth.filters[f]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={runFourShotSequence}
              aria-label={t.photoBooth.startShoot}
              className="min-h-[52px] min-w-[190px] px-8 py-3 rounded-full bg-gradient-to-r from-[#C81E32] to-[#DC2626] border-2 border-[#F3C969] text-white font-display font-bold text-lg shadow-xl shadow-black/50 active:scale-95 transition-transform"
            >
              {t.games.startRecordingBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
