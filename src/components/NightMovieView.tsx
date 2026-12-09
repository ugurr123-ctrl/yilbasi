import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Film, Loader2, Music } from 'lucide-react';
import { Translations } from '../i18n';
import { RecordingResult, StoredMemory } from '../types';
import { drawCleanOverlayText, selectBestVideoMimeType } from '../lib/cameraEngine';
import { startProceduralSoundtrack } from '../lib/audio';
import { GoldConfettiSystem } from '../lib/confetti';
import { FestiveMascot } from './FestiveArt';
import { VideoReviewView } from './VideoReviewView';

interface NightMovieViewProps {
  t: Translations;
  memories: StoredMemory[];
  onClose: () => void;
  onMemorySaved: () => void;
}

const DURATIONS = [15, 30, 60, 90] as const;
type MusicStyle = 'none' | 'midnight' | 'champagne';

export function NightMovieView({
  t,
  memories,
  onClose,
  onMemorySaved,
}: NightMovieViewProps) {
  const usableClips = memories.filter((m) => m.category !== 'movie' && m.category !== 'capsule');
  const [selectedIds, setSelectedIds] = useState<string[]>(() => usableClips.slice(0, 8).map((m) => m.id));
  const [durationSec, setDurationSec] = useState<number>(15);
  const [musicStyle, setMusicStyle] = useState<MusicStyle>('midnight');
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [movieResult, setMovieResult] = useState<RecordingResult | null>(null);
  const [renderError, setRenderError] = useState<string>('');
  const unmountedRef = useRef<boolean>(false);
  const didAutoSelectRef = useRef<boolean>(usableClips.length > 0);

  useEffect(() => {
    const validIds = new Set(usableClips.map((m) => m.id));
    setSelectedIds((prev) => {
      const filtered = prev.filter((id) => validIds.has(id));
      if (!didAutoSelectRef.current && usableClips.length > 0 && filtered.length === 0) {
        didAutoSelectRef.current = true;
        return usableClips.slice(0, 8).map((m) => m.id);
      }
      return filtered.length === prev.length ? prev : filtered;
    });
  }, [memories]);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
    };
  }, []);

  const toggleClip = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const renderNightMovie = async () => {
    const chosen = usableClips.filter((m) => selectedIds.includes(m.id));
    if (chosen.length === 0 || isRendering) return;

    setRenderError('');
    setIsRendering(true);
    setProgress(2);

    const W = 720;
    const H = 1280;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    const confetti = new GoldConfettiSystem();

    // Preload chosen media elements
    const loadedItems: Array<{
      memory: StoredMemory;
      kind: 'image' | 'video';
      img?: HTMLImageElement;
      vid?: HTMLVideoElement;
      url?: string;
    }> = [];
    let canvasStream: MediaStream | null = null;
    let soundtrack: { stream: MediaStream; stop: () => void } | null = null;

    try {
      for (const mem of chosen) {
        const url = URL.createObjectURL(mem.blob);
        if (mem.mediaType === 'image') {
          const img = await new Promise<HTMLImageElement>((resolve) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => resolve(el);
            el.src = url;
          });
          loadedItems.push({ memory: mem, kind: 'image', img, url });
        } else {
          const vid = document.createElement('video');
          vid.src = url;
          vid.muted = true;
          vid.playsInline = true;
          vid.loop = true;
          await new Promise<void>((resolve) => {
            vid.onloadeddata = () => resolve();
            vid.onerror = () => resolve();
            setTimeout(resolve, 1500);
          });
          vid.play().catch(() => {});
          loadedItems.push({ memory: mem, kind: 'video', vid, url });
        }
      }

      if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
        throw new Error('MediaRecorder unsupported');
      }

      canvasStream = canvas.captureStream(30);
      const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

      if (musicStyle !== 'none') {
        soundtrack = startProceduralSoundtrack(musicStyle, durationSec);
        tracks.push(...soundtrack.stream.getAudioTracks());
      }

      const combined = new MediaStream(tracks);
      const mimeType = selectBestVideoMimeType();
      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(
        combined,
        mimeType ? { mimeType, videoBitsPerSecond: 3_500_000 } : undefined
      );
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const introSec = 2.4;
      const outroSec = 2.6;
      const bodySec = Math.max(4, durationSec - introSec - outroSec);
      const perClipSec = bodySec / loadedItems.length;

      const donePromise = new Promise<RecordingResult>((resolve, reject) => {
        recorder.onerror = () => reject(new Error('Recorder error'));
        recorder.onstop = () => {
          const finalMime = recorder.mimeType || mimeType || 'video/webm';
          const blob = new Blob(chunks, { type: finalMime });
          const thumbCanvas = document.createElement('canvas');
          thumbCanvas.width = 270;
          thumbCanvas.height = 480;
          const tctx = thumbCanvas.getContext('2d');
          tctx?.drawImage(canvas, 0, 0, 270, 480);
          resolve({
            blob,
            mimeType: finalMime,
            durationSec,
            thumbnailDataUrl: thumbCanvas.toDataURL('image/jpeg', 0.78),
          });
        };
      });

      recorder.start(400);
      const startTs = performance.now();
      let confettiFired = false;

      const drawCoverEl = (el: HTMLImageElement | HTMLVideoElement, alpha: number, zoom: number) => {
        const ew = el instanceof HTMLVideoElement ? el.videoWidth : el.naturalWidth;
        const eh = el instanceof HTMLVideoElement ? el.videoHeight : el.naturalHeight;
        if (!ew || !eh) return;

        const srcRatio = ew / eh;
        const dstRatio = W / H;
        let sw = ew;
        let sh = eh;
        let sx = 0;
        let sy = 0;
        if (srcRatio > dstRatio) {
          sw = eh * dstRatio;
          sx = (ew - sw) / 2;
        } else {
          sh = ew / dstRatio;
          sy = (eh - sh) / 2;
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(W / 2, H / 2);
        ctx.scale(zoom, zoom);
        ctx.drawImage(el, sx, sy, sw, sh, -W / 2, -H / 2, W, H);
        ctx.restore();
      };

      await new Promise<void>((resolveLoop) => {
        const step = () => {
          if (unmountedRef.current) {
            resolveLoop();
            return;
          }
          const elapsed = (performance.now() - startTs) / 1000;
          const pct = Math.min(100, Math.round((elapsed / durationSec) * 100));
          setProgress(pct);

          ctx.fillStyle = '#07130E';
          ctx.fillRect(0, 0, W, H);

          if (elapsed < introSec) {
            const fade = Math.min(1, elapsed / 0.8) * Math.min(1, (introSec - elapsed) / 0.6);
            ctx.save();
            ctx.globalAlpha = Math.max(0, fade);
            drawCleanOverlayText(
              ctx,
              '31.12.2026  ·  00:00',
              W / 2,
              H * 0.43,
              W * 0.85,
              40,
              '500 28px "JetBrains Mono", monospace',
              '#F3C969'
            );
            drawCleanOverlayText(
              ctx,
              '2027',
              W / 2,
              H * 0.51,
              W * 0.85,
              130,
              '800 124px "Rubik", "Plus Jakarta Sans", sans-serif',
              '#FFFFFF'
            );
            ctx.restore();
          } else if (elapsed < introSec + bodySec) {
            const bodyElapsed = elapsed - introSec;
            const idx = Math.min(loadedItems.length - 1, Math.floor(bodyElapsed / perClipSec));
            const clipLocal = bodyElapsed - idx * perClipSec;
            const fadeIn = Math.min(1, clipLocal / 0.45);
            const fadeOut = Math.min(1, (perClipSec - clipLocal) / 0.45);
            const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
            const zoom = 1 + (clipLocal / perClipSec) * 0.06;

            const item = loadedItems[idx];
            if (item.kind === 'image' && item.img) {
              drawCoverEl(item.img, alpha, zoom);
            } else if (item.kind === 'video' && item.vid) {
              drawCoverEl(item.vid, alpha, 1.02);
            }

            // Subtle cinematic vignette + delicate film date caption
            const vg = ctx.createLinearGradient(0, 0, 0, H);
            vg.addColorStop(0, 'rgba(9,9,11,0.32)');
            vg.addColorStop(0.25, 'rgba(9,9,11,0)');
            vg.addColorStop(0.75, 'rgba(9,9,11,0)');
            vg.addColorStop(1, 'rgba(9,9,11,0.55)');
            ctx.fillStyle = vg;
            ctx.fillRect(0, 0, W, H);

            ctx.save();
            ctx.globalAlpha = alpha * 0.9;
            drawCleanOverlayText(
              ctx,
              item.memory.title,
              W / 2,
              H * 0.88,
              W * 0.82,
              42,
              '600 32px "Rubik", "Plus Jakarta Sans", sans-serif',
              '#FFFFFF'
            );
            ctx.restore();
          } else {
            if (!confettiFired) {
              confettiFired = true;
              confetti.burst(W, H, 100);
            }
            const outroElapsed = elapsed - (introSec + bodySec);
            const fade = Math.min(1, outroElapsed / 0.7);
            confetti.render(ctx, W, H);
            ctx.save();
            ctx.globalAlpha = fade;
            drawCleanOverlayText(
              ctx,
              t.slogan,
              W / 2,
              H * 0.46,
              W * 0.82,
              56,
              '600 40px "Rubik", "Plus Jakarta Sans", sans-serif',
              '#F5DFA6'
            );
            drawCleanOverlayText(
              ctx,
              '00:00  ·  2027',
              W / 2,
              H * 0.56,
              W * 0.8,
              42,
              '500 28px "JetBrains Mono", monospace',
              '#FFFFFF'
            );
            ctx.restore();
          }

          if (elapsed >= durationSec) {
            resolveLoop();
          } else {
            requestAnimationFrame(step);
          }
        };
        requestAnimationFrame(step);
      });

      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
      if (soundtrack) {
        soundtrack.stop();
        soundtrack = null;
      }
      const res = await donePromise;

      if (!unmountedRef.current) {
        setMovieResult(res);
      }
    } catch {
      if (!unmountedRef.current) {
        setRenderError(t.camera.interruptedNotice);
      }
    } finally {
      if (soundtrack) soundtrack.stop();
      if (canvasStream) {
        canvasStream.getTracks().forEach((track) => track.stop());
      }
      loadedItems.forEach((item) => {
        if (item.vid) item.vid.pause();
        if (item.url) URL.revokeObjectURL(item.url);
      });
      if (!unmountedRef.current) {
        setIsRendering(false);
      }
    }
  };

  if (movieResult) {
    return (
      <VideoReviewView
        t={t}
        recording={movieResult}
        title={t.nightMovie.defaultTitle(2027)}
        subtitle={`${durationSec}s · 9:16`}
        category="movie"
        onPlayAgain={() => setMovieResult(null)}
        onClose={onClose}
        onMemorySaved={onMemorySaved}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#141926] flex flex-col animate-view-enter">
      <header className="relative overflow-hidden pattern-stripes-green text-white banner-header-depth">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-safe pb-8">
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isRendering}
              className="min-h-[44px] -ms-2 px-2 flex items-center gap-1.5 font-bold text-sm text-white hover:opacity-80 active:scale-95 transition-all disabled:opacity-40"
            >
              <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
              <span>{t.nav.home}</span>
            </button>
            <span className="font-mono font-bold text-xs tracking-widest text-[#F5C833]">
              9:16
            </span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-4">
            <div className="min-w-0 flex-1 max-w-md pb-1">
              <h1 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[0.95] break-words drop-shadow-[0_2px_10px_rgba(20,25,38,0.18)]">
                {t.nightMovie.title}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-white/90 font-medium leading-snug">
                {t.nightMovie.subtitle}
              </p>
            </div>
            <div className="shrink-0 -mb-10 -me-2 pointer-events-none">
              <FestiveMascot kind="gift" className="w-24 h-24 sm:w-36 sm:h-36" />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 py-7 pb-36">
        {renderError && (
          <div className="mb-5 px-4 py-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#C81D34]">
            {renderError}
          </div>
        )}
        {usableClips.length === 0 ? (
          <div className="surface-card py-14 px-6 rounded-3xl text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#FFF3F4] border border-[#F5D6DA] flex items-center justify-center">
              <Film className="w-8 h-8 text-[#C81D34]" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#141926]">
              {t.nightMovie.noClipsTitle}
            </h2>
            <p className="mt-2 text-sm text-[#5C6475] max-w-md mx-auto leading-relaxed">
              {t.nightMovie.noClipsDesc}
            </p>
          </div>
        ) : (
          <div className="space-y-7">
            {/* Duration selection */}
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#767E8F] mb-3">
                {t.nightMovie.durationLabel}
              </p>
              <div className="grid grid-cols-4 gap-2.5">
                {DURATIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={isRendering}
                    onClick={() => setDurationSec(sec)}
                    className={`min-h-[50px] rounded-2xl border font-mono text-sm font-bold tabular-nums transition-all active:scale-[0.98] ${
                      durationSec === sec
                        ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                        : 'surface-card text-[#141926] hover:border-[#CFC7B7]'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            {/* Royalty-free soundtrack */}
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#767E8F] mb-3">
                {t.nightMovie.musicLabel}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'midnight', label: t.nightMovie.musicMidnight },
                    { id: 'champagne', label: t.nightMovie.musicChampagne },
                    { id: 'none', label: t.nightMovie.musicNone },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isRendering}
                    onClick={() => setMusicStyle(opt.id)}
                    className={`min-h-[50px] px-4 rounded-2xl border text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                      musicStyle === opt.id
                        ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                        : 'surface-card text-[#141926] hover:border-[#CFC7B7]'
                    }`}
                  >
                    <Music className="w-4 h-4 shrink-0" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Clip picker */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#767E8F]">
                  {t.nightMovie.selectClips}
                </p>
                <span className="text-xs font-mono font-extrabold text-[#C81D34] tabular-nums">
                  {t.nightMovie.selectedCount(selectedIds.length)}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {usableClips.map((clip) => {
                  const selected = selectedIds.includes(clip.id);
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      disabled={isRendering}
                      onClick={() => toggleClip(clip.id)}
                      className={`relative aspect-[9/16] rounded-2xl overflow-hidden border-2 text-start transition-all duration-200 active:scale-[0.97] ${
                        selected
                          ? 'border-[#C81D34] shadow-[0_10px_22px_rgba(200,29,52,0.22)] -translate-y-0.5'
                          : 'border-[#E6DFD1] opacity-75 hover:opacity-100'
                      }`}
                    >
                      {clip.thumbnailDataUrl ? (
                        <img
                          src={clip.thumbnailDataUrl}
                          alt={clip.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#141926] flex items-center justify-center">
                          <Film className="w-6 h-6 text-white/70" />
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                        <p className="text-xs font-semibold text-white truncate">{clip.title}</p>
                      </div>
                      {selected && (
                        <div className="absolute top-2 end-2 w-6 h-6 rounded-full bg-[#C81D34] text-white flex items-center justify-center shadow-sm">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {usableClips.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-20 p-4 pb-safe bg-gradient-to-t from-[#F8F5EE] via-[#F8F5EE]/95 to-transparent">
          <div className="max-w-3xl mx-auto">
            <button
              type="button"
              disabled={isRendering || selectedIds.length === 0}
              onClick={renderNightMovie}
              className="w-full min-h-[56px] px-6 py-3.5 rounded-2xl btn-primary-festive font-display font-extrabold text-base flex items-center justify-center gap-2.5 disabled:opacity-50"
            >
              {isRendering ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-[#F5C833]" />
                  <span>
                    {t.nightMovie.rendering} {progress}%
                  </span>
                </>
              ) : (
                <>
                  <Film className="w-5 h-5 text-[#F5C833]" />
                  <span>{t.nightMovie.createMovie}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
