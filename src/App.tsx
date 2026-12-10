/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Clock3, Crown, Gamepad2, Globe, Home } from 'lucide-react';
import { TRANSLATIONS, detectInitialLanguage, getLanguageMeta } from './i18n';
import { AppScreen, Language, NavTab, StoredMemory } from './types';
import { getAllMemories } from './lib/storage';
import { syncClockOffset } from './lib/clock';
import { HomeView } from './components/HomeView';
import { GamesHubView } from './components/GamesHubView';
import { CameraHubView } from './components/CameraHubView';
import { MemoriesView } from './components/MemoriesView';
import { GameSetupView } from './components/GameSetupView';
import { GameCameraSession } from './components/GameCameraSession';
import { CountdownCameraView } from './components/CountdownCameraView';
import { MemoryPromptView } from './components/MemoryPromptView';
import { PhotoBoothView } from './components/PhotoBoothView';
import { TimeCapsuleView } from './components/TimeCapsuleView';
import { NightMovieView } from './components/NightMovieView';
import { NewYearAmbientBg } from './components/NewYearAmbientBg';
import { PremiumView } from './components/PremiumView';
import { isIOSPremium, premiumBridge, type PremiumBridge } from './lib/premium';
import { canPlayGame, isFreeVideoGame } from './lib/gameAccess';
import { useGameEntitlement } from './lib/useGameEntitlement';
import { LanguageSelectorModal } from './components/LanguageSelectorModal';

import { GAMES, type Category, type SeasonalGame } from './seasonal/catalog';
import { SeasonalHome, SeasonalHub, VideoShelf } from './seasonal/Hub';
import { SeasonalSession } from './seasonal/Session';
import './seasonal/polish.css';
import './seasonal/social-polish.css';
import './seasonal/christmas-polish.css';
import './seasonal/year-polish.css';
import { seasonText } from './seasonal/l10n';
import { GAMES_CATALOG } from './data/games';

const countdownLabel:Record<Language,string>={tr:'Geri Sayım',en:'Countdown',es:'Cuenta atrás',fr:'Compte à rebours',de:'Countdown',it:'Conto alla rovescia',pt:'Contagem',ru:'Отсчёт',ar:'العد التنازلي',ja:'カウントダウン',ko:'카운트다운',zh:'倒计时'};

const livePayments = {native: isIOSPremium, bridge: premiumBridge};
type AppOptions = { payments?: {native:boolean; bridge:PremiumBridge} };

