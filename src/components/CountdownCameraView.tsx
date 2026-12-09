import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, RefreshCw, Square, Volume2, VolumeX, X } from 'lucide-react';
import { Translations } from '../i18n';
import { getLanguageMeta } from '../i18n/languages';
import { Language, RecordingResult } from '../types';
import {
  computeCountdown,
  getClockVerifiedState,
  getNextNewYearTarget,
  getVerifiedNow,
  pad2,
  syncClockOffset,
} from '../lib/clock';
import {
  acquireWakeLock,
  CAMERA_STAGE_WRAPPER_CLASS,
  CameraFramingScale,
  CompositeVideoRecorder,
  drawCleanOverlayText,
  drawNewYearCameraShimmer,
  drawVideoCover,
  FacingMode,
  requestCameraStream,
  stopStreamTracks,
} from '../lib/cameraEngine';
import { GoldConfettiSystem } from '../lib/confetti';
import { cancelSpeech, playMidnightChime, playSoftTick, speakCountdownNumber, speakWelcomeMidnight } from '../lib/audio';
import { CameraPermissionGate } from './CameraPermissionGate';
import { FestiveMascot } from './FestiveArt';
import { VideoReviewView } from './VideoReviewView';

interface CountdownCameraViewProps {
  t: Translations;
  lang: Language;
  initialMode: 'setup' | 'live';
  initialPreview?: boolean;
  initialVoice?: boolean;
  onClose: () => void;
  onMemorySaved: () => void;
}

const CANVAS_W = 1080;
const CANVAS_H = 1920;

