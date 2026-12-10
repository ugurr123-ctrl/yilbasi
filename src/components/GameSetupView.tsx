import { useEffect, useState } from 'react';
import { Camera, ChevronLeft, HelpCircle, Plus, User, Users, X } from 'lucide-react';
import { GAMES_CATALOG, getGameById } from '../data/games';
import { Translations } from '../i18n';
import { Difficulty, GameId, GameSessionConfig, Language, PlayerMode } from '../types';
import { FestiveMascot, getGameVisualTheme, HowToPlayModal } from './FestiveArt';

interface GameSetupViewProps {
  t: Translations;
  lang: Language;
  gameId: GameId;
  onBack: () => void;
  onLaunch: (config: GameSessionConfig) => void;
}

export function GameSetupView({ t, lang, gameId, onBack, onLaunch }: GameSetupViewProps) {
  const game = getGameById(gameId);
  const gameIndex = Math.max(
    0,
    GAMES_CATALOG.findIndex((g) => g.id === gameId)
  );
  const theme = getGameVisualTheme(gameIndex);
  const bannerText = theme.isLightBanner ? 'text-[#141926]' : 'text-white';
  const bannerSub = theme.isLightBanner ? 'text-[#141926]/80' : 'text-white/90';

  const [config, setConfig] = useState<GameSessionConfig>({ ...game.defaultConfig });
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [players, setPlayers] = useState<string[]>(() => [
    t.games.defaultPlayer(1),
    t.games.defaultPlayer(2),
  ]);
  const [newPlayerName, setNewPlayerName] = useState<string>('');

  useEffect(() => {
    setConfig({ ...game.defaultConfig });
  }, [game]);

  const setMode = (mode: PlayerMode) => setConfig((prev) => ({ ...prev, mode }));
  const setDifficulty = (difficulty: Difficulty) => setConfig((prev) => ({ ...prev, difficulty }));

  const addPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed) return;
    if (players.length >= 12) return;
    setPlayers((prev) => [...prev, trimmed]);
    setNewPlayerName('');
  };

  const removePlayer = (index: number) => {
    if (players.length <= 2) return;
    setPlayers((prev) => prev.filter((_, i) => i !== index));
  };

  const showPlayerRoster = config.mode === 'multi' || !game.supportsSolo;

  return (
    <div className="season-camera-setup min-h-screen bg-[#F8F5EE] text-[#141926] flex flex-col animate-view-enter">
      {/* Full-Bleed Patterned Christmas Header Banner */}
      <header className={`relative overflow-hidden ${theme.patternClass} ${bannerText} banner-header-depth season-camera-banner`}>
        <div className="max-w-2xl mx-auto px-5 sm:px-8 pt-safe pb-8">
          {/* Top navigation row */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={onBack}
              className={`min-h-[44px] -ms-2 px-2 flex items-center gap-1 font-bold text-sm hover:opacity-80 active:scale-95 transition-all ${bannerText}`}
            >
              <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
              <span>{t.games.title}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGuide(true)}
              aria-label={t.games.howToPlayLabel}
              className="w-11 h-11 rounded-full bg-white text-[#141926] shadow-[0_6px_16px_rgba(20,25,38,0.16)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>

          {/* Banner Title + Player Badge + Peeking Mascot */}
          <div className="mt-4 flex items-end justify-between gap-3">
            <div className="max-w-md min-w-0 flex-1 pb-1">
              <h1 className="font-display text-2xl sm:text-5xl font-black uppercase tracking-tight leading-[0.98] break-words text-balance drop-shadow-[0_2px_10px_rgba(20,25,38,0.14)]">
                {game.title[lang]}
              </h1>
              <p className={`mt-2.5 text-sm sm:text-base font-medium leading-snug ${bannerSub}`}>
                {game.shortDesc[lang]}
              </p>

              <div className="mt-5 flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-white text-[#141926] font-display font-black text-sm flex items-center justify-center shadow-[0_6px_14px_rgba(20,25,38,0.16)] tabular-nums shrink-0">
                  {game.supportsSolo ? '1+' : '2+'}
                </span>
                <span className={`font-mono font-bold text-xs tabular-nums tracking-wider ${bannerSub}`}>
                  {game.number} / {GAMES_CATALOG.length}
                </span>
              </div>
            </div>

            <div className="shrink-0 -mb-10 -me-2 pointer-events-none">
              <FestiveMascot kind={theme.mascot} className="w-24 h-24 sm:w-36 sm:h-36" />
            </div>
          </div>
        </div>
      </header>

      {/* Clean Light Setup Body */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-5 sm:px-8 pt-6 pb-36 space-y-7">
        <p className="text-sm sm:text-base text-[#545D70] leading-relaxed font-medium">
          {t.games.setupIntro}
        </p>

        {/* Player Mode */}
        {game.supportsSolo && game.supportsMulti && (
          <section className="space-y-2.5">
            <label className="block text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#767E8F]">
              {t.games.howWillYouPlay}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('solo')}
                className={`min-h-[54px] px-4 py-3 rounded-2xl border font-display font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap ${
                  config.mode === 'solo'
                    ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                    : 'surface-card text-[#141926] hover:border-[#CFC7B7]'
                }`}
              >
                <User className="w-4 h-4" />
                <span>{t.games.playersSolo}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('multi')}
                className={`min-h-[54px] px-4 py-3 rounded-2xl border font-display font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap ${
                  config.mode === 'multi'
                    ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                    : 'surface-card text-[#141926] hover:border-[#CFC7B7]'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>{t.games.playersMulti}</span>
              </button>
            </div>
          </section>
        )}

        {/* Interactive Player Roster */}
        {showPlayerRoster && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#767E8F]">
                {t.games.playersLabel}
              </label>
              <span className="text-xs font-extrabold text-[#C81D34] tabular-nums">
                {players.length} {t.games.playerUnit}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {players.map((name, idx) => (
                <div
                  key={`${name}-${idx}`}
                  className="surface-card inline-flex items-center gap-1.5 ps-3.5 pe-2 py-1.5 rounded-full text-sm font-semibold text-[#141926]"
                >
                  <span>{name}</span>
                  <button
                    type="button"
                    onClick={() => removePlayer(idx)}
                    disabled={players.length <= 2}
                    aria-label={`${t.camera.close}: ${name}`}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[#767E8F] hover:text-[#C81D34] disabled:opacity-30 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addPlayer();
                  }
                }}
                placeholder={t.games.addPlayerPlaceholder}
                className="surface-card flex-1 min-h-[50px] px-4 rounded-2xl text-sm font-medium text-[#141926] placeholder:text-[#98A0AE] focus:outline-none focus:border-[#C81D34] transition-colors"
              />
              <button
                type="button"
                onClick={addPlayer}
                aria-label={t.games.addPlayerAria}
                className="w-12 h-12 rounded-2xl btn-ink-tactile flex items-center justify-center shrink-0"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </section>
        )}

        {/* Category Selector */}
        {game.categories && (
          <section className="space-y-2.5">
            <label className="block text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#767E8F]">
              {t.games.category}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {game.categories.map((cat) => {
                const active = config.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, category: cat.id }))}
                    className={`min-h-[50px] px-4 py-2.5 rounded-2xl border text-sm font-bold transition-all active:scale-[0.98] truncate ${
                      active
                        ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                        : 'surface-card text-[#141926] hover:border-[#CFC7B7]'
                    }`}
                  >
                    {cat.labels[lang]}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Difficulty Selector */}
        {game.supportsDifficulty && (
          <section className="space-y-2.5">
            <label className="block text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#767E8F]">
              {t.games.difficulty}
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => {
                const active = config.difficulty === diff;
                const label =
                  diff === 'easy'
                    ? t.games.easy
                    : diff === 'medium'
                    ? t.games.medium
                    : t.games.hard;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`min-h-[50px] px-3 py-2.5 rounded-2xl border text-sm font-bold transition-all active:scale-[0.98] whitespace-nowrap ${
                      active
                        ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                        : 'surface-card text-[#141926] hover:border-[#CFC7B7]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Question Count Selector */}
        {game.questionCountOptions.length > 1 && (
          <section className="space-y-2.5">
            <label className="block text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#767E8F]">
              {t.games.questions}
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {game.questionCountOptions.map((count) => {
                const active = config.questionCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, questionCount: count }))}
                    className={`min-h-[50px] px-3 py-2.5 rounded-2xl border text-sm font-mono tabular-nums font-bold transition-all active:scale-[0.98] ${
                      active
                        ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                        : 'surface-card text-[#141926] hover:border-[#CFC7B7]'
                    }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Seconds per Turn Selector */}
        {game.secondsOptions.length > 1 && (
          <section className="space-y-2.5">
            <label className="block text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#767E8F]">
              {game.id === 'stop-at-zero'
                ? t.games.targetSecond
                : game.id === 'voice-jump'
                ? t.games.runDuration
                : game.id === 'word-bomb'
                ? t.games.maxFuseTime
                : t.games.secondsPerTurn}
            </label>
            <div className="flex items-center gap-2.5">
              {game.secondsOptions.map((sec) => {
                const active = config.secondsPerQuestion === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, secondsPerQuestion: sec }))}
                    className={`flex-1 min-h-[50px] px-3 py-2.5 rounded-2xl border text-sm font-mono tabular-nums font-bold transition-all active:scale-[0.98] ${
                      active
                        ? 'bg-[#141926] border-[#141926] text-white shadow-[0_8px_18px_rgba(20,25,38,0.18)]'
                        : 'surface-card text-[#141926] hover:border-[#CFC7B7]'
                    }`}
                  >
                    {sec}s
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-20 px-5 pt-5 pb-5 pb-safe season-camera-dock bg-gradient-to-t from-[#F8F5EE] via-[#F8F5EE]/95 to-transparent">
        <div className="max-w-2xl mx-auto space-y-2">
          <button
            type="button"
            onClick={() =>
              onLaunch({
                ...config,
                players: showPlayerRoster ? players : undefined,
              })
            }
            className="w-full min-h-[56px] px-6 py-3.5 rounded-2xl btn-primary-festive font-display font-extrabold text-base tracking-wide flex items-center justify-center gap-2.5"
          >
            <Camera className="w-5 h-5 text-[#F5C833]" />
            <span>{t.games.startCamera}</span>
          </button>
          <p className="text-center text-[11px] font-medium text-[#767E8F]">
            {t.games.setupCameraHint}
          </p>
        </div>
      </div>

      {/* Illustrated 3-Step How To Play Modal (IMG_7455) */}
      <HowToPlayModal
        open={showGuide}
        lang={lang}
        gameTitle={game.title[lang]}
        gameDesc={game.shortDesc[lang]}
        onClose={() => setShowGuide(false)}
      />
    </div>
  );
}
