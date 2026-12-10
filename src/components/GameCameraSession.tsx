import { useCallback, useEffect, useRef, useState } from 'react';
import { Gift, RefreshCw, Sparkles, Square, X } from 'lucide-react';
import { buildGameDeck, GamePromptCard, getGameById } from '../data/games';
import { drawCountryFlag } from '../data/gameFlags';
import { Translations } from '../i18n';
import { GameId, GameSessionConfig, Language, RecordingResult } from '../types';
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
import {
  drawLieDetectorScan,
  drawSparklerBomb,
  drawVoiceJumpTrack,
  VoiceJumpState,
} from '../lib/viralGameRenderers';
import { GoldConfettiSystem } from '../lib/confetti';
import { playMidnightChime, playSoftTick } from '../lib/audio';
import { checkStorageHealth } from '../lib/storage';
import { CameraPermissionGate } from './CameraPermissionGate';
import { VideoReviewView } from './VideoReviewView';

interface GameCameraSessionProps {
  t: Translations;
  lang: Language;
  gameId: GameId;
  config: GameSessionConfig;
  onClose: () => void;
  onMemorySaved: () => void;
}

type SessionPhase =
  | 'permission'
  | 'poison-setup-p1'
  | 'poison-setup-p2'
  | 'ready'
  | 'countdown'
  | 'playing'
  | 'finale'
  | 'review';

const CANVAS_W = 1080;
const CANVAS_H = 1920;
const ZOOM_STEPS: CameraFramingScale[] = [0.85, 1, 1.2];

