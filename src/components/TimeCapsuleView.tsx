import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bell, Calendar, Camera, Download, Lock, LockOpen, Play, RefreshCw, ShieldAlert, Square, X } from 'lucide-react';
import { Translations } from '../i18n';
import { getLanguageMeta } from '../i18n/languages';
import { Language, RecordingResult, StoredMemory } from '../types';
import { computeCountdown, pad2 } from '../lib/clock';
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
import { downloadBlob, updateMemory } from '../lib/storage';
import { CameraPermissionGate } from './CameraPermissionGate';
import { FestiveMascot } from './FestiveArt';
import { VideoReviewView } from './VideoReviewView';

interface TimeCapsuleViewProps {
  t: Translations;
  lang: Language;
  capsules: StoredMemory[];
  onClose: () => void;
  onMemorySaved: () => void;
}

const CANVAS_W = 1080;
const CANVAS_H = 1920;

export function TimeCapsuleView({
  t,
  lang,
  capsules,
  onClose,
  onMemorySaved,
}: TimeCapsuleViewProps) {
  const [stage, setStage] = useState<'hub' | 'create' | 'permission' | 'camera' | 'review'>('hub');
  const [capsuleName, setCapsuleName] = useState<string>('');
  const [recipient, setRecipient] = useState<string>('');
  const [unlockDate, setUnlockDate] = useState<string>('2027-12-31');
  const [notifGranted, setNotifGranted] = useState<boolean>(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );
  const [playingCapsule, setPlayingCapsule] = useState<StoredMemory | null>(null);
  const [playingUrl, setPlayingUrl] = useState<string>('');
  const [, setTick] = useState<number>(0);

  // Camera state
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
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const facingRef = useRef<FacingMode>(facingMode);
  const zoomRef = useRef<CameraFramingScale>(zoomScale);
  facingRef.current = facingMode;
  zoomRef.current = zoomScale;

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!playingCapsule) {
      setPlayingUrl('');
      return;
    }
    const url = URL.createObjectURL(playingCapsule.blob);
    setPlayingUrl(url);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlayingCapsule(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      URL.revokeObjectURL(url);
    };
  }, [playingCapsule]);

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const perm = await Notification.requestPermission();
      setNotifGranted(perm === 'granted');
      if (perm === 'granted') {
        new Notification(t.timeCapsule.notificationTitle, {
          body: t.timeCapsule.notificationReady,
        });
      }
    } catch {
      // Ignored
    }
  };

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
      wakeLockRef.current = await acquireWakeLock();
      if (canvasRef.current) {
        const ok = recorderRef.current.start(canvasRef.current, streamRef.current);
        if (ok) setIsRecording(true);
      }
    } else {
      if (canvasRef.current) recorderRef.current.captureMidThumbnail(canvasRef.current);
      const res = await recorderRef.current.stop();
      setIsRecording(false);
      if (wakeLockRef.current) wakeLockRef.current.release().catch(() => {});
      if (res) {
        setRecordingResult(res);
        setStage('review');
      }
    }
  };

  useEffect(() => {
    return () => {
      stopStreamTracks(streamRef.current);
      if (wakeLockRef.current) wakeLockRef.current.release().catch(() => {});
      if (recorderRef.current.active) recorderRef.current.stop().catch(() => {});
    };
  }, []);

  // Re-attach active MediaStream whenever the camera <video> mounts
  useEffect(() => {
    if (stage !== 'camera') return;
    const videoEl = videoRef.current;
    const stream = streamRef.current;
    if (videoEl && stream && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
      videoEl.play().catch(() => {});
    }
  }, [stage]);

  useEffect(() => {
    if (stage !== 'camera') return;
    let rafId = 0;

    const safeDateLabel = unlockDate || '2027-12-31';

    const renderLoop = (now: number) => {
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
          drawNewYearCameraShimmer(ctx, CANVAS_W, CANVAS_H, now);

          drawCleanOverlayText(
            ctx,
            `${t.timeCapsule.title} · ${safeDateLabel}`,
            CANVAS_W / 2,
            CANVAS_H * 0.115,
            CANVAS_W * 0.85,
            46,
            '500 36px "Rubik", "Plus Jakarta Sans", sans-serif',
            '#F5DFA6'
          );

          if (capsuleName.trim()) {
            drawCleanOverlayText(
              ctx,
              capsuleName.trim(),
              CANVAS_W / 2,
              CANVAS_H * 0.175,
              CANVAS_W * 0.86,
              64,
              '700 54px "Rubik", "Plus Jakarta Sans", sans-serif',
              '#FFFFFF'
            );
          }
        }
      }
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [capsuleName, stage, t.timeCapsule.title, unlockDate]);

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
        onClose={() => setStage('create')}
      />
    );
  }

  if (stage === 'review' && recordingResult) {
    const safeDate = unlockDate || '2027-12-31';
    const parsedTs = new Date(`${safeDate}T00:00:00`).getTime();
    const unlockTs = Number.isNaN(parsedTs) ? new Date('2027-12-31T00:00:00').getTime() : parsedTs;
    const finalTitle = capsuleName.trim() || `${t.timeCapsule.title} ${safeDate}`;
    return (
      <VideoReviewView
        t={t}
        recording={recordingResult}
        title={finalTitle}
        subtitle={recipient.trim() || undefined}
        category="capsule"
        unlockAt={unlockTs}
        recipient={recipient.trim() || undefined}
        onPlayAgain={() => {
          setRecordingResult(null);
          setStage('camera');
        }}
        onClose={() => {
          setRecordingResult(null);
          setStage('hub');
        }}
        onMemorySaved={async () => {
          onMemorySaved();
        }}
      />
    );
  }

  if (stage === 'camera') {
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

          <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pt-safe">
            <button
              type="button"
              onClick={() => {
                if (recorderRef.current.active) {
                  recorderRef.current.stop().catch(() => {});
                }
                setIsRecording(false);
                if (wakeLockRef.current) wakeLockRef.current.release().catch(() => {});
                setStage('create');
              }}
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

  if (stage === 'create') {
    return (
      <div className="min-h-screen bg-[#F8F5EE] text-[#141926] flex flex-col animate-view-enter">
        <header className="relative overflow-hidden pattern-stripes-green text-white banner-header-depth">
          <div className="max-w-xl mx-auto px-5 sm:px-8 pt-safe pb-7">
            <button
              type="button"
              onClick={() => setStage('hub')}
              className="min-h-[44px] -ms-2 px-2 flex items-center gap-1.5 font-bold text-sm text-white hover:opacity-80 active:scale-95 transition-all"
            >
              <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
              <span>{t.timeCapsule.title}</span>
            </button>
            <div className="mt-3 flex items-end justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h1 className="font-display text-2xl sm:text-3xl font-black uppercase leading-none break-words drop-shadow-[0_2px_8px_rgba(20,25,38,0.16)]">
                  {t.timeCapsule.createNew}
                </h1>
                <p className="mt-2 text-sm text-white/90 font-medium">{t.timeCapsule.subtitle}</p>
              </div>
              <div className="shrink-0 -mb-9 -me-2 pointer-events-none">
                <FestiveMascot kind="tree" className="w-20 h-20 sm:w-28 sm:h-28" />
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-xl mx-auto px-5 sm:px-8 py-7 pb-36 space-y-5">
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#767E8F] mb-2">
              {t.timeCapsule.capsuleName}
            </label>
            <input
              type="text"
              value={capsuleName}
              onChange={(e) => setCapsuleName(e.target.value)}
              placeholder={t.timeCapsule.capsuleNamePlaceholder}
              className="surface-card w-full min-h-[50px] px-4 rounded-2xl text-[#141926] placeholder:text-[#98A0AE] focus:outline-none focus:border-[#C81D34] transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#767E8F] mb-2">
              {t.timeCapsule.recipientLabel}
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder={t.timeCapsule.recipientPlaceholder}
              className="surface-card w-full min-h-[50px] px-4 rounded-2xl text-[#141926] placeholder:text-[#98A0AE] focus:outline-none focus:border-[#C81D34] transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#767E8F] mb-2">
              {t.timeCapsule.unlockDateLabel}
            </label>
            <input
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={unlockDate}
              onChange={(e) => setUnlockDate(e.target.value || '2027-12-31')}
              className="surface-card w-full min-h-[50px] px-4 rounded-2xl text-[#141926] focus:outline-none focus:border-[#C81D34] transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={requestNotificationPermission}
            className="surface-card w-full min-h-[52px] px-4 py-3 rounded-2xl flex items-center justify-between text-sm font-semibold hover:border-[#CFC7B7] transition-colors"
          >
            <span className="flex items-center gap-2.5 text-[#141926]">
              <Bell className="w-4 h-4 text-[#C81D34]" />
              <span>{notifGranted ? t.timeCapsule.reminderEnabled : t.timeCapsule.enableReminder}</span>
            </span>
            <span className="text-xs font-extrabold text-[#0F7E4E] inline-block rtl:rotate-180">{notifGranted ? '✓' : '→'}</span>
          </button>

          <div className="surface-card p-4 rounded-2xl flex items-start gap-3">
            <ShieldAlert className="w-4 h-4 text-[#C81D34] shrink-0 mt-0.5" />
            <p className="text-xs text-[#5C6475] leading-relaxed">
              {t.timeCapsule.lockDisclaimer}
            </p>
          </div>
        </main>

        <div className="fixed bottom-0 left-0 right-0 z-20 p-4 pb-safe bg-gradient-to-t from-[#F8F5EE] via-[#F8F5EE]/95 to-transparent">
          <div className="max-w-xl mx-auto">
            <button
              type="button"
              onClick={() => startCamera(facingMode)}
              className="w-full min-h-[56px] px-6 py-3.5 rounded-2xl btn-primary-festive font-display font-extrabold text-base flex items-center justify-center gap-2.5"
            >
              <Camera className="w-5 h-5 text-[#F5C833]" />
              <span>{t.timeCapsule.recordMessage}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#141926] flex flex-col animate-view-enter">
      <header className="relative overflow-hidden pattern-stripes-frost text-white banner-header-depth">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-safe pb-8">
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] -ms-2 px-2 flex items-center gap-1.5 font-bold text-sm text-white hover:opacity-80 active:scale-95 transition-all"
            >
              <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
              <span>{t.nav.home}</span>
            </button>
            <button
              type="button"
              onClick={() => setStage('create')}
              className="min-h-[40px] px-4 rounded-xl bg-white text-[#141926] text-xs font-display font-extrabold shadow-[0_6px_16px_rgba(20,25,38,0.16)] hover:bg-[#FFFDF8] active:scale-95 transition-all whitespace-nowrap"
            >
              {t.timeCapsule.createNew}
            </button>
          </div>

          <div className="mt-4 flex items-end justify-between gap-4">
            <div className="min-w-0 flex-1 max-w-md pb-1">
              <h1 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[0.95] break-words drop-shadow-[0_2px_10px_rgba(20,25,38,0.18)]">
                {t.timeCapsule.title}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-white/90 font-medium leading-snug">
                {t.timeCapsule.subtitle}
              </p>
            </div>
            <div className="shrink-0 -mb-10 -me-2 pointer-events-none">
              <FestiveMascot kind="tree" className="w-24 h-24 sm:w-36 sm:h-36" />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 py-7 pb-24">
        <div className="surface-card p-4 rounded-2xl flex items-start gap-3 max-w-2xl">
          <ShieldAlert className="w-4 h-4 text-[#C81D34] shrink-0 mt-0.5" />
          <p className="text-xs text-[#5C6475] leading-relaxed">{t.timeCapsule.lockDisclaimer}</p>
        </div>

        {capsules.length === 0 ? (
          <div className="mt-8 py-14 px-6 text-center surface-card rounded-3xl">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#FFF3F4] border border-[#F5D6DA] flex items-center justify-center">
              <Lock className="w-8 h-8 text-[#C81D34]" />
            </div>
            <p className="text-base font-semibold text-[#4B5568]">{t.timeCapsule.emptyState}</p>
            <button
              type="button"
              onClick={() => setStage('create')}
              className="mt-6 min-h-[50px] px-7 rounded-2xl btn-ink-tactile text-sm font-display font-extrabold"
            >
              {t.timeCapsule.createNew}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {capsules.map((cap) => {
              const unlockTs = cap.unlockAt || Date.now();
              const cd = computeCountdown(unlockTs);
              const isOpen = cd.isMidnightReached || cap.unlockedEarly;
              return (
                <div
                  key={cap.id}
                  className="surface-card p-5 rounded-3xl flex flex-col justify-between gap-5 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5C6475] font-semibold">
                      <span className="flex items-center gap-1.5 text-[#141926]">
                        {isOpen ? (
                          <LockOpen className="w-3.5 h-3.5 text-[#0F7E4E]" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-[#C81D34]" />
                        )}
                        <span>{isOpen ? t.timeCapsule.readyToOpen : t.timeCapsule.lockedUntil}</span>
                      </span>
                      <span className="font-mono tabular-nums flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(unlockTs).toLocaleDateString(getLanguageMeta(lang).locale)}
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-xl font-extrabold text-[#141926] break-words">
                      {cap.title}
                    </h2>
                    {cap.recipient && (
                      <p className="mt-1 text-xs text-[#5C6475] font-medium">{cap.recipient}</p>
                    )}

                    {!isOpen && (
                      <div className="mt-4 font-mono text-2xl font-extrabold text-[#C81D34] tabular-nums">
                        {cd.days}{getLanguageMeta(lang).dayUnitShort} : {pad2(cd.hours)} : {pad2(cd.minutes)}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-3.5 border-t border-[#EFEAE0]">
                    {isOpen ? (
                      <button
                        type="button"
                        onClick={() => setPlayingCapsule(cap)}
                        className="flex-1 min-h-[44px] px-4 rounded-xl btn-primary-festive text-xs font-display font-extrabold flex items-center justify-center gap-1.5"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>{t.timeCapsule.openCapsule}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          await updateMemory(cap.id, { unlockedEarly: true });
                          onMemorySaved();
                          setPlayingCapsule(cap);
                        }}
                        className="flex-1 min-h-[44px] px-4 rounded-xl btn-ink-tactile text-xs font-bold"
                      >
                        {t.timeCapsule.unlockEarly}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => downloadBlob(cap.blob, cap.title, cap.mimeType)}
                      aria-label={t.timeCapsule.exportVideo}
                      className="min-w-[44px] min-h-[44px] rounded-xl bg-[#F8F5EE] border border-[#E6DFD1] flex items-center justify-center text-[#141926] hover:border-[#C81D34] hover:text-[#C81D34] transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Capsule Playback Modal */}
      {playingCapsule && playingUrl && (
        <div
          className="fixed inset-0 z-50 bg-[#0A0D14]/92 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPlayingCapsule(null)}
        >
          <button
            type="button"
            onClick={() => setPlayingCapsule(null)}
            aria-label={t.camera.close}
            className="fixed top-5 end-5 z-10 min-w-[44px] min-h-[44px] rounded-full bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div
            className="w-full max-w-sm max-h-[82dvh] aspect-[9/16] rounded-3xl overflow-hidden bg-black shadow-2xl ring-1 ring-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <video src={playingUrl} controls autoPlay playsInline className="w-full h-full object-contain bg-black" />
          </div>
        </div>
      )}
    </div>
  );
}
