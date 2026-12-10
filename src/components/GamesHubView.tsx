import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GamePremiumBadge } from './GamePremiumBadge';
import { isFreeVideoGame } from '../lib/gameAccess';
import { GameCategoryTag, GAMES_CATALOG } from '../data/games';
import { Translations } from '../i18n';
import { getLanguageMeta } from '../i18n/languages';
import { GameId, Language } from '../types';
import { FestiveMascot, GameCornerIcon, getGameVisualTheme } from './FestiveArt';

interface GamesHubViewProps {
  t: Translations;
  lang: Language;
  onSelectGame: (gameId: GameId) => void;
  premiumTiers?: boolean;
}

type FilterOption = 'all' | GameCategoryTag;

export function GamesHubView({ t, lang, onSelectGame, premiumTiers = false }: GamesHubViewProps) {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [query, setQuery] = useState<string>('');

  const filterTabs: { id: FilterOption; label: string }[] = [
    { id: 'all', label: t.games.filterAll },
    { id: 'party', label: t.games.filterParty },
    { id: 'music', label: t.games.filterMusic },
    { id: 'quiz', label: t.games.filterQuiz },
    { id: 'challenge', label: t.games.filterChallenge },
  ];

  const filteredGames = useMemo(() => {
    const locale = getLanguageMeta(lang).locale;
    const q = query.trim().toLocaleLowerCase(locale);
    const catalog = GAMES_CATALOG.map((game, idx) => ({ game, idx }));
    if (premiumTiers) catalog.sort((a,b) => Number(isFreeVideoGame(b.game.id))-Number(isFreeVideoGame(a.game.id)));
    return catalog.filter(({ game }) => {
      if (filter !== 'all' && game.tag !== filter) return false;
      if (!q) return true;
      return (
        game.title[lang].toLocaleLowerCase(locale).includes(q) ||
        game.shortDesc[lang].toLocaleLowerCase(locale).includes(q)
      );
    });
  }, [filter, lang, query, premiumTiers]);

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 pt-6 pb-28 md:pb-16">
      {/* Christmas Pine Green Diagonal-Stripe Header Banner */}
      <section className="relative rounded-[28px] overflow-hidden pattern-stripes-green text-white p-6 sm:p-9 mb-7 hero-stage-depth">
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="max-w-lg min-w-0 flex-1">
            <h1 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[0.95] break-words text-balance">
              {t.games.title}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-white/90 font-medium leading-relaxed">
              {t.games.subtitle}
            </p>
            <div className="mt-5 flex items-center gap-3">
              <span className="w-11 h-11 rounded-full bg-white text-[#141926] font-display font-black text-sm flex items-center justify-center shadow-sm tabular-nums shrink-0">
                {GAMES_CATALOG.length}
              </span>
              <span className="text-xs sm:text-sm font-bold text-white/92">
                {t.games.tapToConfigure}
              </span>
            </div>
          </div>

          <div className="shrink-0 -mb-6 -me-2 pointer-events-none">
            <FestiveMascot kind="ornament" className="w-24 h-24 sm:w-36 sm:h-36 animate-float-slow" />
          </div>
        </div>
      </section>

      {/* Segmented Filter Tabs + Elevated Search Input */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 mb-7">
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#EFEAE0]/90 border border-[#E5DEC9] overflow-x-auto">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#141926] shadow-xs'
                    : 'text-[#5A6275] hover:text-[#141926]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#667085] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.games.searchPlaceholder}
            className="w-full min-h-[46px] ps-10 pe-4 rounded-2xl surface-card text-sm text-[#141926] placeholder:text-[#8E96A4] focus:outline-none focus:border-[#C81D34]"
          />
        </div>
      </div>

      {/* Section Header */}
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#141926] tracking-tight">
          {t.games.chooseGame}
        </h2>
        <span className="text-xs font-mono font-semibold text-[#667085] tabular-nums">
          {filteredGames.length} / {GAMES_CATALOG.length}
        </span>
      </div>

      {/* Tactile Patterned Deck Cards Grid */}
      {filteredGames.length === 0 ? (
        <div className="py-14 px-6 rounded-3xl surface-card text-center">
          <div className="flex justify-center mb-4">
            <FestiveMascot kind="ornament" className="w-20 h-20" />
          </div>
          <p className="font-display text-lg font-extrabold text-[#141926]">
            {t.games.noMatches}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="mt-5 min-h-[44px] px-6 rounded-2xl btn-ink-tactile text-white text-xs font-display font-bold"
          >
            {t.games.showAll} ({GAMES_CATALOG.length})
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
          {filteredGames.map(({ game, idx }) => {
            const theme = getGameVisualTheme(idx);
            const textColor = theme.isLightBanner ? 'text-[#141926]' : 'text-white';
            const subColor = theme.isLightBanner ? 'text-[#141926]/80' : 'text-white/90';
            const cornerColor = theme.isLightBanner ? 'text-[#141926]/14' : 'text-white/22';

            return (
              <button
                key={game.id}
                data-video-game={game.id}
                type="button"
                onClick={() => onSelectGame(game.id)}
                className={`group relative overflow-hidden rounded-3xl ${theme.patternClass} ${textColor} p-4 sm:p-5 text-start min-h-[168px] flex flex-col justify-between card-tactile`}
              >
                <div className="relative z-10 min-w-0">
                  <h3 className="font-display text-[15px] sm:text-lg font-black uppercase leading-tight break-words [overflow-wrap:anywhere]">
                    {game.title[lang]}
                  </h3>
                  {premiumTiers && !isFreeVideoGame(game.id) && <GamePremiumBadge/>}
                  <p className={`mt-1.5 text-xs ${subColor} leading-snug line-clamp-2 font-medium`}>
                    {game.shortDesc[lang]}
                  </p>
                </div>

                <div className="relative z-10 mt-4 flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white text-[#141926] font-display font-black text-xs shadow-xs tabular-nums shrink-0">
                    {game.supportsSolo ? '1+' : '2+'}
                  </span>
                  <span className={`font-mono text-xs font-bold tabular-nums ${subColor}`}>
                    {game.defaultConfig.secondsPerQuestion}s
                  </span>
                </div>

                <div
                  className={`absolute -bottom-4 -end-3 ${cornerColor} group-hover:scale-110 transition-transform duration-200 pointer-events-none`}
                >
                  <GameCornerIcon gameId={game.id} className="w-20 h-20 sm:w-24 sm:h-24" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