export function CountdownCameraView({
  t,
  lang,
  initialMode,
  initialPreview = false,
  initialVoice = true,
  onClose,
  onMemorySaved,
}: CountdownCameraViewProps) {
  const [stage, setStage] = useState<'setup' | 'permission' | 'camera' | 'review'>(
    initialMode === 'setup' ? 'setup' : 'camera'
  );
  const [previewMode, setPreviewMode] = useState<boolean>(initialPreview);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(initialVoice);
  const [clockVerified, setClockVerified] = useState<boolean>(getClockVerifiedState());
  const [permStatus, setPermStatus] = useState<'prompt' | 'denied'>('prompt');
  const [facingMode, setFacingMode] = useState<FacingMode>('user');
  const [zoomScale, setZoomScale] = useState<CameraFramingScale>(() =>
    window.innerWidth > window.innerHeight ? 0.85 : 1
  );
  const [previewCanvasMode, setPreviewCanvasMode] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingResult, setRecordingResult] = useState<RecordingResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<CompositeVideoRecorder>(new CompositeVideoRecorder());
  const confettiRef = useRef<GoldConfettiSystem>(new GoldConfettiSystem());
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const facingRef = useRef<FacingMode>(facingMode);
  const zoomRef = useRef<CameraFramingScale>(zoomScale);
  const voiceRef = useRef<boolean>(voiceEnabled);
  const targetTimestampRef = useRef<number>(getNextNewYearTarget().targetTimestamp);
  const targetYearRef = useRef<number>(getNextNewYearTarget().targetYear);
  const lastSpokenSecRef = useRef<number>(-1);
  const midnightTriggeredRef = useRef<boolean>(false);
  const secondChangeTimeRef = useRef<number>(0);

  facingRef.current = facingMode;
  zoomRef.current = zoomScale;
  voiceRef.current = voiceEnabled;

  useEffect(() => {
    syncClockOffset().then((res) => setClockVerified(res.verified));
  }, []);

  const setupTargetTime = useCallback((isRehearsal: boolean) => {
    const next = getNextNewYearTarget();
    targetYearRef.current = next.targetYear;
    midnightTriggeredRef.current = false;
    lastSpokenSecRef.current = -1;
    confettiRef.current.stop();

    if (isRehearsal) {
      targetTimestampRef.current = getVerifiedNow() + 15_000;
    } else {
      targetTimestampRef.current = next.targetTimestamp;
    }
  }, []);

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
      setupTargetTime(previewMode);
      wakeLockRef.current = await acquireWakeLock();
      setStage('camera');
    } else {
      setPermStatus('denied');
      setStage('permission');
    }
  }, [previewMode, setupTargetTime]);

  useEffect(() => {
    if (initialMode === 'live') {
      startCamera('user');
    }
  }, [initialMode, startCamera]);

  // Attach live camera stream to <video> whenever camera stage mounts (from setup or after review)
  useEffect(() => {
    if (stage !== 'camera') return;
    if (videoRef.current && streamRef.current && videoRef.current.srcObject !== streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [stage]);

  const handleUsePreviewCanvas = async () => {
    setPreviewCanvasMode(true);
    setupTargetTime(previewMode);
    wakeLockRef.current = await acquireWakeLock();
    setStage('camera');
  };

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

  const toggleRecording = async () => {
    if (!isRecording) {
      // If in rehearsal mode, reset 15s right as recording starts so user captures full 15s -> 00:00 -> confetti!
      if (previewMode) {
        setupTargetTime(true);
      }
      if (canvasRef.current) {
        const started = recorderRef.current.start(canvasRef.current, streamRef.current);
        if (started) {
          setIsRecording(true);
        }
      }
    } else {
      if (canvasRef.current) {
        recorderRef.current.captureMidThumbnail(canvasRef.current);
      }
      const res = await recorderRef.current.stop();
      setIsRecording(false);
      if (res) {
        setRecordingResult(res);
        setStage('review');
      }
    }
  };

  // Safe background save
  useEffect(() => {
    const onVisibility = async () => {
      if (document.hidden && recorderRef.current.active) {
        const res = await recorderRef.current.stop();
        setIsRecording(false);
        if (res) {
          setRecordingResult(res);
          setStage('review');
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    return () => {
      cancelSpeech();
      stopStreamTracks(streamRef.current);
      if (wakeLockRef.current) wakeLockRef.current.release().catch(() => {});
      if (recorderRef.current.active) recorderRef.current.stop().catch(() => {});
    };
  }, []);

  // Main live camera + real-time countdown canvas loop
  useEffect(() => {
    if (stage !== 'camera') return;
    let rafId = 0;

    const renderLoop = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // 1. Live full-bleed 9:16 camera with adjustable framing scale
          drawVideoCover(
            ctx,
            videoRef.current,
            CANVAS_W,
            CANVAS_H,
            facingRef.current === 'user',
            now,
            zoomRef.current
          );
          drawNewYearCameraShimmer(ctx, CANVAS_W, CANVAS_H, now);

          // 2. Drift-free recalculation directly from targetTimestamp every frame
          const cd = computeCountdown(targetTimestampRef.current, getVerifiedNow());
          const year = targetYearRef.current;
          const totalSecLeft = Math.ceil(cd.totalMs / 1000);

          if (cd.isMidnightReached) {
            if (!midnightTriggeredRef.current) {
              midnightTriggeredRef.current = true;
              confettiRef.current.burst(CANVAS_W, CANVAS_H, 200);
              playMidnightChime();
              if (voiceRef.current) {
                speakWelcomeMidnight(year, lang);
              }
            }

            // PURE WHITE + CHAMPAGNE GOLD celebration directly on camera (NO boxes!)
            drawCleanOverlayText(
              ctx,
              t.countdown.welcomeOverlay(year),
              CANVAS_W / 2,
              CANVAS_H * 0.16,
              CANVAS_W * 0.88,
              112,
              '800 96px "Rubik", "Plus Jakarta Sans", sans-serif',
              '#F5DFA6'
            );
            drawCleanOverlayText(
              ctx,
              '00:00',
              CANVAS_W / 2,
              CANVAS_H * 0.25,
              CANVAS_W * 0.7,
              76,
              '700 66px "JetBrains Mono", monospace',
              '#FFFFFF'
            );
          } else if (totalSecLeft <= 10 && totalSecLeft >= 1) {
            // Final 10 seconds animated scale-up (10, 9, 8... 1)
            if (lastSpokenSecRef.current !== totalSecLeft) {
              lastSpokenSecRef.current = totalSecLeft;
              secondChangeTimeRef.current = now;
              playSoftTick(totalSecLeft <= 3);
              if (voiceRef.current) {
                speakCountdownNumber(totalSecLeft, lang);
              }
            }

            const sinceTick = Math.min(1, (now - secondChangeTimeRef.current) / 380);
            // Smooth spring-out scale from 0.72 -> 1.12 -> 1.0
            const scale = 0.78 + Math.sin(sinceTick * Math.PI * 0.65) * 0.32;

            drawCleanOverlayText(
              ctx,
              t.countdown.overlayHeader(year),
              CANVAS_W / 2,
              CANVAS_H * 0.115,
              CANVAS_W * 0.86,
              48,
              '600 40px "Rubik", "Plus Jakarta Sans", sans-serif',
              'rgba(255,255,255,0.92)'
            );

            ctx.save();
            ctx.translate(CANVAS_W / 2, CANVAS_H * 0.22);
            ctx.scale(scale, scale);
            drawCleanOverlayText(
              ctx,
              String(totalSecLeft),
              0,
              0,
              400,
              240,
              '800 225px "Rubik", "Plus Jakarta Sans", sans-serif',
              '#FFFFFF'
            );
            ctx.restore();
          } else {
            // Standard clean white upper-center countdown (NO boxes, NO REC!)
            drawCleanOverlayText(
              ctx,
              t.countdown.overlayHeader(year),
              CANVAS_W / 2,
              CANVAS_H * 0.115,
              CANVAS_W * 0.86,
              48,
              '600 42px "Rubik", "Plus Jakarta Sans", sans-serif',
              'rgba(255,255,255,0.94)'
            );

            const formatted =
              cd.days > 0
                ? `${cd.days}${getLanguageMeta(lang).dayUnitShort} ${pad2(cd.hours)}:${pad2(cd.minutes)}:${pad2(cd.seconds)}`
                : `${pad2(cd.hours)}:${pad2(cd.minutes)}:${pad2(cd.seconds)}`;

            drawCleanOverlayText(
              ctx,
              formatted,
              CANVAS_W / 2,
              CANVAS_H * 0.18,
              CANVAS_W * 0.9,
              96,
              '700 84px "JetBrains Mono", monospace',
              '#FFFFFF'
            );
          }

          // Confetti layer rendered directly into video frame!
          confettiRef.current.render(ctx, CANVAS_W, CANVAS_H);
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [lang, stage, t.countdown]);

  if (stage === 'setup') {
    const { targetYear } = getNextNewYearTarget();
    return (
      <div className="min-h-screen bg-[#F8F5EE] text-[#141926] flex flex-col animate-view-enter">
        {/* Patterned Christmas Crimson Top Banner */}
        <header className="relative overflow-hidden pattern-dots-red text-white banner-header-depth">
          <div className="max-w-2xl mx-auto px-5 sm:px-8 pt-safe pb-8">
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] -ms-2 px-2 flex items-center gap-1.5 font-bold text-sm text-white hover:opacity-80 active:scale-95 transition-all"
              >
                <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
                <span>{t.nav.home}</span>
              </button>
              <span className="font-mono font-bold text-[11px] tracking-wider text-[#F5C833]">
                {clockVerified ? t.countdown.clockSynced : t.countdown.clockLocal}
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3">
              <div className="max-w-md min-w-0 flex-1 pb-1">
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#F5C833]">
                  {t.countdown.targetLabel(targetYear)}
                </p>
                <h1 className="mt-1.5 font-display text-2xl sm:text-5xl font-black uppercase tracking-tight leading-[0.98] break-words text-balance drop-shadow-[0_2px_10px_rgba(20,25,38,0.18)]">
                  {t.countdown.setupTitle}
                </h1>
                <p className="mt-2.5 text-sm text-white/90 font-medium leading-snug">
                  {t.countdown.setupDesc}
                </p>
              </div>
              <div className="shrink-0 -mb-10 -me-2 pointer-events-none">
                <FestiveMascot kind="clock" className="w-24 h-24 sm:w-36 sm:h-36" />
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-2xl mx-auto px-5 sm:px-8 py-7 pb-36 space-y-6">
          <section className="space-y-2.5">
            <p className="text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#767E8F]">
              {t.countdown.modeHeading}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPreviewMode(false)}
                className={`p-5 rounded-2xl border text-start transition-all active:scale-[0.98] ${
                  !previewMode
                    ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                    : 'surface-card text-[#141926] hover:border-[#CFC7B7]'
                }`}
              >
                <div className="font-display text-base font-extrabold">
                  {t.countdown.modeReal}
                </div>
                <p className={`mt-1 text-xs ${!previewMode ? 'text-white/80' : 'text-[#5C6475]'}`}>
                  {t.countdown.targetDateShort(targetYear)}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPreviewMode(true)}
                className={`p-5 rounded-2xl border text-start transition-all active:scale-[0.98] ${
                  previewMode
                    ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                    : 'surface-card text-[#141926] hover:border-[#CFC7B7]'
                }`}
              >
                <div className="font-display text-base font-extrabold">
                  {t.countdown.modePreview}
                </div>
                <p className={`mt-1 text-xs ${previewMode ? 'text-white/80' : 'text-[#5C6475]'}`}>
                  {t.countdown.modePreviewDesc}
                </p>
              </button>
            </div>
          </section>

          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className="surface-card w-full p-5 rounded-2xl flex items-center justify-between gap-4 text-start hover:border-[#CFC7B7] transition-colors"
          >
            <div>
              <div className="text-sm font-bold text-[#141926]">{t.countdown.voiceLabel}</div>
              <div className="mt-0.5 text-xs text-[#5C6475]">{t.countdown.voiceDesc}</div>
            </div>
            <div
              dir="ltr"
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                voiceEnabled ? 'bg-[#0F7E4E]' : 'bg-[#D8D2C5]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  voiceEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
          </button>
        </main>

        <div className="fixed bottom-0 left-0 right-0 p-4 pb-safe bg-gradient-to-t from-[#F8F5EE] via-[#F8F5EE]/95 to-transparent">
          <div className="max-w-2xl mx-auto">
            <button
              type="button"
              onClick={() => startCamera(facingMode)}
              className="w-full min-h-[56px] px-6 py-3.5 rounded-2xl btn-primary-festive font-display font-extrabold text-base tracking-wide flex items-center justify-center gap-2.5"
            >
              <Camera className="w-5 h-5 text-[#F5C833]" />
              <span>{t.countdown.openCamera}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'permission') {
    return (
      <CameraPermissionGate
        t={t}
        status={permStatus}
        onRequest={() => startCamera(facingMode)}
        onUsePreview={handleUsePreviewCanvas}
        onClose={onClose}
      />
    );
  }

  if (stage === 'review' && recordingResult) {
    const { targetYear } = getNextNewYearTarget();
    return (
      <VideoReviewView
        t={t}
        recording={recordingResult}
        title={t.countdown.reviewTitle(targetYear)}
        subtitle="00:00"
        category="countdown"
        onPlayAgain={() => {
          setRecordingResult(null);
          setupTargetTime(previewMode);
          setStage('camera');
        }}
        onClose={onClose}
        onMemorySaved={onMemorySaved}
      />
    );
  }

  const cycleZoomScale = () => {
    const steps: CameraFramingScale[] = [0.85, 1, 1.2];
    setZoomScale((prev) => steps[(steps.indexOf(prev) + 1) % steps.length]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#09090B] flex items-center justify-center select-none overflow-hidden">
      <video ref={videoRef} playsInline muted className="hidden" />

      <div dir="ltr" className={CAMERA_STAGE_WRAPPER_CLASS}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="w-full h-full object-contain block"
        />

        {/* Minimal top-corner controls (never recorded onto canvas) */}
        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pt-safe">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.camera.close}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white drop-shadow-md hover:opacity-80"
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
              onClick={() => {
                setVoiceEnabled((v) => {
                  if (v) cancelSpeech();
                  return !v;
                });
              }}
              aria-label={t.countdown.voiceLabel}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white drop-shadow-md hover:opacity-80"
            >
              {voiceEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6 opacity-60" />}
            </button>
            <button
              type="button"
              onClick={handleFlipCamera}
              aria-label={t.camera.flipCamera}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white drop-shadow-md hover:opacity-80"
            >
              <RefreshCw className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Minimal bottom Hazırım / stop trigger — NO REC label, NO timer */}
        <div className="absolute bottom-7 left-0 right-0 z-20 flex flex-col items-center pb-safe">
          {isRecording ? (
            <button
              type="button"
              onClick={toggleRecording}
              aria-label={t.games.finishBtn}
              className="w-16 h-16 rounded-full border-[3px] border-white flex items-center justify-center active:scale-95 transition-transform"
            >
              <Square className="w-6 h-6 fill-white text-white rounded-sm" />
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleRecording}
              className="min-h-[52px] min-w-[190px] px-8 py-3 rounded-full bg-gradient-to-r from-[#C81E32] to-[#DC2626] border-2 border-[#F3C969] text-white font-display font-bold text-lg shadow-xl shadow-black/50 active:scale-95 transition-transform"
            >
              {t.games.startRecordingBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