function drawGoldNewYearGift(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  state: 'closed' | 'safe' | 'boom'
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;

  if (state === 'boom') {
    // Festive dramatic starburst for poisoned gift
    ctx.fillStyle = '#F5DFA6';
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.56);
      ctx.lineTo(size * 0.1, -size * 0.12);
      ctx.lineTo(0, 0);
      ctx.lineTo(-size * 0.1, -size * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (state === 'safe') {
    // Soft golden 4-point sparkle indicating safe opened gift
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = '#F5DFA6';
    const r = size * 0.32;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
    ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
    ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
    ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  // Festive crimson-red velvet & gold-ribbon New Year gift box
  const box = size * 0.68;
  const half = box / 2;
  ctx.fillStyle = 'rgba(185, 28, 44, 0.92)';
  ctx.strokeStyle = '#F3C969';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-half, -half * 0.72, box, box * 0.86, 12);
  ctx.fill();
  ctx.stroke();

  // Lid (deep emerald green festive accent)
  ctx.fillStyle = 'rgba(21, 128, 61, 0.95)';
  ctx.beginPath();
  ctx.roundRect(-half - 5, -half * 0.95, box + 10, box * 0.28, 8);
  ctx.fill();
  ctx.stroke();

  // Vertical gold ribbon
  ctx.fillStyle = '#F3C969';
  ctx.fillRect(-6, -half * 0.95, 12, box * 1.09);

  // Ribbon bow loops on top
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(-13, -half * 1.08, 12, 7, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(13, -half * 1.08, 12, 7, 0.35, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function GameCameraSession({
  t,
  lang,
  gameId,
  config,
  onClose,
  onMemorySaved,
}: GameCameraSessionProps) {
  const game = getGameById(gameId);
  const isPoisonGift = game.interactiveType === 'poison-gift';
  const isBlindRanking = game.interactiveType === 'blind-ranking';
  const isTurnDuel = game.interactiveType === 'turn-duel';
  const isMemoryFlash = game.interactiveType === 'memory-flash';
  const isPredictionRoulette = game.interactiveType === 'prediction-roulette';
  const isStopTimer = game.interactiveType === 'stop-timer';
  const isVoiceJump = game.interactiveType === 'voice-jump';
  const isTruthOrDare = game.interactiveType === 'truth-or-dare';
  const isForeheadGuess = game.interactiveType === 'forehead-guess';
  const isLieDetector = game.interactiveType === 'lie-detector';
  const isWordBomb = game.interactiveType === 'word-bomb';

  const [phase, setPhase] = useState<SessionPhase>(isPoisonGift ? 'poison-setup-p1' : 'ready');
  const [permStatus, setPermStatus] = useState<'prompt' | 'denied'>('prompt');
  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<FacingMode>('user');
  // Auto-pick Wide (0.85x) on landscape desktop webcams so faces aren't overly zoomed in, Normal (1x) on portrait mobile
  const [zoomScale, setZoomScale] = useState<CameraFramingScale>(() =>
    window.innerWidth > window.innerHeight ? 0.85 : 1
  );
  const [nyeShimmer, setNyeShimmer] = useState<boolean>(true);
  const [previewFallback, setPreviewFallback] = useState<boolean>(false);
  const [lowStorage, setLowStorage] = useState<boolean>(false);
  const [recordingResult, setRecordingResult] = useState<RecordingResult | null>(null);

  // Player roster (uses custom names from GameSetupView when provided)
  const playerNames =
    config.players && config.players.length >= 2
      ? config.players
      : [t.games.defaultPlayer(1), t.games.defaultPlayer(2)];

  const [poisonTraps, setPoisonTraps] = useState<number[]>([]);
  const [openedGifts, setOpenedGifts] = useState<number[]>([]);
  const [poisonBoomIdx, setPoisonBoomIdx] = useState<number | null>(null);
  const [activePlayerIdx, setActivePlayerIdx] = useState<number>(0);

  // Blind Ranking state (slots 0..4)
  const [rankedSlots, setRankedSlots] = useState<(string | null)[]>([null, null, null, null, null]);

  // Refs synced to animation loop
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<CompositeVideoRecorder>(new CompositeVideoRecorder());
  const confettiRef = useRef<GoldConfettiSystem>(new GoldConfettiSystem());
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const deckRef = useRef<GamePromptCard[]>([]);
  const phaseRef = useRef<SessionPhase>(phase);
  const facingRef = useRef<FacingMode>(facingMode);
  const zoomRef = useRef<CameraFramingScale>(zoomScale);
  const shimmerRef = useRef<boolean>(nyeShimmer);
  const countdownValRef = useRef<number>(3);
  const countdownTickMsRef = useRef<number>(0);
  const countdownIntervalRef = useRef<number | null>(null);
  const cardIndexRef = useRef<number>(0);
  const cardStartTimeRef = useRef<number>(0);
  const revealPhaseRef = useRef<boolean>(false);
  const rankedSlotsRef = useRef<(string | null)[]>(rankedSlots);
  const openedGiftsRef = useRef<number[]>(openedGifts);
  const poisonTrapsRef = useRef<number[]>(poisonTraps);
  const poisonBoomRef = useRef<number | null>(poisonBoomIdx);
  const activePlayerIdxRef = useRef<number>(activePlayerIdx);
  const playerNamesRef = useRef<string[]>(playerNames);
  const finaleTimerRef = useRef<number | null>(null);

  // Viral interactive game refs
  const rouletteLockedRef = useRef<boolean>(false);
  const rouletteLockMsRef = useRef<number>(0);
  const rouletteLastIdxRef = useRef<number>(-1);

  const stopFrozenSecRef = useRef<number | null>(null);
  const stopFreezeMsRef = useRef<number>(0);

  const todChoiceRef = useRef<'truth' | 'dare' | null>(null);
  const todChoiceMsRef = useRef<number>(0);

  const foreheadScoreRef = useRef<number>(0);
  const foreheadFeedbackRef = useRef<{ type: 'correct' | 'pass'; untilMs: number } | null>(null);

  const liePhaseRef = useRef<'question' | 'scanning' | 'verdict'>('question');
  const liePhaseMsRef = useRef<number>(0);
  const lieVerdictRef = useRef<boolean>(true);
  const lieLastTickRef = useRef<number>(-1);

  const bombExplodedRef = useRef<boolean>(false);
  const bombExplodeMsRef = useRef<number>(0);
  const bombLastTickMsRef = useRef<number>(0);

  const voiceJumpRef = useRef<VoiceJumpState>({
    playerY: 0,
    velocityY: 0,
    obstacles: [],
    score: 0,
    crashed: false,
    micLevel: 0,
    lastFrameMs: 0,
  });
  const voiceJumpCrashMsRef = useRef<number>(0);
  const voiceJumpNextSpawnRef = useRef<number>(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  phaseRef.current = phase;
  facingRef.current = facingMode;
  zoomRef.current = zoomScale;
  shimmerRef.current = nyeShimmer;
  rankedSlotsRef.current = rankedSlots;
  openedGiftsRef.current = openedGifts;
  poisonTrapsRef.current = poisonTraps;
  poisonBoomRef.current = poisonBoomIdx;
  activePlayerIdxRef.current = activePlayerIdx;
  playerNamesRef.current = playerNames;

  const resetCardInteractiveState = useCallback((now: number) => {
    rouletteLockedRef.current = false;
    rouletteLockMsRef.current = 0;
    rouletteLastIdxRef.current = -1;
    stopFrozenSecRef.current = null;
    stopFreezeMsRef.current = 0;
    todChoiceRef.current = null;
    todChoiceMsRef.current = 0;
    liePhaseRef.current = 'question';
    liePhaseMsRef.current = now;
    lieVerdictRef.current = true;
    lieLastTickRef.current = -1;
    bombExplodedRef.current = false;
    bombExplodeMsRef.current = 0;
    bombLastTickMsRef.current = 0;
  }, []);

  const initDeck = useCallback(() => {
    const now = performance.now();
    deckRef.current = buildGameDeck(gameId, config, lang);
    cardIndexRef.current = 0;
    revealPhaseRef.current = false;
    resetCardInteractiveState(now);
    foreheadScoreRef.current = 0;
    foreheadFeedbackRef.current = null;
    voiceJumpRef.current = {
      playerY: 0,
      velocityY: 0,
      obstacles: [],
      score: 0,
      crashed: false,
      micLevel: 0,
      lastFrameMs: 0,
    };
    voiceJumpCrashMsRef.current = 0;
    voiceJumpNextSpawnRef.current = 0;
    setRankedSlots([null, null, null, null, null]);
    setOpenedGifts([]);
    setPoisonTraps([]);
    setPoisonBoomIdx(null);
    setActivePlayerIdx(0);
    confettiRef.current.stop();
  }, [gameId, config, lang, resetCardInteractiveState]);

  useEffect(() => {
    initDeck();
    checkStorageHealth().then((info) => setLowStorage(info.lowSpace));
  }, [initDeck]);

  const startHardwareCamera = useCallback(async (mode: FacingMode) => {
    stopStreamTracks(streamRef.current);
    const res = await requestCameraStream(mode);
    if (res.stream) {
      streamRef.current = res.stream;
      setPreviewFallback(false);
      setCameraReady(true);
      if (videoRef.current) {
        videoRef.current.srcObject = res.stream;
        videoRef.current.play().catch(() => {});
      }
      setPhase((prev) => (prev === 'permission' ? (isPoisonGift ? 'poison-setup-p1' : 'ready') : prev));
    } else {
      setCameraReady(false);
      setPermStatus('denied');
      setPhase('permission');
    }
  }, [isPoisonGift]);

  // Open camera directly upon entering the game screen!
  useEffect(() => {
    startHardwareCamera('user');
  }, [startHardwareCamera]);

  // Re-attach live hardware stream whenever <video> remounts (e.g. after Review -> Play Again)
  useEffect(() => {
    if (phase === 'permission' || phase === 'review') return;
    if (videoRef.current && streamRef.current && videoRef.current.srcObject !== streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [phase, cameraReady]);

  const handleUsePreviewCanvas = () => {
    setPreviewFallback(true);
    setCameraReady(true);
    setPhase(isPoisonGift ? 'poison-setup-p1' : 'ready');
  };

  const handleFlipCamera = async () => {
    const next: FacingMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    if (!previewFallback) {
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

  const cycleZoomScale = () => {
    setZoomScale((prev) => {
      const idx = ZOOM_STEPS.indexOf(prev);
      return ZOOM_STEPS[(idx + 1) % ZOOM_STEPS.length];
    });
  };

  const finishRecording = useCallback(async () => {
    if (finaleTimerRef.current) {
      window.clearTimeout(finaleTimerRef.current);
      finaleTimerRef.current = null;
    }
    if (wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
      wakeLockRef.current = null;
    }
    if (recorderRef.current.active) {
      if (canvasRef.current) {
        recorderRef.current.captureMidThumbnail(canvasRef.current);
      }
      const result = await recorderRef.current.stop();
      if (result) {
        setRecordingResult(result);
        setPhase('review');
        return;
      }
    }
    onClose();
  }, [onClose]);

  const triggerNewYearFinale = useCallback(() => {
    if (phaseRef.current === 'finale') return;
    setPhase('finale');
    playMidnightChime();
    confettiRef.current.burst(CANVAS_W, CANVAS_H, 130);
    finaleTimerRef.current = window.setTimeout(() => {
      finishRecording();
    }, 2000);
  }, [finishRecording]);

  const advanceCard = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const deck = deckRef.current;
    const currentCard = deck[cardIndexRef.current];
    if (!currentCard) {
      triggerNewYearFinale();
      return;
    }

    if (currentCard.answer && !revealPhaseRef.current && !isMemoryFlash) {
      revealPhaseRef.current = true;
      cardStartTimeRef.current = performance.now();
      playSoftTick(true);
      return;
    }

    revealPhaseRef.current = false;
    const now = performance.now();
    if (cardIndexRef.current + 1 < deck.length) {
      cardIndexRef.current += 1;
      cardStartTimeRef.current = now;
      resetCardInteractiveState(now);
      if (
        isWordBomb ||
        ((isPredictionRoulette || isStopTimer || isTruthOrDare || isLieDetector) &&
          config.mode === 'multi')
      ) {
        const nextIdx = (activePlayerIdxRef.current + 1) % Math.max(1, playerNamesRef.current.length);
        activePlayerIdxRef.current = nextIdx;
        setActivePlayerIdx(nextIdx);
      }
      playSoftTick(false);
    } else {
      triggerNewYearFinale();
    }
  }, [
    config.mode,
    isLieDetector,
    isMemoryFlash,
    isPredictionRoulette,
    isStopTimer,
    isTruthOrDare,
    isWordBomb,
    resetCardInteractiveState,
    triggerNewYearFinale,
  ]);

  const beginCountdownAndRecord = useCallback(async () => {
    if (phaseRef.current !== 'ready') return;
    if (countdownIntervalRef.current) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setPhase('countdown');
    countdownValRef.current = 3;
    countdownTickMsRef.current = performance.now();
    playSoftTick(false);
    wakeLockRef.current = await acquireWakeLock();

    let count = 3;
    countdownIntervalRef.current = window.setInterval(() => {
      if (phaseRef.current !== 'countdown') {
        if (countdownIntervalRef.current) {
          window.clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        return;
      }
      count -= 1;
      if (count > 0) {
        countdownValRef.current = count;
        countdownTickMsRef.current = performance.now();
        playSoftTick(false);
      } else {
        if (countdownIntervalRef.current) {
          window.clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        playSoftTick(true);
        const now = performance.now();
        cardIndexRef.current = 0;
        revealPhaseRef.current = false;
        cardStartTimeRef.current = now;
        resetCardInteractiveState(now);
        voiceJumpRef.current.lastFrameMs = now;
        voiceJumpNextSpawnRef.current = now + 1200;
        setPhase('playing');
        if (canvasRef.current) {
          recorderRef.current.start(canvasRef.current, streamRef.current);
        }
      }
    }, 880);
  }, [resetCardInteractiveState]);

  // Dedicated Web Audio mic amplitude analyser ONLY while playing Voice Jump
  useEffect(() => {
    if (phase !== 'playing' || !isVoiceJump || previewFallback) return;
    const stream = streamRef.current;
    if (!stream || stream.getAudioTracks().length === 0) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    let audioCtx: AudioContext | null = null;
    let source: MediaStreamAudioSourceNode | null = null;
    try {
      audioCtx = new AudioCtx();
      source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.5;
      source.connect(analyser);
      analyserRef.current = analyser;
      audioDataRef.current = new Uint8Array(new ArrayBuffer(analyser.fftSize));
    } catch {
      analyserRef.current = null;
      audioDataRef.current = null;
    }

    return () => {
      analyserRef.current = null;
      audioDataRef.current = null;
      try {
        source?.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
    };
  }, [phase, isVoiceJump, previewFallback, facingMode]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && recorderRef.current.active) {
        finishRecording();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [finishRecording]);

  useEffect(() => {
    return () => {
      if (countdownIntervalRef.current) {
        window.clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      if (finaleTimerRef.current) {
        window.clearTimeout(finaleTimerRef.current);
        finaleTimerRef.current = null;
      }
      stopStreamTracks(streamRef.current);
      if (wakeLockRef.current) wakeLockRef.current.release().catch(() => {});
      if (recorderRef.current.active) recorderRef.current.stop().catch(() => {});
    };
  }, []);

  // Main 30-60 FPS Canvas Compositing Loop
  // STRICTLY enforces the unbreakable camera rule:
  // ONLY live video + pure white/gold New Year typography & required game visuals in upper-center.
  // ZERO boxes, ZERO panels, ZERO REC text, ZERO timer chrome!
  useEffect(() => {
    let rafId = 0;

    const renderFrame = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // 1. Draw properly scaled 9:16 live camera feed
          drawVideoCover(
            ctx,
            videoRef.current,
            CANVAS_W,
            CANVAS_H,
            facingRef.current === 'user',
            now,
            zoomRef.current
          );

          // 2. Optional delicate New Year's Eve champagne starlight perimeter shimmer (never blocks face)
          if (shimmerRef.current) {
            drawNewYearCameraShimmer(ctx, CANVAS_W, CANVAS_H, now);
          }

          const curPhase = phaseRef.current;

          // 3. Animated 3, 2, 1 New Year countdown launch cleanly in upper-center
          if (curPhase === 'countdown') {
            const elapsedTick = Math.min(1, (now - countdownTickMsRef.current) / 420);
            const scale = 0.78 + Math.sin(elapsedTick * Math.PI * 0.65) * 0.28;
            drawCleanOverlayText(
              ctx,
              '00:00 · 2027',
              CANVAS_W / 2,
              CANVAS_H * 0.11,
              CANVAS_W * 0.8,
              44,
              '600 34px "JetBrains Mono", monospace',
              '#F5DFA6'
            );
            ctx.save();
            ctx.translate(CANVAS_W / 2, CANVAS_H * 0.23);
            ctx.scale(scale, scale);
            drawCleanOverlayText(
              ctx,
              String(countdownValRef.current),
              0,
              0,
              400,
              220,
              '800 220px "Rubik", "Plus Jakarta Sans", sans-serif',
              '#FFFFFF'
            );
            ctx.restore();
          }

          // 4. Celebratory New Year Finale Burst
          if (curPhase === 'finale') {
            drawCleanOverlayText(
              ctx,
              t.gameplay.cheers2027,
              CANVAS_W / 2,
              CANVAS_H * 0.17,
              CANVAS_W * 0.86,
              104,
              '800 88px "Rubik", "Plus Jakarta Sans", sans-serif',
              '#F5DFA6'
            );
            const finaleSub = isForeheadGuess
              ? t.gameplay.scoreOf(foreheadScoreRef.current, deckRef.current.length)
              : isVoiceJump
              ? t.gameplay.scoreOnly(voiceJumpRef.current.score)
              : game.title[lang];
            drawCleanOverlayText(
              ctx,
              finaleSub,
              CANVAS_W / 2,
              CANVAS_H * 0.25,
              CANVAS_W * 0.84,
              54,
              '600 44px "Rubik", "Plus Jakarta Sans", sans-serif',
              '#FFFFFF'
            );
          }

          // 5. Active game prompt rendered directly inside the 9:16 recorded video frame
          if (curPhase === 'playing') {
            const card = deckRef.current[cardIndexRef.current];
            const elapsedSec = (now - cardStartTimeRef.current) / 1000;
            const names = playerNamesRef.current;
            const activeName =
              names[activePlayerIdxRef.current % Math.max(1, names.length)] ||
              t.games.defaultPlayer(1);

            const hasCustomTiming =
              isBlindRanking ||
              isPoisonGift ||
              isTurnDuel ||
              isPredictionRoulette ||
              isStopTimer ||
              isVoiceJump ||
              isTruthOrDare ||
              isForeheadGuess ||
              isLieDetector ||
              isWordBomb;

            const effectiveDurationSec =
              gameId === 'catch-rhythm'
                ? config.difficulty === 'easy'
                  ? config.secondsPerQuestion * 1.25
                  : config.difficulty === 'hard'
                  ? Math.max(1.2, config.secondsPerQuestion * 0.72)
                  : config.secondsPerQuestion
                : config.secondsPerQuestion;

            if (card && !hasCustomTiming) {
              if (revealPhaseRef.current) {
                if (elapsedSec >= 1.65) {
                  advanceCard();
                }
              } else if (isMemoryFlash) {
                const totalCycle = config.secondsPerQuestion;
                if (elapsedSec >= totalCycle + 2.2) {
                  advanceCard();
                }
              } else if (elapsedSec >= effectiveDurationSec) {
                advanceCard();
              }
            }

            if (card) {
              if (game.interactiveType === 'this-or-that') {
                drawCleanOverlayText(
                  ctx,
                  card.kicker || '',
                  CANVAS_W / 2,
                  CANVAS_H * 0.11,
                  CANVAS_W * 0.85,
                  48,
                  '500 38px "Rubik", "Plus Jakarta Sans", sans-serif',
                  '#F5DFA6'
                );
                drawCleanOverlayText(
                  ctx,
                  card.leftOption || '',
                  CANVAS_W * 0.26,
                  CANVAS_H * 0.2,
                  CANVAS_W * 0.42,
                  66,
                  '700 58px "Rubik", "Plus Jakarta Sans", sans-serif',
                  '#FFFFFF'
                );
                drawCleanOverlayText(
                  ctx,
                  '✦',
                  CANVAS_W * 0.5,
                  CANVAS_H * 0.2,
                  80,
                  66,
                  '400 44px "Rubik", "Plus Jakarta Sans", sans-serif',
                  '#E8C77B'
                );
                drawCleanOverlayText(
                  ctx,
                  card.rightOption || '',
                  CANVAS_W * 0.74,
                  CANVAS_H * 0.2,
                  CANVAS_W * 0.42,
                  66,
                  '700 58px "Rubik", "Plus Jakarta Sans", sans-serif',
                  '#FFFFFF'
                );
                const remainTot = Math.max(0, Math.ceil(config.secondsPerQuestion - elapsedSec));
                if (remainTot > 0 && remainTot <= 10) {
                  drawCleanOverlayText(
                    ctx,
                    String(remainTot),
                    CANVAS_W / 2,
                    CANVAS_H * 0.29,
                    200,
                    50,
                    '600 42px "JetBrains Mono", monospace',
                    'rgba(245,223,166,0.85)'
                  );
                }
              } else if (isBlindRanking) {
                drawCleanOverlayText(
                  ctx,
                  card.kicker || '',
                  CANVAS_W / 2,
                  CANVAS_H * 0.1,
                  CANVAS_W * 0.86,
                  46,
                  '500 36px "Rubik", "Plus Jakarta Sans", sans-serif',
                  '#F5DFA6'
                );
                const allFilled = rankedSlotsRef.current.every(Boolean);
                drawCleanOverlayText(
                  ctx,
                  allFilled ? t.gameplay.rankingDone : card.headline,
                  CANVAS_W / 2,
                  CANVAS_H * 0.165,
                  CANVAS_W * 0.86,
                  76,
                  '700 66px "Rubik", "Plus Jakarta Sans", sans-serif',
                  allFilled ? '#F5DFA6' : '#FFFFFF'
                );

                rankedSlotsRef.current.forEach((item, idx) => {
                  const rowY = CANVAS_H * (0.31 + idx * 0.058);
                  const label = `${idx + 1}.  ${item || '—'}`;
                  drawCleanOverlayText(
                    ctx,
                    label,
                    76,
                    rowY,
                    CANVAS_W * 0.72,
                    56,
                    item ? '700 44px "Rubik", "Plus Jakarta Sans", sans-serif' : '500 42px "Rubik", "Plus Jakarta Sans", sans-serif',
                    item ? '#FFFFFF' : 'rgba(245,223,166,0.75)',
                    'left'
                  );
                });
              } else if (isPoisonGift) {
                const boom = poisonBoomRef.current !== null;
                const turnLabel = boom
                  ? t.gameplay.poisonOpened(activeName.toUpperCase())
                  : t.gameplay.turnOf(activeName);
                drawCleanOverlayText(
                  ctx,
                  turnLabel,
                  CANVAS_W / 2,
                  CANVAS_H * 0.105,
                  CANVAS_W * 0.86,
                  60,
                  '700 48px "Rubik", "Plus Jakarta Sans", sans-serif',
                  boom ? '#F5DFA6' : '#FFFFFF'
                );

                // Draw custom champagne-gold New Year gift boxes aligned to 3x3 upper band
                const cols = 3;
                const colXs = [0.27, 0.5, 0.73];
                const rowYs = [0.195, 0.275, 0.355];

                for (let i = 0; i < 9; i++) {
                  const col = i % cols;
                  const row = Math.floor(i / cols);
                  const gx = CANVAS_W * colXs[col];
                  const gy = CANVAS_H * rowYs[row];
                  const isOpened = openedGiftsRef.current.includes(i);
                  const isBoom = poisonBoomRef.current === i;
                  drawGoldNewYearGift(
                    ctx,
                    gx,
                    gy,
                    120,
                    isBoom ? 'boom' : isOpened ? 'safe' : 'closed'
                  );
                }
              } else if (isMemoryFlash) {
                const showWords = elapsedSec < 3.5;
                const showReveal = elapsedSec >= config.secondsPerQuestion;
                const kicker = showWords
                  ? t.gameplay.memorizeThese
                  : showReveal
                  ? t.gameplay.correctList
                  : t.gameplay.sayRemembered;

                drawCleanOverlayText(
                  ctx,
                  kicker,
                  CANVAS_W / 2,
                  CANVAS_H * 0.12,
                  CANVAS_W * 0.85,
                  52,
                  '500 42px "Rubik", "Plus Jakarta Sans", sans-serif',
                  '#F5DFA6'
                );

                if (showWords || showReveal) {
                  drawCleanOverlayText(
                    ctx,
                    card.headline,
                    CANVAS_W / 2,
                    CANVAS_H * 0.21,
                    CANVAS_W * 0.86,
                    72,
                    '700 54px "Rubik", "Plus Jakarta Sans", sans-serif',
                    showReveal ? '#F5DFA6' : '#FFFFFF'
                  );
                }
              } else if (isPredictionRoulette) {
                const opts = card.rouletteOptions && card.rouletteOptions.length > 0
                  ? card.rouletteOptions
                  : [card.headline];
                const spinDuration = 2.4;

                if (config.mode === 'multi') {
                  drawCleanOverlayText(
                    ctx,
                    `✦ ${activeName}`,
                    CANVAS_W / 2,
                    CANVAS_H * 0.085,
                    CANVAS_W * 0.84,
                    44,
                    '600 36px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F5DFA6'
                  );
                }

                const qBottom = drawCleanOverlayText(
                  ctx,
                  card.kicker || '',
                  CANVAS_W / 2,
                  CANVAS_H * 0.125,
                  CANVAS_W * 0.86,
                  50,
                  '500 38px "Rubik", "Plus Jakarta Sans", sans-serif',
                  'rgba(255,255,255,0.95)'
                );

                if (!rouletteLockedRef.current && elapsedSec >= spinDuration) {
                  rouletteLockedRef.current = true;
                  rouletteLockMsRef.current = now;
                  playSoftTick(true);
                  confettiRef.current.burst(CANVAS_W, CANVAS_H * 0.35, 42);
                }

                let shownText = card.headline;
                if (!rouletteLockedRef.current) {
                  const progress = Math.min(1, elapsedSec / spinDuration);
                  const easedStep = Math.floor((1 - Math.pow(1 - progress, 2.7)) * 24);
                  if (easedStep !== rouletteLastIdxRef.current) {
                    rouletteLastIdxRef.current = easedStep;
                    playSoftTick(false);
                  }
                  shownText = opts[easedStep % opts.length];
                }

                const len = shownText.length;
                const fontSize = len <= 12 ? 84 : len <= 22 ? 66 : 52;
                const pulse = rouletteLockedRef.current
                  ? 1 + Math.sin((now - rouletteLockMsRef.current) * 0.008) * 0.03
                  : 1;

                ctx.save();
                const textY = qBottom + 54;
                ctx.translate(CANVAS_W / 2, textY);
                ctx.scale(pulse, pulse);
                ctx.translate(-CANVAS_W / 2, -textY);
                const headlineBottom = drawCleanOverlayText(
                  ctx,
                  rouletteLockedRef.current ? `✦ ${shownText} ✦` : shownText,
                  CANVAS_W / 2,
                  textY,
                  CANVAS_W * 0.88,
                  Math.round(fontSize * 1.2),
                  `800 ${fontSize}px "Rubik", "Plus Jakarta Sans", sans-serif`,
                  rouletteLockedRef.current ? '#F5DFA6' : '#FFFFFF'
                );
                ctx.restore();

                if (rouletteLockedRef.current) {
                  const lockedElapsed = (now - rouletteLockMsRef.current) / 1000;
                  const holdSec = Math.max(3, config.secondsPerQuestion);
                  const remain = Math.max(0, Math.ceil(holdSec - lockedElapsed));
                  if (remain > 0) {
                    drawCleanOverlayText(
                      ctx,
                      t.gameplay.forecast2027(remain),
                      CANVAS_W / 2,
                      headlineBottom + 28,
                      CANVAS_W * 0.8,
                      44,
                      '600 34px "JetBrains Mono", monospace',
                      'rgba(245,223,166,0.88)'
                    );
                  }
                  if (lockedElapsed >= holdSec) {
                    advanceCard();
                  }
                }
              } else if (isStopTimer) {
                const targetSec = config.secondsPerQuestion;
                if (config.mode === 'multi') {
                  drawCleanOverlayText(
                    ctx,
                    `✦ ${activeName}`,
                    CANVAS_W / 2,
                    CANVAS_H * 0.085,
                    CANVAS_W * 0.84,
                    44,
                    '600 36px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F5DFA6'
                  );
                }

                drawCleanOverlayText(
                  ctx,
                  card.kicker || '',
                  CANVAS_W / 2,
                  CANVAS_H * 0.13,
                  CANVAS_W * 0.86,
                  52,
                  '600 40px "Rubik", "Plus Jakarta Sans", sans-serif',
                  '#F5DFA6'
                );

                if (stopFrozenSecRef.current === null && elapsedSec >= targetSec + 5) {
                  stopFrozenSecRef.current = elapsedSec;
                  stopFreezeMsRef.current = now;
                  playSoftTick(true);
                }

                if (stopFrozenSecRef.current === null) {
                  const isHiddenHard =
                    config.difficulty === 'hard' && elapsedSec >= targetSec * 0.45;
                  const isGhostMedium =
                    config.difficulty === 'medium' && elapsedSec >= targetSec * 0.6;
                  const displayTime = isHiddenHard ? '??.??' : elapsedSec.toFixed(2);
                  drawCleanOverlayText(
                    ctx,
                    displayTime,
                    CANVAS_W / 2,
                    CANVAS_H * 0.22,
                    CANVAS_W * 0.86,
                    136,
                    '800 128px "JetBrains Mono", monospace',
                    isGhostMedium ? 'rgba(255,255,255,0.28)' : '#FFFFFF'
                  );
                  drawCleanOverlayText(
                    ctx,
                    t.gameplay.tapToStop,
                    CANVAS_W / 2,
                    CANVAS_H * 0.305,
                    CANVAS_W * 0.8,
                    44,
                    '500 34px "Rubik", "Plus Jakarta Sans", sans-serif',
                    'rgba(255,255,255,0.82)'
                  );
                } else {
                  const frozen = stopFrozenSecRef.current;
                  const rawDiff = frozen - targetSec;
                  const absDiff = Math.abs(rawDiff);
                  const signedStr = `${rawDiff >= 0 ? '+' : ''}${rawDiff.toFixed(2)}`;
                  let verdictText = '';
                  let verdictColor = '#F87171';
                  if (absDiff <= 0.08) {
                    verdictText = t.gameplay.bullseye;
                    verdictColor = '#4ADE80';
                  } else if (absDiff <= 0.25) {
                    verdictText = t.gameplay.legendary(signedStr);
                    verdictColor = '#F5DFA6';
                  } else if (absDiff <= 0.6) {
                    verdictText = t.gameplay.soClose(signedStr);
                    verdictColor = '#FFFFFF';
                  } else {
                    verdictText = t.gameplay.offBy(signedStr);
                    verdictColor = '#F87171';
                  }

                  drawCleanOverlayText(
                    ctx,
                    `${frozen.toFixed(2)}s`,
                    CANVAS_W / 2,
                    CANVAS_H * 0.22,
                    CANVAS_W * 0.86,
                    136,
                    '800 124px "JetBrains Mono", monospace',
                    verdictColor
                  );
                  drawCleanOverlayText(
                    ctx,
                    verdictText,
                    CANVAS_W / 2,
                    CANVAS_H * 0.305,
                    CANVAS_W * 0.86,
                    56,
                    '800 48px "Rubik", "Plus Jakarta Sans", sans-serif',
                    verdictColor
                  );

                  if ((now - stopFreezeMsRef.current) / 1000 >= 2.6) {
                    advanceCard();
                  }
                }
              } else if (isVoiceJump) {
                const vj = voiceJumpRef.current;
                const dt = Math.min(0.05, Math.max(0.001, (now - (vj.lastFrameMs || now)) / 1000));
                vj.lastFrameMs = now;

                // Read live microphone amplitude if available
                if (analyserRef.current && audioDataRef.current) {
                  analyserRef.current.getByteTimeDomainData(audioDataRef.current);
                  let sumSq = 0;
                  const buf = audioDataRef.current;
                  for (let i = 0; i < buf.length; i++) {
                    const norm = (buf[i] - 128) / 128;
                    sumSq += norm * norm;
                  }
                  const rms = Math.sqrt(sumSq / buf.length);
                  const level = Math.min(1, rms * 5.2);
                  vj.micLevel = vj.micLevel * 0.62 + level * 0.38;
                  if (vj.micLevel > 0.16 && vj.playerY <= 4 && !vj.crashed) {
                    vj.velocityY = Math.min(1140, 760 + vj.micLevel * 460);
                    playSoftTick(false);
                  }
                } else {
                  vj.micLevel = Math.max(0, vj.micLevel - dt * 2.4);
                }

                const groundY = CANVAS_H * 0.34;
                const playerX = CANVAS_W * 0.24;
                const remainSec = Math.max(0, Math.ceil(config.secondsPerQuestion - elapsedSec));

                if (!vj.crashed) {
                  const gravity = 2350;
                  vj.velocityY -= gravity * dt;
                  vj.playerY += vj.velocityY * dt;
                  if (vj.playerY < 0) {
                    vj.playerY = 0;
                    vj.velocityY = 0;
                  }
                  if (vj.playerY > 300) {
                    vj.playerY = 300;
                    vj.velocityY = Math.min(0, vj.velocityY);
                  }

                  const speed =
                    config.difficulty === 'easy'
                      ? 340
                      : config.difficulty === 'medium'
                      ? 440
                      : 540;
                  const minSpawn =
                    config.difficulty === 'easy'
                      ? 1900
                      : config.difficulty === 'medium'
                      ? 1450
                      : 1120;
                  const maxSpawn =
                    config.difficulty === 'easy'
                      ? 2450
                      : config.difficulty === 'medium'
                      ? 1980
                      : 1580;
                  const minH = config.difficulty === 'easy' ? 70 : config.difficulty === 'medium' ? 82 : 95;
                  const maxH = config.difficulty === 'easy' ? 122 : config.difficulty === 'medium' ? 148 : 172;

                  if (voiceJumpNextSpawnRef.current === 0) {
                    voiceJumpNextSpawnRef.current = now + 1100;
                  }
                  if (now >= voiceJumpNextSpawnRef.current) {
                    vj.obstacles.push({
                      x: CANVAS_W + 50,
                      height: minH + Math.random() * (maxH - minH),
                      passed: false,
                    });
                    voiceJumpNextSpawnRef.current =
                      now + minSpawn + Math.random() * (maxSpawn - minSpawn);
                  }

                  const playerCenterY = groundY - 34 - vj.playerY;
                  for (const obs of vj.obstacles) {
                    obs.x -= speed * dt;
                    if (!obs.passed && obs.x < playerX - 38) {
                      obs.passed = true;
                      vj.score += 1;
                      playSoftTick(true);
                    }
                    // Forgiving circle-vs-rect collision
                    const obsLeft = obs.x - 18;
                    const obsRight = obs.x + 18;
                    const obsTop = groundY - obs.height + 10;
                    const closestX = Math.max(obsLeft, Math.min(playerX, obsRight));
                    const closestY = Math.max(obsTop, Math.min(playerCenterY, groundY));
                    const dx = playerX - closestX;
                    const dy = playerCenterY - closestY;
                    if (dx * dx + dy * dy < 22 * 22) {
                      vj.crashed = true;
                      voiceJumpCrashMsRef.current = now;
                      playMidnightChime();
                    }
                  }
                  vj.obstacles = vj.obstacles.filter((o) => o.x > -80);

                  if (elapsedSec >= config.secondsPerQuestion) {
                    triggerNewYearFinale();
                  }
                } else if ((now - voiceJumpCrashMsRef.current) / 1000 >= 2.0) {
                  triggerNewYearFinale();
                }

                drawVoiceJumpTrack(
                  ctx,
                  CANVAS_W,
                  CANVAS_H,
                  vj,
                  t.gameplay.voiceJumpHint,
                  t.gameplay.voiceJumpCrashed(vj.score),
                  remainSec
                );
              } else if (isTruthOrDare) {
                if (config.mode === 'multi') {
                  drawCleanOverlayText(
                    ctx,
                    `✦ ${activeName}`,
                    CANVAS_W / 2,
                    CANVAS_H * 0.085,
                    CANVAS_W * 0.84,
                    44,
                    '600 36px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F5DFA6'
                  );
                }

                if (todChoiceRef.current === null) {
                  drawCleanOverlayText(
                    ctx,
                    card.kicker || '',
                    CANVAS_W / 2,
                    CANVAS_H * 0.13,
                    CANVAS_W * 0.84,
                    48,
                    '500 38px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F5DFA6'
                  );
                  drawCleanOverlayText(
                    ctx,
                    card.leftOption || t.gameplay.truth,
                    CANVAS_W * 0.26,
                    CANVAS_H * 0.22,
                    CANVAS_W * 0.42,
                    66,
                    '800 54px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#4ADE80'
                  );
                  drawCleanOverlayText(
                    ctx,
                    '✦',
                    CANVAS_W * 0.5,
                    CANVAS_H * 0.22,
                    80,
                    66,
                    '400 44px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#E8C77B'
                  );
                  drawCleanOverlayText(
                    ctx,
                    card.rightOption || t.gameplay.dare,
                    CANVAS_W * 0.74,
                    CANVAS_H * 0.22,
                    CANVAS_W * 0.42,
                    66,
                    '800 54px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F87171'
                  );
                  drawCleanOverlayText(
                    ctx,
                    t.gameplay.tapLeftRight,
                    CANVAS_W / 2,
                    CANVAS_H * 0.295,
                    CANVAS_W * 0.8,
                    44,
                    '500 34px "Rubik", "Plus Jakarta Sans", sans-serif',
                    'rgba(255,255,255,0.82)'
                  );
                } else {
                  const isTruth = todChoiceRef.current === 'truth';
                  const promptText = isTruth ? card.truthText || '' : card.dareText || '';
                  const chosenElapsed = (now - todChoiceMsRef.current) / 1000;
                  const remain = Math.max(0, Math.ceil(config.secondsPerQuestion - chosenElapsed));

                  drawCleanOverlayText(
                    ctx,
                    isTruth ? t.gameplay.truth : t.gameplay.dare,
                    CANVAS_W / 2,
                    CANVAS_H * 0.13,
                    CANVAS_W * 0.84,
                    56,
                    '800 48px "Rubik", "Plus Jakarta Sans", sans-serif',
                    isTruth ? '#4ADE80' : '#F87171'
                  );

                  const fontSize = promptText.length <= 54 ? 50 : 42;
                  const bottomY = drawCleanOverlayText(
                    ctx,
                    promptText,
                    CANVAS_W / 2,
                    CANVAS_H * 0.195,
                    CANVAS_W * 0.86,
                    Math.round(fontSize * 1.24),
                    `700 ${fontSize}px "Rubik", "Plus Jakarta Sans", sans-serif`,
                    '#FFFFFF'
                  );

                  if (remain > 0) {
                    drawCleanOverlayText(
                      ctx,
                      String(remain),
                      CANVAS_W / 2,
                      bottomY + 32,
                      200,
                      50,
                      '600 42px "JetBrains Mono", monospace',
                      'rgba(245,223,166,0.9)'
                    );
                  }
                  if (chosenElapsed >= config.secondsPerQuestion) {
                    advanceCard();
                  }
                }
              } else if (isForeheadGuess) {
                drawCleanOverlayText(
                  ctx,
                  `${cardIndexRef.current + 1}/${deckRef.current.length}  ·  ✓ ${foreheadScoreRef.current}`,
                  CANVAS_W / 2,
                  CANVAS_H * 0.1,
                  CANVAS_W * 0.72,
                  46,
                  '700 36px "JetBrains Mono", monospace',
                  '#4ADE80'
                );

                drawCleanOverlayText(
                  ctx,
                  card.kicker || '',
                  CANVAS_W / 2,
                  CANVAS_H * 0.14,
                  CANVAS_W * 0.86,
                  46,
                  '500 34px "Rubik", "Plus Jakarta Sans", sans-serif',
                  'rgba(245,223,166,0.92)'
                );

                // Keep the word dominant, wrapping at natural spaces where possible.
                // Set a measured floor for long localized compounds without changing the recorded frame.
                const face = '"Rubik", "Plus Jakarta Sans", "Noto Sans Arabic", "Noto Sans JP", "Noto Sans KR", "Noto Sans SC", sans-serif';
                const maxWidth = CANVAS_W * 0.88;
                const label = card.headline.trim();
                const tokens = label.split(/\s+/u);
                const middle = Math.round(tokens.length / 2);
                let fontSize = 154;
                ctx.save();
                for (; fontSize > 92; fontSize -= 4) {
                  ctx.font = `900 ${fontSize}px ${face}`;
                  const width = (s: string) => ctx.measureText(s).width;
                  if (width(label) <= maxWidth ||
                      (middle > 0 && middle < tokens.length && Math.max(width(tokens.slice(0,middle).join(' ')),width(tokens.slice(middle).join(' '))) <= maxWidth)) break;
                }
                ctx.restore();
                const wordStart = CANVAS_H * 0.21;
                const bottomY = drawCleanOverlayText(
                  ctx,
                  label,
                  CANVAS_W / 2,
                  wordStart,
                  maxWidth,
                  Math.round(fontSize * 1.12),
                  `900 ${fontSize}px ${face}`,
                  '#FFF5E1'
                );

                const remain = Math.max(0, Math.ceil(config.secondsPerQuestion - elapsedSec));
                const clockY = Math.max(CANVAS_H * 0.36, bottomY + 28);
                if (remain > 0) {
                  drawCleanOverlayText(
                    ctx,
                    String(remain),
                    CANVAS_W / 2,
                    clockY,
                    200,
                    64,
                    '800 58px "JetBrains Mono", monospace',
                    '#F5DFA6'
                  );
                }

                if (foreheadFeedbackRef.current && now < foreheadFeedbackRef.current.untilMs) {
                  const isOk = foreheadFeedbackRef.current.type === 'correct';
                  drawCleanOverlayText(
                    ctx,
                    isOk ? t.gameplay.correctPlusOne : t.gameplay.passArrow,
                    CANVAS_W / 2,
                    clockY + 80,
                    CANVAS_W * 0.7,
                    52,
                    '800 44px "Rubik", "Plus Jakarta Sans", sans-serif',
                    isOk ? '#4ADE80' : '#F5DFA6'
                  );
                }

                if (elapsedSec >= config.secondsPerQuestion) {
                  foreheadFeedbackRef.current = { type: 'pass', untilMs: now + 600 };
                  advanceCard();
                }
              } else if (isLieDetector) {
                if (config.mode === 'multi') {
                  drawCleanOverlayText(
                    ctx,
                    `✦ ${activeName}`,
                    CANVAS_W / 2,
                    CANVAS_H * 0.085,
                    CANVAS_W * 0.84,
                    44,
                    '600 36px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F5DFA6'
                  );
                }

                const subPhase = liePhaseRef.current;
                if (subPhase === 'question') {
                  drawCleanOverlayText(
                    ctx,
                    card.kicker || '',
                    CANVAS_W / 2,
                    CANVAS_H * 0.13,
                    CANVAS_W * 0.86,
                    46,
                    '500 36px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F5DFA6'
                  );
                  const fontSize = card.headline.length <= 48 ? 52 : 44;
                  const bottomY = drawCleanOverlayText(
                    ctx,
                    card.headline,
                    CANVAS_W / 2,
                    CANVAS_H * 0.195,
                    CANVAS_W * 0.86,
                    Math.round(fontSize * 1.24),
                    `700 ${fontSize}px "Rubik", "Plus Jakarta Sans", sans-serif`,
                    '#FFFFFF'
                  );
                  const remain = Math.max(0, Math.ceil(config.secondsPerQuestion - elapsedSec));
                  if (remain > 0) {
                    drawCleanOverlayText(
                      ctx,
                      String(remain),
                      CANVAS_W / 2,
                      bottomY + 30,
                      200,
                      50,
                      '600 42px "JetBrains Mono", monospace',
                      'rgba(245,223,166,0.88)'
                    );
                  }
                  if (elapsedSec >= config.secondsPerQuestion) {
                    liePhaseRef.current = 'scanning';
                    liePhaseMsRef.current = now;
                    lieLastTickRef.current = -1;
                    playSoftTick(false);
                  }
                } else if (subPhase === 'scanning') {
                  const scanElapsed = (now - liePhaseMsRef.current) / 1000;
                  const scanProgress = Math.min(1, scanElapsed / 2.2);
                  drawLieDetectorScan(ctx, CANVAS_W, CANVAS_H, scanProgress, now);

                  const tickStep = Math.floor(scanElapsed / 0.34);
                  if (tickStep !== lieLastTickRef.current) {
                    lieLastTickRef.current = tickStep;
                    playSoftTick(false);
                  }

                  drawCleanOverlayText(
                    ctx,
                    t.gameplay.scanningVoiceFace,
                    CANVAS_W / 2,
                    CANVAS_H * 0.135,
                    CANVAS_W * 0.88,
                    50,
                    '700 38px "JetBrains Mono", monospace',
                    '#F5DFA6'
                  );
                  drawCleanOverlayText(
                    ctx,
                    card.headline,
                    CANVAS_W / 2,
                    CANVAS_H * 0.2,
                    CANVAS_W * 0.84,
                    48,
                    '500 36px "Rubik", "Plus Jakarta Sans", sans-serif',
                    'rgba(255,255,255,0.84)'
                  );

                  if (scanElapsed >= 2.2) {
                    const isTruth = Math.random() < 0.52;
                    lieVerdictRef.current = isTruth;
                    liePhaseRef.current = 'verdict';
                    liePhaseMsRef.current = now;
                    if (isTruth) {
                      playSoftTick(true);
                      confettiRef.current.burst(CANVAS_W, CANVAS_H * 0.32, 36);
                    } else {
                      playMidnightChime();
                    }
                  }
                } else {
                  const verdictElapsed = (now - liePhaseMsRef.current) / 1000;
                  const isTruth = lieVerdictRef.current;
                  drawCleanOverlayText(
                    ctx,
                    t.gameplay.lieVerdictHeader,
                    CANVAS_W / 2,
                    CANVAS_H * 0.13,
                    CANVAS_W * 0.86,
                    46,
                    '600 34px "JetBrains Mono", monospace',
                    '#F5DFA6'
                  );
                  drawCleanOverlayText(
                    ctx,
                    isTruth ? t.gameplay.verdictTruth : t.gameplay.verdictLie,
                    CANVAS_W / 2,
                    CANVAS_H * 0.22,
                    CANVAS_W * 0.86,
                    124,
                    '800 112px "Rubik", "Plus Jakarta Sans", sans-serif',
                    isTruth ? '#4ADE80' : '#F87171'
                  );
                  if (verdictElapsed >= 2.4) {
                    advanceCard();
                  }
                }
              } else if (isWordBomb) {
                const bombDur = card.bombDurationSec || Math.max(8, config.secondsPerQuestion * 0.75);
                if (!bombExplodedRef.current) {
                  const urgency = Math.min(1, elapsedSec / bombDur);
                  const tickIntervalMs = 700 - urgency * 540;
                  if (now - bombLastTickMsRef.current >= tickIntervalMs) {
                    bombLastTickMsRef.current = now;
                    playSoftTick(urgency > 0.78);
                  }

                  drawCleanOverlayText(
                    ctx,
                    `✦ ${t.gameplay.turnOf(activeName)}`,
                    CANVAS_W / 2,
                    CANVAS_H * 0.09,
                    CANVAS_W * 0.86,
                    48,
                    '700 42px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F5DFA6'
                  );
                  drawCleanOverlayText(
                    ctx,
                    card.headline,
                    CANVAS_W / 2,
                    CANVAS_H * 0.15,
                    CANVAS_W * 0.86,
                    74,
                    '800 62px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#FFFFFF'
                  );
                  drawCleanOverlayText(
                    ctx,
                    card.kicker || '',
                    CANVAS_W / 2,
                    CANVAS_H * 0.21,
                    CANVAS_W * 0.84,
                    44,
                    '500 34px "Rubik", "Plus Jakarta Sans", sans-serif',
                    'rgba(255,255,255,0.86)'
                  );
                  drawSparklerBomb(ctx, CANVAS_W / 2, CANVAS_H * 0.315, 150, urgency, false, now);

                  if (elapsedSec >= bombDur) {
                    bombExplodedRef.current = true;
                    bombExplodeMsRef.current = now;
                    playMidnightChime();
                    confettiRef.current.burst(CANVAS_W, CANVAS_H * 0.36, 95);
                  }
                } else {
                  drawCleanOverlayText(
                    ctx,
                    t.gameplay.bombOut(activeName.toUpperCase()),
                    CANVAS_W / 2,
                    CANVAS_H * 0.145,
                    CANVAS_W * 0.88,
                    72,
                    '800 60px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F87171'
                  );
                  drawSparklerBomb(ctx, CANVAS_W / 2, CANVAS_H * 0.305, 175, 1, true, now);
                  if ((now - bombExplodeMsRef.current) / 1000 >= 2.6) {
                    advanceCard();
                  }
                }
              } else {
                let cursorY = isTurnDuel ? CANVAS_H * 0.138 : CANVAS_H * 0.12;

                if (isTurnDuel) {
                  const playerText = `✦ ${activeName}`;
                  drawCleanOverlayText(
                    ctx,
                    playerText,
                    CANVAS_W / 2,
                    cursorY - 58,
                    CANVAS_W * 0.84,
                    48,
                    '600 38px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F5DFA6'
                  );
                }

                if (card.kicker) {
                  cursorY = drawCleanOverlayText(
                    ctx,
                    card.kicker,
                    CANVAS_W / 2,
                    cursorY,
                    CANVAS_W * 0.86,
                    54,
                    '500 42px "Rubik", "Plus Jakarta Sans", sans-serif',
                    'rgba(255,255,255,0.95)'
                  );
                }

                if (card.flagCode) {
                  drawCountryFlag(ctx, card.flagCode, CANVAS_W / 2, cursorY + 112, 288, 192);
                  cursorY += 232;
                } else if (card.logoItem) {
                  ctx.save();
                  ctx.shadowColor = 'rgba(0,0,0,0.45)';
                  ctx.shadowBlur = 18;
                  card.logoItem.draw(ctx, CANVAS_W / 2, cursorY + 115, 220);
                  ctx.restore();
                  cursorY += 245;
                  if (card.subline && !revealPhaseRef.current) {
                    cursorY = drawCleanOverlayText(
                      ctx,
                      card.subline,
                      CANVAS_W / 2,
                      cursorY + 6,
                      CANVAS_W * 0.82,
                      44,
                      '500 32px "Rubik", "Plus Jakarta Sans", sans-serif',
                      'rgba(255,255,255,0.82)'
                    );
                  }
                } else if (card.emoji) {
                  ctx.save();
                  ctx.font =
                    card.emoji.length <= 4
                      ? '180px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'
                      : '116px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.shadowColor = 'rgba(0,0,0,0.45)';
                  ctx.shadowBlur = 20;
                  ctx.fillText(card.emoji, CANVAS_W / 2, cursorY + 95, CANVAS_W * 0.88);
                  ctx.restore();
                  cursorY += 205;
                }

                if (card.headline) {
                  const len = card.headline.length;
                  const fontSize =
                    len <= 2
                      ? 168
                      : len <= 12
                      ? 94
                      : len <= 28
                      ? 64
                      : len <= 56
                      ? 50
                      : 42;
                  const lineH = Math.round(fontSize * 1.22);

                  ctx.save();
                  if (gameId === 'catch-rhythm') {
                    const pulseRate =
                      config.difficulty === 'easy'
                        ? 0.009
                        : config.difficulty === 'hard'
                        ? 0.017
                        : 0.012;
                    const pulse = 1 + Math.sin(now * pulseRate) * 0.055;
                    ctx.translate(CANVAS_W / 2, cursorY + 46);
                    ctx.scale(pulse, pulse);
                    ctx.translate(-CANVAS_W / 2, -(cursorY + 46));
                  }

                  cursorY = drawCleanOverlayText(
                    ctx,
                    card.headline,
                    CANVAS_W / 2,
                    cursorY + (len <= 12 ? 46 : 32),
                    CANVAS_W * 0.86,
                    lineH,
                    `800 ${fontSize}px "Rubik", "Plus Jakarta Sans", sans-serif`,
                    card.textColor || '#FFFFFF'
                  );
                  ctx.restore();
                }

                if (revealPhaseRef.current && card.answer) {
                  drawCleanOverlayText(
                    ctx,
                    card.answer,
                    CANVAS_W / 2,
                    cursorY + 34,
                    CANVAS_W * 0.84,
                    64,
                    '700 56px "Rubik", "Plus Jakarta Sans", sans-serif',
                    '#F5DFA6'
                  );
                }

                if (!revealPhaseRef.current) {
                  const remain = Math.max(0, Math.ceil(effectiveDurationSec - elapsedSec));
                  if (isTurnDuel) {
                    const duelStatus = remain > 0 ? String(remain) : t.gameplay.timesUp;
                    drawCleanOverlayText(
                      ctx,
                      duelStatus,
                      CANVAS_W / 2,
                      cursorY + 36,
                      CANVAS_W * 0.8,
                      50,
                      remain > 0
                        ? '600 42px "JetBrains Mono", monospace'
                        : '700 44px "Rubik", "Plus Jakarta Sans", sans-serif',
                      remain > 0 ? 'rgba(245,223,166,0.9)' : '#F87171'
                    );
                  } else if (remain > 0 && remain <= 10) {
                    drawCleanOverlayText(
                      ctx,
                      String(remain),
                      CANVAS_W / 2,
                      cursorY + 34,
                      200,
                      50,
                      '600 42px "JetBrains Mono", monospace',
                      'rgba(245,223,166,0.85)'
                    );
                  }
                }
              }
            }
          }

          confettiRef.current.render(ctx, CANVAS_W, CANVAS_H);
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [
    advanceCard,
    config.difficulty,
    config.mode,
    config.secondsPerQuestion,
    game.interactiveType,
    game.title,
    gameId,
    isBlindRanking,
    isForeheadGuess,
    isLieDetector,
    isMemoryFlash,
    isPoisonGift,
    isPredictionRoulette,
    isStopTimer,
    isTruthOrDare,
    isTurnDuel,
    isVoiceJump,
    isWordBomb,
    lang,
    t.gameplay,
    t.games,
    triggerNewYearFinale,
  ]);

  const handleCanvasTap = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    if (isBlindRanking || isPoisonGift) return;

    const now = performance.now();
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5;
    const tappedLeft = relX < 0.5;

    if (isTurnDuel) {
      const nextIdx = (activePlayerIdxRef.current + 1) % Math.max(1, playerNames.length);
      activePlayerIdxRef.current = nextIdx;
      setActivePlayerIdx(nextIdx);
      cardStartTimeRef.current = now;
      playSoftTick(true);
      return;
    }

    if (isPredictionRoulette) {
      if (!rouletteLockedRef.current) {
        rouletteLockedRef.current = true;
        rouletteLockMsRef.current = now;
        playSoftTick(true);
        confettiRef.current.burst(CANVAS_W, CANVAS_H * 0.35, 42);
      } else if (now - rouletteLockMsRef.current > 450) {
        advanceCard();
      }
      return;
    }

    if (isStopTimer) {
      if (stopFrozenSecRef.current === null) {
        const frozen = (now - cardStartTimeRef.current) / 1000;
        stopFrozenSecRef.current = frozen;
        stopFreezeMsRef.current = now;
        const diff = Math.abs(frozen - config.secondsPerQuestion);
        if (diff <= 0.08) {
          playMidnightChime();
          confettiRef.current.burst(CANVAS_W, CANVAS_H * 0.36, 90);
        } else {
          playSoftTick(true);
        }
      } else if (now - stopFreezeMsRef.current > 450) {
        advanceCard();
      }
      return;
    }

    if (isVoiceJump) {
      const vj = voiceJumpRef.current;
      if (!vj.crashed && vj.playerY <= 40) {
        vj.velocityY = 900;
        vj.micLevel = Math.max(vj.micLevel, 0.6);
        playSoftTick(false);
      }
      return;
    }

    if (isTruthOrDare) {
      if (todChoiceRef.current === null) {
        todChoiceRef.current = tappedLeft ? 'truth' : 'dare';
        todChoiceMsRef.current = now;
        playSoftTick(true);
      } else if (now - todChoiceMsRef.current > 450) {
        advanceCard();
      }
      return;
    }

    if (isForeheadGuess) {
      if (tappedLeft) {
        foreheadFeedbackRef.current = { type: 'pass', untilMs: now + 650 };
        playSoftTick(false);
      } else {
        foreheadScoreRef.current += 1;
        foreheadFeedbackRef.current = { type: 'correct', untilMs: now + 650 };
        playSoftTick(true);
      }
      advanceCard();
      return;
    }

    if (isLieDetector) {
      if (liePhaseRef.current === 'question') {
        liePhaseRef.current = 'scanning';
        liePhaseMsRef.current = now;
        lieLastTickRef.current = -1;
        playSoftTick(false);
      } else if (liePhaseRef.current === 'verdict' && now - liePhaseMsRef.current > 450) {
        advanceCard();
      }
      return;
    }

    if (isWordBomb) {
      if (!bombExplodedRef.current) {
        const nextIdx = (activePlayerIdxRef.current + 1) % Math.max(1, playerNames.length);
        activePlayerIdxRef.current = nextIdx;
        setActivePlayerIdx(nextIdx);
        playSoftTick(true);
      } else if (now - bombExplodeMsRef.current > 600) {
        advanceCard();
      }
      return;
    }

    if (isMemoryFlash) {
      const elapsedSec = (now - cardStartTimeRef.current) / 1000;
      if (elapsedSec >= 3.5 && elapsedSec < config.secondsPerQuestion) {
        cardStartTimeRef.current = now - config.secondsPerQuestion * 1000;
        playSoftTick(true);
        return;
      }
    }

    advanceCard();
  };

  const handleBlindRankSelect = (slotIdx: number) => {
    if (phase !== 'playing') return;
    const card = deckRef.current[cardIndexRef.current];
    if (!card || rankedSlots[slotIdx]) return;

    const updated = [...rankedSlots];
    updated[slotIdx] = card.headline;
    setRankedSlots(updated);
    playSoftTick(true);

    if (cardIndexRef.current + 1 < deckRef.current.length) {
      cardIndexRef.current += 1;
      cardStartTimeRef.current = performance.now();
    } else {
      confettiRef.current.burst(CANVAS_W, CANVAS_H, 100);
      playMidnightChime();
      finaleTimerRef.current = window.setTimeout(() => finishRecording(), 2200);
    }
  };

  const handlePoisonGiftTap = (giftIdx: number) => {
    if (phase !== 'playing' || openedGifts.includes(giftIdx) || poisonBoomIdx !== null) return;
    const nextOpened = [...openedGifts, giftIdx];
    setOpenedGifts(nextOpened);

    if (poisonTraps.includes(giftIdx)) {
      setPoisonBoomIdx(giftIdx);
      playMidnightChime();
      confettiRef.current.burst(CANVAS_W, CANVAS_H, 140);
      finaleTimerRef.current = window.setTimeout(() => finishRecording(), 2800);
    } else {
      playSoftTick(false);
      setActivePlayerIdx((p) => (p + 1) % playerNames.length);
    }
  };

  const handleSecretTrapPick = (idx: number) => {
    if (phase === 'poison-setup-p1') {
      setPoisonTraps([idx]);
      setPhase('poison-setup-p2');
    } else if (phase === 'poison-setup-p2') {
      setPoisonTraps((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
      setPhase('ready');
    }
  };

  const handlePlayAgain = () => {
    setRecordingResult(null);
    initDeck();
    setPhase(isPoisonGift ? 'poison-setup-p1' : 'ready');
  };

  if (phase === 'permission') {
    return (
      <CameraPermissionGate
        t={t}
        status={permStatus}
        onRequest={() => startHardwareCamera(facingMode)}
        onUsePreview={handleUsePreviewCanvas}
        onClose={onClose}
      />
    );
  }

  if (phase === 'review' && recordingResult) {
    return (
      <VideoReviewView
        t={t}
        recording={recordingResult}
        title={game.title[lang]}
        subtitle={t.gameplay.reviewSubtitle}
        category="game"
        gameId={gameId}
        onPlayAgain={handlePlayAgain}
        onClose={onClose}
        onMemorySaved={onMemorySaved}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#09090B] flex items-center justify-center select-none overflow-hidden">
      {/* Hidden hardware video source */}
      <video ref={videoRef} playsInline muted className="hidden" />

      {/* Exact 9:16 zero-clipping camera stage — dir="ltr" keeps left/right canvas taps intuitive even in Arabic RTL */}
      <div dir="ltr" className={CAMERA_STAGE_WRAPPER_CLASS}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={handleCanvasTap}
          className="w-full h-full object-contain block"
        />

        {/* Pixel-aligned invisible touch hitboxes for Blind Ranking 1-5 placement */}
        {phase === 'playing' && isBlindRanking && (
          <div className="absolute left-[4%] top-[28.1%] z-20 flex flex-col w-[76%] h-[29%] justify-between">
            {[0, 1, 2, 3, 4].map((slotIdx) => (
              <button
                key={slotIdx}
                type="button"
                disabled={Boolean(rankedSlots[slotIdx])}
                onClick={(e) => {
                  e.stopPropagation();
                  handleBlindRankSelect(slotIdx);
                }}
                aria-label={`Rank ${slotIdx + 1}`}
                className="flex-1 w-full rounded-xl bg-transparent active:bg-white/10 transition-colors"
              />
            ))}
          </div>
        )}

        {/* Pixel-aligned invisible touch hitboxes over the 3x3 Gold New Year Gifts */}
        {phase === 'playing' && isPoisonGift && poisonBoomIdx === null && (
          <div className="absolute top-[15.5%] left-[15.5%] w-[69%] h-[24%] z-20 grid grid-cols-3 grid-rows-3 gap-1">
            {Array.from({ length: 9 }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                disabled={openedGifts.includes(idx)}
                onClick={(e) => {
                  e.stopPropagation();
                  handlePoisonGiftTap(idx);
                }}
                aria-label={`Gift ${idx + 1}`}
                className="w-full h-full rounded-xl bg-transparent active:bg-white/10 transition-colors"
              />
            ))}
          </div>
        )}

        {/* Low storage gentle notice before starting */}
        {phase === 'ready' && lowStorage && (
          <div className="absolute top-16 left-4 right-4 z-20 text-center text-xs text-[#F5DFA6] drop-shadow">
            {t.camera.lowStorageWarning}
          </div>
        )}

        {/* Minimal edge controls anchored cleanly inside the 9:16 stage (NEVER drawn into recorded video) */}
        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none pt-safe">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.camera.close}
            className="pointer-events-auto min-w-[44px] min-h-[44px] flex items-center justify-center text-white drop-shadow-md hover:opacity-80 transition-opacity"
          >
            <X className="w-7 h-7" />
          </button>

          <div className="pointer-events-auto flex items-center gap-1.5">
            {/* Optical / Framing Scale Switcher (0.85x Wide · 1x · 1.2x) */}
            <button
              type="button"
              onClick={cycleZoomScale}
              aria-label={t.gameplay.cameraScaleAria}
              className="min-w-[44px] min-h-[44px] px-2 font-mono text-xs font-semibold text-white drop-shadow-md hover:text-[#F5DFA6] transition-colors tabular-nums"
            >
              {zoomScale}x
            </button>

            {/* New Year Shimmer Toggle */}
            <button
              type="button"
              onClick={() => setNyeShimmer((s) => !s)}
              aria-label={t.gameplay.shimmerAria}
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center drop-shadow-md transition-opacity ${
                nyeShimmer ? 'text-[#F5DFA6]' : 'text-white/45'
              }`}
            >
              <Sparkles className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleFlipCamera}
              aria-label={t.camera.flipCamera}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white drop-shadow-md hover:opacity-80 transition-opacity"
            >
              <RefreshCw className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Bottom Thumb-Zone Control */}
        <div className="absolute bottom-7 left-0 right-0 z-20 flex flex-col items-center gap-3 px-6 pb-safe pointer-events-none">
          {phase === 'ready' && (
            <>
              <p className="text-sm font-medium text-white drop-shadow-md text-center">
                {game.title[lang]} · {t.games.readyPrompt}
              </p>
              <button
                type="button"
                disabled={!cameraReady}
                onClick={beginCountdownAndRecord}
                className="pointer-events-auto min-h-[54px] min-w-[200px] px-9 py-3.5 rounded-full bg-gradient-to-r from-[#C81E32] via-[#DC2626] to-[#B91C1C] border-2 border-[#F3C969] text-white font-display font-bold text-lg tracking-wide shadow-xl shadow-black/50 hover:brightness-110 active:scale-95 disabled:opacity-60 transition-all"
              >
                {t.games.startRecordingBtn}
              </button>
            </>
          )}

          {phase === 'playing' && (
            <div className="flex items-center gap-6 pointer-events-auto">
              {isTurnDuel && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    advanceCard();
                  }}
                  className="min-h-[44px] px-4 py-2 text-white text-sm font-medium drop-shadow-md hover:text-[#FDE68A]"
                >
                  {t.games.tapToNext}
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  finishRecording();
                }}
                aria-label={t.games.finishBtn}
                className="w-16 h-16 rounded-full border-[3px] border-white/85 flex items-center justify-center active:scale-95 transition-transform"
              >
                <Square className="w-6 h-6 fill-white text-white rounded-sm" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Secret trap setup overlay ONLY before recording begins for Poison Gift */}
      {(phase === 'poison-setup-p1' || phase === 'poison-setup-p2') && (
        <div className="fixed inset-0 z-30 bg-[#F7F5F0] text-[#151926] flex flex-col items-center justify-center px-6 py-8 overflow-y-auto">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.camera.close}
            className="fixed top-4 end-4 z-10 w-11 h-11 rounded-full bg-white border border-[#E5E1D8] flex items-center justify-center text-[#151926] hover:bg-[#EFECE4] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <p className="text-xs font-extrabold uppercase tracking-wider text-[#C21F35] mb-2 text-center">
            {phase === 'poison-setup-p1'
              ? t.gameplay.poisonStep1(playerNames[1])
              : t.gameplay.poisonStep2(playerNames[1])}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-black text-[#151926] text-center mb-8 max-w-sm text-balance">
            {phase === 'poison-setup-p1'
              ? t.gameplay.poisonPickTrap(playerNames[0])
              : t.gameplay.poisonPickTrap(playerNames[1])}
          </h2>
          <div className="grid grid-cols-3 gap-3.5 w-full max-w-xs">
            {Array.from({ length: 9 }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSecretTrapPick(idx)}
                className="aspect-square rounded-2xl pattern-dots-red border-2 border-[#C21F35] hover:scale-[1.03] flex items-center justify-center active:scale-95 transition-all shadow-sm"
              >
                <Gift className="w-8 h-8 text-[#F2C200]" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
