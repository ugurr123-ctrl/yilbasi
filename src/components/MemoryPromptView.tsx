import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Check, RefreshCw, Square, X } from 'lucide-react';
import { Translations } from '../i18n';
import { MemoryPromptCategoryId, RecordingResult } from '../types';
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
import { playSoftTick } from '../lib/audio';
import { CameraPermissionGate } from './CameraPermissionGate';
import { FestiveMascot } from './FestiveArt';
import { VideoReviewView } from './VideoReviewView';

interface MemoryPromptViewProps {
  t: Translations;
  initialCategory?: MemoryPromptCategoryId;
  onClose: () => void;
  onMemorySaved: () => void;
}

const CANVAS_W = 1080;
const CANVAS_H = 1920;

const CATEGORY_ORDER: MemoryPromptCategoryId[] = ['farewell', 'hopes', 'friends', 'couples'];

export function MemoryPromptView({
  t,
  initialCategory,
  onClose,
  onMemorySaved,
}: MemoryPromptViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<MemoryPromptCategoryId>(
    initialCategory || 'farewell'
  );
  const [stage, setStage] = useState<'setup' | 'permission' | 'camera' | 'review'>('setup');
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
  const promptIndexRef = useRef<number>(0);
  const isRecordingRef = useRef<boolean>(isRecording);

  facingRef.current = facingMode;
  zoomRef.current = zoomScale;
  isRecordingRef.current = isRecording;

  const activeCategoryData = t.memoryPrompts.categories[selectedCategory];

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
      promptIndexRef.current = 0;
      setStage('camera');
    } else {
      setPermStatus('denied');
      setStage('permission');
    }
  }, []);

  const handleUsePreview = () => {
    setPreviewCanvasMode(true);
    promptIndexRef.current = 0;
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

  const finishRecording = useCallback(async () => {
    if (wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
      wakeLockRef.current = null;
    }
    if (recorderRef.current.active) {
      if (canvasRef.current) recorderRef.current.captureMidThumbnail(canvasRef.current);
      const res = await recorderRef.current.stop();
      setIsRecording(false);
      if (res) {
        setRecordingResult(res);
        setStage('review');
      }
    }
  }, []);

  const toggleRecording = async () => {
    if (!isRecording) {
      promptIndexRef.current = 0;
      wakeLockRef.current = await acquireWakeLock();
      playSoftTick(true);
      if (canvasRef.current) {
        const ok = recorderRef.current.start(canvasRef.current, streamRef.current);
        if (ok) setIsRecording(true);
      }
    } else {
      await finishRecording();
    }
  };

  const advancePrompt = () => {
    const prompts = activeCategoryData.prompts;
    if (promptIndexRef.current + 1 < prompts.length) {
      promptIndexRef.current += 1;
      playSoftTick(false);
    } else if (isRecording) {
      finishRecording();
    } else {
      promptIndexRef.current = 0;
    }
  };

  useEffect(() => {
    return () => {
      stopStreamTracks(streamRef.current);
      if (wakeLockRef.current) wakeLockRef.current.release().catch(() => {});
      if (recorderRef.current.active) recorderRef.current.stop().catch(() => {});
    };
  }, []);

  // Attach live camera stream to <video> whenever camera stage mounts
  useEffect(() => {
    if (stage !== 'camera') return;
    if (videoRef.current && streamRef.current && videoRef.current.srcObject !== streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [stage]);

  useEffect(() => {
    if (stage !== 'camera') return;
    let rafId = 0;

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

          const prompts = activeCategoryData.prompts;
          const question = prompts[promptIndexRef.current] || '';

          // Pure white prompt directly over live camera, top-center, ZERO boxes
          drawCleanOverlayText(
            ctx,
            activeCategoryData.title,
            CANVAS_W / 2,
            CANVAS_H * 0.115,
            CANVAS_W * 0.85,
            46,
            '500 36px "Rubik", "Plus Jakarta Sans", sans-serif',
            'rgba(245, 223, 166, 0.92)'
          );

          drawCleanOverlayText(
            ctx,
            question,
            CANVAS_W / 2,
            CANVAS_H * 0.195,
            CANVAS_W * 0.86,
            68,
            '700 54px "Rubik", "Plus Jakarta Sans", sans-serif',
            '#FFFFFF'
          );
        }
      }
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [activeCategoryData, stage]);

  if (stage === 'setup') {
    const catPatterns: Record<MemoryPromptCategoryId, string> = {
      farewell: 'pattern-dots-red text-white',
      hopes: 'pattern-dots-green text-white',
      friends: 'pattern-stripes-ginger text-white',
      couples: 'pattern-dots-berry text-white',
    };

    return (
      <div className="min-h-screen bg-[#F8F5EE] text-[#141926] flex flex-col animate-view-enter">
        <header className="relative overflow-hidden pattern-dots-berry text-white banner-header-depth">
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
              <span className="font-mono font-bold text-xs tracking-widest text-[#F5C833]">
                00:00
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3">
              <div className="max-w-md min-w-0 flex-1 pb-1">
                <h1 className="font-display text-2xl sm:text-5xl font-black uppercase tracking-tight leading-[0.98] break-words drop-shadow-[0_2px_10px_rgba(20,25,38,0.18)]">
                  {t.memoryPrompts.title}
                </h1>
                <p className="mt-2.5 text-sm sm:text-base text-white/90 font-medium leading-snug">
                  {t.memoryPrompts.subtitle}
                </p>
              </div>
              <div className="shrink-0 -mb-10 -me-2 pointer-events-none">
                <FestiveMascot kind="star" className="w-24 h-24 sm:w-36 sm:h-36" />
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-2xl mx-auto px-5 sm:px-8 py-7 pb-36 space-y-6">
          <div className="grid grid-cols-2 gap-3.5">
            {CATEGORY_ORDER.map((catId) => {
              const cat = t.memoryPrompts.categories[catId];
              const active = selectedCategory === catId;
              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => setSelectedCategory(catId)}
                  className={`card-tactile relative overflow-hidden p-4 sm:p-5 rounded-3xl text-start min-h-[144px] flex flex-col justify-between ${
                    catPatterns[catId]
                  } ${active ? 'ring-3 ring-[#141926] ring-offset-2 ring-offset-[#F8F5EE]' : 'opacity-90 hover:opacity-100'}`}
                >
                  {active && (
                    <span className="absolute top-3 end-3 w-7 h-7 rounded-full bg-white text-[#141926] flex items-center justify-center shadow-sm">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </span>
                  )}
                  <div className="pe-7 min-w-0">
                    <h2 className="font-display text-[15px] sm:text-lg font-black uppercase leading-tight break-words [overflow-wrap:anywhere] drop-shadow-[0_1px_6px_rgba(20,25,38,0.16)]">
                      {cat.title}
                    </h2>
                    <p className="mt-1.5 text-xs text-white/90 line-clamp-2 font-medium">
                      {cat.desc}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center justify-center w-8 h-8 rounded-full bg-white text-[#141926] font-display font-black text-xs tabular-nums shadow-xs">
                    {cat.prompts.length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="surface-card p-5 sm:p-6 rounded-3xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#C81D34] mb-3.5">
              {activeCategoryData.title}
            </p>
            <ul className="space-y-3">
              {activeCategoryData.prompts.map((prompt, i) => (
                <li key={i} className="text-sm font-medium text-[#141926] flex items-baseline gap-3">
                  <span className="font-mono text-xs font-extrabold text-[#0F7E4E] tabular-nums">0{i + 1}</span>
                  <span className="leading-snug">{prompt}</span>
                </li>
              ))}
            </ul>
          </div>
        </main>

        <div className="fixed bottom-0 left-0 right-0 p-4 pb-safe bg-gradient-to-t from-[#F8F5EE] via-[#F8F5EE]/95 to-transparent">
          <div className="max-w-2xl mx-auto">
            <button
              type="button"
              onClick={() => startCamera(facingMode)}
              className="w-full min-h-[56px] px-6 py-3.5 rounded-2xl btn-primary-festive font-display font-extrabold text-base tracking-wide flex items-center justify-center gap-2.5"
            >
              <Camera className="w-5 h-5 text-[#F5C833]" />
              <span>{t.memoryPrompts.startSession}</span>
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
        onUsePreview={handleUsePreview}
        onClose={onClose}
      />
    );
  }

  if (stage === 'review' && recordingResult) {
    return (
      <VideoReviewView
        t={t}
        recording={recordingResult}
        title={activeCategoryData.title}
        subtitle={t.memoryPrompts.title}
        category={selectedCategory}
        onPlayAgain={() => {
          setRecordingResult(null);
          promptIndexRef.current = 0;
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
          onClick={advancePrompt}
          className="w-full h-full object-contain block"
        />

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

        <div className="absolute bottom-7 left-0 right-0 z-20 flex flex-col items-center gap-3 pb-safe pointer-events-none">
          {isRecording ? (
            <>
              <p className="text-xs font-medium text-white/85 drop-shadow">
                {t.games.tapToNext}
              </p>
              <button
                type="button"
                onClick={toggleRecording}
                aria-label={t.games.finishBtn}
                className="pointer-events-auto w-16 h-16 rounded-full border-[3px] border-white flex items-center justify-center active:scale-95 transition-transform"
              >
                <Square className="w-6 h-6 fill-white text-white rounded-sm" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={toggleRecording}
              className="pointer-events-auto min-h-[52px] min-w-[190px] px-8 py-3 rounded-full bg-gradient-to-r from-[#C81E32] to-[#DC2626] border-2 border-[#F3C969] text-white font-display font-bold text-lg shadow-xl shadow-black/50 active:scale-95 transition-transform"
            >
              {t.games.startRecordingBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