export default function App({ payments = livePayments }: AppOptions = {}) {
  const verifiedEntitlement = useGameEntitlement(payments.native, payments.bridge);
  const premiumGamesAllowed = !payments.native || verifiedEntitlement;
  const [lang, setLang] = useState<Language>(() => detectInitialLanguage());
  const [premiumOpen, setPremiumOpen] = useState(false);
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [screen, setScreen] = useState<AppScreen>({ view: 'tab', tab: 'home' });
  const [category,setCategory]=useState<Category|null>(null);
  const [seasonRun,setSeasonRun]=useState<{game?:SeasonalGame;team?:boolean}|null>(null);
  const navigate=(next:AppScreen) => {
    if ((next.view==='game-setup' || next.view==='game-play') && !canPlayGame('video',next.gameId,payments.native,verifiedEntitlement)) {
      setPremiumOpen(true);
      return;
    }
    if (next.view==='game-setup') setCategory('video');
    setScreen(next);
  };
  const selectSeasonal=(game:SeasonalGame,team:boolean)=>{
    if (!canPlayGame('seasonal',game[0],payments.native,verifiedEntitlement)) {setPremiumOpen(true);return;}
    setSeasonRun({game,team});
  };
  const selectCategory=(key:Category)=>{setCategory(key);setScreen({view:'tab',tab:'games'});};
  const [memories, setMemories] = useState<StoredMemory[]>([]);

  const t = TRANSLATIONS[lang];
  const langMeta = getLanguageMeta(lang);

  const loadMemories = useCallback(async () => {
    try {
      const items = await getAllMemories();
      setMemories(items);
    } catch {
      // IndexedDB unavailable in private sandbox
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = langMeta.locale;
    document.documentElement.dir = langMeta.dir;
    document.title = `${t.brand} — ${t.slogan}`;
  }, [langMeta.locale, langMeta.dir, t.brand, t.slogan]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [screen]);

  useEffect(() => {
    loadMemories();
    syncClockOffset();
  }, [loadMemories]);

  // Check if any sealed time capsule just unlocked and notify locally if granted
  useEffect(() => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const now = Date.now();
    const due = memories.find(
      (m) => m.category === 'capsule' && m.unlockAt && m.unlockAt <= now && !m.unlockedEarly
    );
    if (due) {
      const notifiedKey = `capsule_notified_${due.id}`;
      if (!localStorage.getItem(notifiedKey)) {
        localStorage.setItem(notifiedKey, '1');
        try {
          new Notification(t.timeCapsule.notificationTitle, {
            body: due.title,
          });
        } catch {
          // Ignored
        }
      }
    }
  }, [memories, t.timeCapsule.notificationTitle]);

  const handleSelectLanguage = (next: Language) => {
    setLang(next);
    try {
      localStorage.setItem('midnight_0000_lang', next);
    } catch {
      // Ignored in private storage modes
    }
    const nextMeta = getLanguageMeta(next);
    document.documentElement.lang = nextMeta.locale;
    document.documentElement.dir = nextMeta.dir;
  };

  useEffect(()=>{
    window.scrollTo({top:0,behavior:'instant' as ScrollBehavior});
  },[category,seasonRun]);

  const blockedVideo = (screen.view==='game-setup' || screen.view==='game-play') &&
    !canPlayGame('video',screen.gameId,payments.native,verifiedEntitlement);
  const blockedSeasonal = !!seasonRun?.game &&
    !canPlayGame('seasonal',seasonRun.game[0],payments.native,verifiedEntitlement);
  if (payments.native && (premiumOpen || blockedVideo || blockedSeasonal)) return <PremiumView lang={lang} bridge={payments.bridge}
    onBack={()=>{
      setPremiumOpen(false);
      if (blockedVideo) {setCategory('video');setScreen({view:'tab',tab:'games'});}
      if (blockedSeasonal) setSeasonRun(null);
    }}/>;
  if(seasonRun) return <SeasonalSession game={seasonRun.game} team={seasonRun.team} lang={lang} premiumGamesAllowed={premiumGamesAllowed} onClose={()=>setSeasonRun(null)}/>;

  // Full-screen dedicated modal / camera workflows
  if (screen.view === 'game-setup') {
    return (
      <GameSetupView
        t={t}
        lang={lang}
        gameId={screen.gameId}
        onBack={() => setScreen({ view: 'tab', tab: 'games' })}
        onLaunch={(config) =>
          navigate({ view: 'game-play', gameId: screen.gameId, config })
        }
      />
    );
  }

  if (screen.view === 'game-play') {
    return (
      <GameCameraSession
        t={t}
        lang={lang}
        gameId={screen.gameId}
        config={screen.config}
        onClose={() => setScreen({ view: 'tab', tab: 'games' })}
        onMemorySaved={loadMemories}
      />
    );
  }

  if (screen.view === 'countdown-setup' || screen.view === 'countdown-live') {
    return (
      <CountdownCameraView
        t={t}
        lang={lang}
        initialMode={screen.view === 'countdown-live' ? 'live' : 'setup'}
        initialPreview={screen.view === 'countdown-live' ? screen.previewMode : false}
        initialVoice={screen.view === 'countdown-live' ? screen.voiceEnabled : true}
        onClose={() => setScreen({ view: 'tab', tab: 'home' })}
        onMemorySaved={loadMemories}
      />
    );
  }

  if (screen.view === 'memory-prompt-setup' || screen.view === 'memory-prompt-live') {
    return (
      <MemoryPromptView
        t={t}
        initialCategory={screen.categoryId}
        onClose={() => setScreen({ view: 'tab', tab: 'home' })}
        onMemorySaved={loadMemories}
      />
    );
  }

  if (screen.view === 'photo-booth') {
    return (
      <PhotoBoothView
        t={t}
        lang={lang}
        onClose={() => setScreen({ view: 'tab', tab: 'home' })}
        onMemorySaved={loadMemories}
      />
    );
  }

  if (screen.view === 'time-capsule-hub') {
    return (
      <TimeCapsuleView
        t={t}
        lang={lang}
        capsules={memories.filter((m) => m.category === 'capsule')}
        onClose={() => setScreen({ view: 'tab', tab: 'home' })}
        onMemorySaved={loadMemories}
      />
    );
  }

  if (screen.view === 'night-movie') {
    return (
      <NightMovieView
        t={t}
        memories={memories}
        onClose={() => setScreen({ view: 'tab', tab: 'home' })}
        onMemorySaved={loadMemories}
      />
    );
  }

  const activeTab: NavTab = screen.view === 'tab' ? screen.tab : 'home';

  const navItems: { id: 'home'|'games'|'countdown'|'premium'; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'games', label: t.nav.games, icon: Gamepad2 },
    { id: 'countdown', label: countdownLabel[lang], icon: Clock3 },
  ];

  if(payments.native) navItems.push({id:'premium',label:'Premium',icon:Crown});

  const openNav=(id:typeof navItems[number]['id'])=>{
    if(id==='premium'){setPremiumOpen(true);return;}
    if(id==='countdown'){setScreen({view:'countdown-setup'});return;}
    if(id==='games')setCategory(null);
    setScreen({view:'tab',tab:id});
  };

  return (
    <div className="relative min-h-screen bg-[#F8F5EE] text-[#141926] flex flex-col overflow-x-hidden">
      <NewYearAmbientBg />
      <LanguageSelectorModal
        open={langModalOpen}
        lang={lang}
        t={t}
        onSelect={handleSelectLanguage}
        onClose={() => setLangModalOpen(false)}
        gameCount={GAMES.length+GAMES_CATALOG.length}
      />
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-[#FFFDF9]/90 backdrop-blur-xl border-b border-[#E7E0D2] shadow-[0_2px_14px_-8px_rgba(20,25,38,0.12)]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setScreen({ view: 'tab', tab: 'home' })}
            className="font-display text-lg sm:text-2xl font-black tracking-tight text-[#C81D34] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 tabular-nums"
          >
            Christmas Box
          </button>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openNav(item.id)}
                  aria-current={active?'page':undefined}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#141926]'
                      : 'text-[#667085] hover:text-[#141926]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[11px] h-[2.5px] rounded-full bg-[#C81D34]" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setLangModalOpen(true)}
            aria-label={t.languagePicker.title}
            className="min-h-[38px] px-3.5 rounded-xl bg-white border border-[#E5DEC9] text-xs font-mono font-bold text-[#141926] hover:border-[#C81D34] shadow-2xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[#C81D34]" />
            <span>{langMeta.shortLabel}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main key={activeTab} className="relative z-10 flex-1 animate-view-enter">
        {activeTab === 'home' && (
          <HomeView
            t={t}
            lang={lang}
            memoriesCount={memories.length}
            onNavigate={(next)=>{if(next.view==='tab'&&next.tab==='games')setCategory('video');navigate(next);}}
            premiumTiers={payments.native}
            leadShelf={<VideoShelf lang={lang} count={GAMES_CATALOG.length} onCategory={selectCategory}/>}
            featuredShelf={<SeasonalHome lang={lang} onCategory={selectCategory} onParty={()=>setSeasonRun({})}/>}
          />
        )}
        {activeTab === 'games' && (category==='video'?<>
          <div className="season-shelf w-full max-w-6xl mx-auto px-4 sm:px-8 pt-5">
            <button type="button" className="season-secondary season-back" onClick={()=>setCategory(null)}><ArrowLeft size={16}/>{seasonText(lang,'All categories','Tüm kategoriler')}</button>
          </div>
          <GamesHubView t={t} lang={lang} premiumTiers={payments.native} onSelectGame={(gameId)=>navigate({view:'game-setup',gameId})}/>
        </>:<SeasonalHub key={category??'all'} lang={lang} count={GAMES_CATALOG.length} category={category} onCategory={selectCategory}
          onParty={()=>setSeasonRun({})} onBack={()=>setCategory(null)} onPick={selectSeasonal} premiumTiers={payments.native}/>)}
        {activeTab === 'camera' && (
          <CameraHubView t={t} onNavigate={navigate} allowVideo={(id)=>premiumGamesAllowed||isFreeVideoGame(id)} />
        )}
        {activeTab === 'memories' && (
          <MemoriesView
            t={t}
            lang={lang}
            memories={memories}
            onRefresh={loadMemories}
            onOpenNightMovie={() => setScreen({ view: 'night-movie' })}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label={seasonText(lang,"Primary Navigation","Ana menü")}
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFDF9]/92 backdrop-blur-xl border-t border-[#E7E0D2] shadow-[0_-6px_24px_-12px_rgba(20,25,38,0.16)] pb-safe"
      >
        <div className={`grid ${payments.native ? "grid-cols-4" : "grid-cols-3"} h-16 items-center px-1`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openNav(item.id)}
                  aria-current={active?'page':undefined}
                className={`relative min-h-[48px] min-w-0 px-1 flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#C81D34]' : 'text-[#667085] hover:text-[#141926]'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-10 h-7 rounded-xl transition-colors ${
                    active ? 'bg-[#C81D34]/10' : 'bg-transparent'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                </span>
                <span className={`max-w-full truncate text-[10px] sm:text-[11px] tracking-tight ${active ? 'font-bold' : 'font-semibold'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
