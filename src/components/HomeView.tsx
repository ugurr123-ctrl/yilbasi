import { useEffect, useState } from 'react';
import { ArrowRight, Camera } from 'lucide-react';
import { GAMES_CATALOG } from '../data/games';
import { Translations } from '../i18n';
import { computeCountdown, getNextNewYearTarget, getVerifiedNow, pad2 } from '../lib/clock';
import { AppScreen, GameId, Language } from '../types';
import {
  FestiveMascot,
  GameCornerIcon,
  getGameVisualTheme,
  SectionCornerIcon,
} from './FestiveArt';

interface HomeViewProps {
  t: Translations;
  lang: Language;
  memoriesCount: number;
  onNavigate: (screen: AppScreen) => void;
}

const FEATURED_GAME_IDS: GameId[] = [
  'flag-guess',
  'prediction-2027',
  'stop-at-zero',
  'lie-detector',
  'word-bomb',
  'poison-gift',
];

export function HomeView({ t, lang, memoriesCount, onNavigate }: HomeViewProps) {
  const [nowMs, setNowMs] = useState<number>(() => getVerifiedNow());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(getVerifiedNow()), 250);
    return () => window.clearInterval(id);
  }, []);

  const { targetYear, targetTimestamp } = getNextNewYearTarget(nowMs);
  const cd = computeCountdown(targetTimestamp, nowMs);
  const featuredGames = FEATURED_GAME_IDS.map((id) => ({
    game: GAMES_CATALOG.find((g) => g.id === id)!,
    idx: GAMES_CATALOG.findIndex((g) => g.id === id),
  }));

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 pt-6 pb-28 md:pb-16 space-y-12">
      {/* HERO: Festive Christmas Crimson Polka-Dot Stage */}
      <section className="relative rounded-[28px] overflow-hidden pattern-dots-red text-white p-6 sm:p-10 hero-stage-depth">
        {/* Subtle decorative champagne star glints in upper backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 120"
          className="pointer-events-none absolute top-3 end-4 w-44 sm:w-64 opacity-25"
        >
          <path d="M40 16 L43 24 L51 27 L43 30 L40 38 L37 30 L29 27 L37 24 Z" fill="#FDE68A" />
          <path d="M180 12 L184 22 L194 26 L184 30 L180 40 L176 30 L166 26 L176 22 Z" fill="#FFFFFF" />
          <path d="M124 64 L126 70 L132 72 L126 74 L124 80 L122 74 L116 72 L122 70 Z" fill="#FDE68A" />
          <circle cx="90" cy="24" r="3" fill="#FDE68A" />
          <circle cx="232" cy="52" r="2.5" fill="#FFFFFF" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8">
          <div className="max-w-xl w-full min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-[#FFF1C4] tracking-wide">
                  {t.slogan}
                </p>

                <h1 className="mt-1 font-display text-[4rem] sm:text-[6.75rem] leading-[0.86] font-black tracking-tight text-white drop-shadow-[0_6px_14px_rgba(78,8,20,0.34)] select-none tabular-nums">
                  {targetYear}
                </h1>
              </div>

              {/* Mobile mascot anchored cleanly beside 2027 */}
              <div className="sm:hidden shrink-0 -mt-1 -me-1 pointer-events-none">
                <FestiveMascot kind="clock" className="w-24 h-24 animate-float-slow" />
              </div>
            </div>

            <p className="mt-3.5 text-sm sm:text-base text-white/92 max-w-md leading-relaxed font-medium">
              {t.subtitleConcept}
            </p>

            {/* Real-Time Split-Flap Countdown Tiles */}
            <div className="mt-6">
              <p className="text-xs font-semibold text-white/85 mb-2.5">
                {t.home.untilNewYear(targetYear)}
              </p>
              <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-sm">
                {[
                  { val: pad2(cd.days), unit: t.countdownUnits.days, accent: false },
                  { val: pad2(cd.hours), unit: t.countdownUnits.hours, accent: false },
                  { val: pad2(cd.minutes), unit: t.countdownUnits.minutes, accent: false },
                  { val: pad2(cd.seconds), unit: t.countdownUnits.seconds, accent: true },
                ].map((block, idx) => (
                  <div
                    key={idx}
                    className={`countdown-tile rounded-2xl py-3 px-1.5 sm:px-2 text-center min-w-0 ${
                      block.accent
                        ? 'text-[#C81D34] ring-2 ring-[#F5C833]/85'
                        : 'text-[#141926]'
                    }`}
                  >
                    <div className="relative z-10 font-mono text-xl sm:text-[1.65rem] font-extrabold tabular-nums leading-none">
                      {block.val}
                    </div>
                    <div className="relative z-10 mt-1.5 text-[9px] sm:text-[10px] font-bold text-[#667085] uppercase tracking-wider truncate">
                      {block.unit}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => onNavigate({ view: 'countdown-setup' })}
                className="w-full sm:w-auto min-h-[54px] px-6 sm:px-8 py-3.5 rounded-2xl btn-ink-tactile text-white font-display font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2.5"
              >
                <Camera className="w-5 h-5 text-[#F5C833] shrink-0" />
                <span className="truncate">{t.home.startCountdownCamera}</span>
              </button>
            </div>
          </div>

          {/* Smiling Thick-Outlined Christmas Clock Mascot on sm+ */}
          <div className="hidden sm:flex items-end justify-end shrink-0 -mb-6 -me-2 pointer-events-none">
            <FestiveMascot kind="clock" className="w-44 h-44 lg:w-56 lg:h-56 animate-float-slow" />
          </div>
        </div>
      </section>

      {/* TACTILE BOARD-GAME SHELF (All 7 Core Sections) */}
      <section aria-labelledby="explore-heading">
        <div className="flex items-baseline justify-between mb-5">
          <h2
            id="explore-heading"
            className="font-display text-xl sm:text-2xl font-extrabold text-[#141926] tracking-tight"
          >
            {t.home.exploreTitle}
          </h2>
          <span className="text-xs font-mono font-semibold text-[#667085] tabular-nums">
            00:00 · {targetYear}
          </span>
        </div>

        {/* Full-width Featured Games Pine-Green Banner */}
        <button
          type="button"
          onClick={() => onNavigate({ view: 'tab', tab: 'games' })}
          className="w-full group relative overflow-hidden rounded-[26px] pattern-dots-green text-white p-6 sm:p-7 text-start min-h-[154px] flex flex-col justify-between mb-4 card-tactile"
        >
          <div className="relative z-10 max-w-md">
            <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight">
              {t.home.sections.games.title}
            </h3>
            <p className="mt-1.5 text-sm text-white/90 font-medium leading-snug">
              {t.home.sections.games.desc}
            </p>
          </div>
          <div className="relative z-10 mt-5 flex items-center gap-3">
            <span className="w-11 h-11 rounded-full bg-white text-[#141926] font-display font-black text-sm flex items-center justify-center shadow-sm tabular-nums">
              {GAMES_CATALOG.length}
            </span>
            <span className="text-xs sm:text-sm font-bold text-white/92">
              {t.home.liveCameraGames}
            </span>
          </div>
          <div className="absolute -bottom-4 -end-3 text-white/22 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-200 pointer-events-none">
            <SectionCornerIcon section="games" className="w-28 h-28 sm:w-36 sm:h-36" />
          </div>
        </button>

        {/* 2-Column Mobile / 3-Column Desktop Vibrant Christmas Patterned Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {/* 2. Yeni Yıl Geri Sayımı */}
          <button
            type="button"
            onClick={() => onNavigate({ view: 'countdown-setup' })}
            className="group relative overflow-hidden rounded-3xl pattern-stripes-red text-white p-4 sm:p-5 text-start min-h-[160px] flex flex-col justify-between card-tactile"
          >
            <div className="relative z-10">
              <h3 className="font-display text-[15px] sm:text-xl font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
                {t.home.sections.countdown.title}
              </h3>
              <p className="mt-1.5 text-xs text-white/90 leading-snug line-clamp-2 font-medium">
                {t.home.sections.countdown.desc}
              </p>
            </div>
            <div className="relative z-10 mt-4">
              <span className="font-mono text-xs font-bold text-[#FFF1C4] tracking-wider tabular-nums">
                00:00 · 9:16
              </span>
            </div>
            <div className="absolute -bottom-4 -end-3 text-white/22 group-hover:scale-110 transition-transform duration-200 pointer-events-none">
              <SectionCornerIcon section="countdown" className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>
          </button>

          {/* 3. Anı Bırak */}
          <button
            type="button"
            onClick={() => onNavigate({ view: 'memory-prompt-setup' })}
            className="group relative overflow-hidden rounded-3xl pattern-dots-berry text-white p-4 sm:p-5 text-start min-h-[160px] flex flex-col justify-between card-tactile"
          >
            <div className="relative z-10">
              <h3 className="font-display text-[15px] sm:text-xl font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
                {t.home.sections.leaveMemory.title}
              </h3>
              <p className="mt-1.5 text-xs text-white/90 leading-snug line-clamp-2 font-medium">
                {t.home.sections.leaveMemory.desc}
              </p>
            </div>
            <div className="relative z-10 mt-4">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white text-[#141926] font-display font-black text-xs shadow-xs tabular-nums">
                4
              </span>
            </div>
            <div className="absolute -bottom-4 -end-3 text-white/22 group-hover:scale-110 transition-transform duration-200 pointer-events-none">
              <SectionCornerIcon section="leaveMemory" className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>
          </button>

          {/* 4. Fotoğraf Kabini */}
          <button
            type="button"
            onClick={() => onNavigate({ view: 'photo-booth' })}
            className="group relative overflow-hidden rounded-3xl pattern-dots-gold text-[#141926] p-4 sm:p-5 text-start min-h-[160px] flex flex-col justify-between card-tactile"
          >
            <div className="relative z-10">
              <h3 className="font-display text-[15px] sm:text-xl font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
                {t.home.sections.photoBooth.title}
              </h3>
              <p className="mt-1.5 text-xs text-[#141926]/80 leading-snug line-clamp-2 font-semibold">
                {t.home.sections.photoBooth.desc}
              </p>
            </div>
            <div className="relative z-10 mt-4">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white text-[#141926] font-display font-black text-xs shadow-xs tabular-nums">
                4×
              </span>
            </div>
            <div className="absolute -bottom-4 -end-3 text-[#141926]/14 group-hover:scale-110 transition-transform duration-200 pointer-events-none">
              <SectionCornerIcon section="photoBooth" className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>
          </button>

          {/* 5. Zaman Kapsülü */}
          <button
            type="button"
            onClick={() => onNavigate({ view: 'time-capsule-hub' })}
            className="group relative overflow-hidden rounded-3xl pattern-stripes-frost text-white p-4 sm:p-5 text-start min-h-[160px] flex flex-col justify-between card-tactile"
          >
            <div className="relative z-10">
              <h3 className="font-display text-[15px] sm:text-xl font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
                {t.home.sections.timeCapsule.title}
              </h3>
              <p className="mt-1.5 text-xs text-white/90 leading-snug line-clamp-2 font-medium">
                {t.home.sections.timeCapsule.desc}
              </p>
            </div>
            <div className="relative z-10 mt-4">
              <span className="font-mono text-xs font-bold text-[#DCEEFF] tracking-wider tabular-nums">
                2028
              </span>
            </div>
            <div className="absolute -bottom-4 -end-3 text-white/22 group-hover:scale-110 transition-transform duration-200 pointer-events-none">
              <SectionCornerIcon section="timeCapsule" className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>
          </button>

          {/* 6. Hatıralarım */}
          <button
            type="button"
            onClick={() => onNavigate({ view: 'tab', tab: 'memories' })}
            className="group relative overflow-hidden rounded-3xl pattern-dots-midnight text-white p-4 sm:p-5 text-start min-h-[160px] flex flex-col justify-between card-tactile"
          >
            <div className="relative z-10">
              <h3 className="font-display text-[15px] sm:text-xl font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
                {t.home.sections.memories.title}
              </h3>
              <p className="mt-1.5 text-xs text-white/85 leading-snug line-clamp-2 font-medium">
                {t.home.sections.memories.desc}
              </p>
            </div>
            <div className="relative z-10 mt-4">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white text-[#141926] font-display font-black text-xs shadow-xs tabular-nums">
                {memoriesCount}
              </span>
            </div>
            <div className="absolute -bottom-4 -end-3 text-white/18 group-hover:scale-110 transition-transform duration-200 pointer-events-none">
              <SectionCornerIcon section="memories" className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>
          </button>

          {/* 7. Gecenin Filmi */}
          <button
            type="button"
            onClick={() => onNavigate({ view: 'night-movie' })}
            className="group relative overflow-hidden rounded-3xl pattern-stripes-green text-white p-4 sm:p-5 text-start min-h-[160px] flex flex-col justify-between card-tactile"
          >
            <div className="relative z-10">
              <h3 className="font-display text-[15px] sm:text-xl font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
                {t.home.sections.nightMovie.title}
              </h3>
              <p className="mt-1.5 text-xs text-white/90 leading-snug line-clamp-2 font-medium">
                {t.home.sections.nightMovie.desc}
              </p>
            </div>
            <div className="relative z-10 mt-4">
              <span className="font-mono text-xs font-bold text-[#DCFCE7] tracking-wider tabular-nums">
                9:16 · HD
              </span>
            </div>
            <div className="absolute -bottom-4 -end-3 text-white/22 group-hover:scale-110 transition-transform duration-200 pointer-events-none">
              <SectionCornerIcon section="nightMovie" className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>
          </button>
        </div>
      </section>

      {/* FEATURED GAMES QUICK SHELF */}
      <section aria-labelledby="featured-games-heading">
        <div className="flex items-center justify-between mb-5">
          <h2
            id="featured-games-heading"
            className="font-display text-xl sm:text-2xl font-extrabold text-[#141926] tracking-tight"
          >
            {t.home.featuredGames}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'tab', tab: 'games' })}
            className="min-h-[40px] text-sm font-bold text-[#C81D34] hover:text-[#961629] flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <span>{t.home.seeAllGames}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {featuredGames.map(({ game, idx }) => {
            const theme = getGameVisualTheme(idx);
            const textColor = theme.isLightBanner ? 'text-[#141926]' : 'text-white';
            const subColor = theme.isLightBanner ? 'text-[#141926]/80' : 'text-white/90';
            const cornerColor = theme.isLightBanner ? 'text-[#141926]/14' : 'text-white/22';

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onNavigate({ view: 'game-setup', gameId: game.id })}
                className={`group relative overflow-hidden rounded-3xl ${theme.patternClass} ${textColor} p-4 sm:p-5 text-start min-h-[154px] flex flex-col justify-between card-tactile`}
              >
                <div className="relative z-10 min-w-0">
                  <h3 className="font-display text-[15px] sm:text-lg font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
                    {game.title[lang]}
                  </h3>
                  <p className={`mt-1.5 text-xs ${subColor} line-clamp-2 font-medium`}>
                    {game.shortDesc[lang]}
                  </p>
                </div>

                <div className="relative z-10 mt-4 flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white text-[#141926] font-display font-black text-xs shadow-xs tabular-nums">
                    {game.supportsSolo ? '1+' : '2+'}
                  </span>
                  <span className={`font-mono text-xs font-bold tabular-nums ${subColor}`}>
                    {game.defaultConfig.secondsPerQuestion}s
                  </span>
                </div>

                <div
                  className={`absolute -bottom-4 -end-3 ${cornerColor} group-hover:scale-110 transition-transform duration-200 pointer-events-none`}
                >
                  <GameCornerIcon gameId={game.id} className="w-20 h-20" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <p className="text-center text-xs font-medium text-[#667085] pt-2">
        {t.home.privacyNote}
      </p>
    </div>
  );
}
