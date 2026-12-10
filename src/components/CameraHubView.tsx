import { GAMES_CATALOG } from '../data/games';
import { Translations } from '../i18n';
import { AppScreen, type GameId } from '../types';
import { FestiveMascot, SectionCornerIcon } from './FestiveArt';

interface CameraHubViewProps {
  t: Translations;
  onNavigate: (screen: AppScreen) => void;
  allowVideo?: (gameId: GameId) => boolean;
}

export function CameraHubView({ t, onNavigate, allowVideo }: CameraHubViewProps) {
  const eligible = allowVideo ? GAMES_CATALOG.filter(game => allowVideo(game.id)) : GAMES_CATALOG;
  const launchRandomGame = () => {
    const pick = eligible[Math.floor(Math.random() * eligible.length)];
    if (pick) onNavigate({ view: 'game-setup', gameId: pick.id });
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-8 pt-6 pb-28 md:pb-16 space-y-7">
      {/* Primary Midnight Camera Patterned Hero */}
      <button
        type="button"
        onClick={() => onNavigate({ view: 'countdown-setup' })}
        className="relative w-full rounded-[28px] overflow-hidden pattern-dots-red text-white p-6 sm:p-9 text-start group min-h-[204px] flex items-center justify-between gap-4 hero-stage-depth card-tactile"
      >
        <div className="relative z-10 max-w-lg min-w-0 flex-1">
          <h1 className="font-display text-2xl sm:text-4xl font-black uppercase tracking-tight leading-none break-words text-balance">
            {t.home.sections.countdown.title}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-white/90 font-medium leading-relaxed">
            {t.home.sections.countdown.desc}
          </p>
          <p className="mt-5 font-mono text-xs font-bold text-[#FFF1C4] tracking-wider tabular-nums">
            9:16 · 00:00 · 2027
          </p>
        </div>

        <div className="relative z-10 shrink-0 -mb-6 -me-2 pointer-events-none">
          <FestiveMascot kind="camera" className="w-24 h-24 sm:w-36 sm:h-36 animate-float-slow" />
        </div>
      </button>

      <div>
        <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#141926] tracking-tight">
          {t.camera.hubTitle}
        </h2>
        <p className="mt-0.5 text-sm text-[#667085]">{t.camera.hubSubtitle}</p>
      </div>

      {/* Direct Camera Mode Patterned Shelf Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'photo-booth' })}
          className="group relative overflow-hidden rounded-3xl pattern-dots-gold text-[#141926] p-5 text-start min-h-[168px] flex flex-col justify-between card-tactile"
        >
          <div className="relative z-10">
            <h3 className="font-display text-[15px] sm:text-xl font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
              {t.photoBooth.title}
            </h3>
            <p className="mt-1.5 text-xs text-[#141926]/80 font-semibold leading-snug">
              {t.home.sections.photoBooth.desc}
            </p>
          </div>
          <div className="relative z-10 mt-4">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white text-[#141926] font-display font-black text-xs shadow-xs">
              4×
            </span>
          </div>
          <div className="absolute -bottom-4 -end-3 text-[#141926]/14 group-hover:scale-110 transition-transform duration-200 pointer-events-none">
            <SectionCornerIcon section="photoBooth" className="w-24 h-24" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'memory-prompt-setup' })}
          className="group relative overflow-hidden rounded-3xl pattern-dots-berry text-white p-5 text-start min-h-[168px] flex flex-col justify-between card-tactile"
        >
          <div className="relative z-10">
            <h3 className="font-display text-[15px] sm:text-xl font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
              {t.memoryPrompts.title}
            </h3>
            <p className="mt-1.5 text-xs text-white/90 font-medium leading-snug">
              {t.home.sections.leaveMemory.desc}
            </p>
          </div>
          <div className="relative z-10 mt-4">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white text-[#141926] font-display font-black text-xs shadow-xs">
              4
            </span>
          </div>
          <div className="absolute -bottom-4 -end-3 text-white/22 group-hover:scale-110 transition-transform duration-200 pointer-events-none">
            <SectionCornerIcon section="leaveMemory" className="w-24 h-24" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'time-capsule-hub' })}
          className="group relative overflow-hidden rounded-3xl pattern-stripes-green text-white p-5 text-start min-h-[168px] flex flex-col justify-between card-tactile"
        >
          <div className="relative z-10">
            <h3 className="font-display text-[15px] sm:text-xl font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
              {t.timeCapsule.title}
            </h3>
            <p className="mt-1.5 text-xs text-white/90 font-medium leading-snug">
              {t.home.sections.timeCapsule.desc}
            </p>
          </div>
          <div className="relative z-10 mt-4">
            <span className="font-mono text-xs font-bold text-[#DCFCE7] tracking-wider tabular-nums">
              2028
            </span>
          </div>
          <div className="absolute -bottom-4 -end-3 text-white/22 group-hover:scale-110 transition-transform duration-200 pointer-events-none">
            <SectionCornerIcon section="timeCapsule" className="w-24 h-24" />
          </div>
        </button>

        <button
          type="button"
          onClick={launchRandomGame}
          className="group relative overflow-hidden rounded-3xl pattern-dots-midnight text-white p-5 text-start min-h-[168px] flex flex-col justify-between card-tactile"
        >
          <div className="relative z-10">
            <h3 className="font-display text-[15px] sm:text-xl font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
              {t.games.surpriseGame}
            </h3>
            <p className="mt-1.5 text-xs text-white/85 font-medium leading-snug">
              {t.games.surpriseDesc}
            </p>
          </div>
          <div className="relative z-10 mt-4">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white text-[#141926] font-display font-black text-xs shadow-xs tabular-nums">
              {eligible.length}
            </span>
          </div>
          <div className="absolute -bottom-4 -end-3 text-white/18 group-hover:scale-110 transition-transform duration-200 pointer-events-none">
            <SectionCornerIcon section="random" className="w-24 h-24" />
          </div>
        </button>
      </div>
    </div>
  );
}
