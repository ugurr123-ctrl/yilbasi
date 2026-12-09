import { useEffect, useState } from 'react';
import {
  Bomb,
  Camera,
  ChevronLeft,
  Clock,
  Film,
  Flame,
  FolderHeart,
  Gamepad2,
  Gift,
  Globe,
  Heart,
  Hourglass,
  ListOrdered,
  Mic,
  Music,
  ScanFace,
  ShieldCheck,
  Shuffle,
  Smile,
  Smartphone,
  Sparkles,
  Timer,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import { GameId, Language } from '../types';

export type PatternThemeKey =
  | 'dots-red'
  | 'dots-green'
  | 'stripes-green'
  | 'stripes-red'
  | 'dots-gold'
  | 'stripes-ginger'
  | 'dots-berry'
  | 'dots-midnight'
  | 'stripes-frost'
  | 'stripes-plum';

export interface CardThemeStyle {
  patternClass: string;
  isLightBanner?: boolean;
  mascot: MascotKind;
}

export type MascotKind = 'ornament' | 'gift' | 'clock' | 'camera' | 'tree' | 'star';

export const PATTERN_CLASSES: Record<PatternThemeKey, string> = {
  'dots-red': 'pattern-dots-red',
  'dots-green': 'pattern-dots-green',
  'stripes-green': 'pattern-stripes-green',
  'stripes-red': 'pattern-stripes-red',
  'dots-gold': 'pattern-dots-gold',
  'stripes-ginger': 'pattern-stripes-ginger',
  'dots-berry': 'pattern-dots-berry',
  'dots-midnight': 'pattern-dots-midnight',
  'stripes-frost': 'pattern-stripes-frost',
  'stripes-plum': 'pattern-stripes-plum',
};

const CHRISTMAS_GAME_THEMES: PatternThemeKey[] = [
  'dots-red',
  'dots-green',
  'stripes-green',
  'stripes-ginger',
  'dots-berry',
  'dots-gold',
  'stripes-red',
  'stripes-frost',
  'dots-midnight',
  'stripes-plum',
];

const MASCOT_CYCLE: MascotKind[] = ['ornament', 'gift', 'tree', 'star', 'clock', 'camera'];

export function getGameVisualTheme(gameIndex: number): CardThemeStyle {
  const key = CHRISTMAS_GAME_THEMES[gameIndex % CHRISTMAS_GAME_THEMES.length];
  return {
    patternClass: PATTERN_CLASSES[key],
    isLightBanner: key === 'dots-gold',
    mascot: MASCOT_CYCLE[gameIndex % MASCOT_CYCLE.length],
  };
}

/**
 * Playful flat-vector Christmas mascots with thick dark ink outlines (#151926),
 * directly inspired by the smiling candle / bottle / eye illustrations in the reference screens.
 */
export function FestiveMascot({
  kind,
  className = 'w-28 h-28 sm:w-32 sm:h-32',
}: {
  kind: MascotKind;
  className?: string;
}) {
  if (kind === 'ornament') {
    return (
      <svg viewBox="0 0 140 140" className={`${className} drop-shadow-[0_6px_12px_rgba(20,25,38,0.18)]`} aria-hidden="true">
        {/* Hook & Gold Cap */}
        <path d="M70 9 C61 9 59 22 70 24 C81 22 79 9 70 9 Z" fill="none" stroke="#141926" strokeWidth="4.5" strokeLinecap="round" />
        <rect x="54" y="21" width="32" height="17" rx="5" fill="#F5C833" stroke="#141926" strokeWidth="4.5" />
        <rect x="59" y="25" width="9" height="4" rx="2" fill="#FFF4C2" opacity="0.85" />
        {/* Bauble Body */}
        <circle cx="70" cy="83" r="46" fill="#FFFFFF" stroke="#141926" strokeWidth="4.5" />
        {/* Soft inner warm shading */}
        <path d="M108 62 A42 42 0 0 1 42 117 A45 45 0 0 0 108 62 Z" fill="#F0ECE2" />
        {/* Specular shine crescent */}
        <path d="M38 66 C40 53 48 45 58 43" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.95" />
        {/* Festive Red-Green Ribbon Stripes */}
        <path d="M27 97 Q70 113 113 97" fill="none" stroke="#C81D34" strokeWidth="8.5" strokeLinecap="round" />
        <path d="M36 113 Q70 124 104 113" fill="none" stroke="#149650" strokeWidth="6.5" strokeLinecap="round" />
        {/* Cute Eyes & Rosy Cheeks */}
        <path d="M50 74 Q55 66 61 74" fill="none" stroke="#141926" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M79 74 Q85 66 90 74" fill="none" stroke="#141926" strokeWidth="4.2" strokeLinecap="round" />
        <ellipse cx="44" cy="82" rx="6.5" ry="3.8" fill="#FF97A4" />
        <ellipse cx="96" cy="82" rx="6.5" ry="3.8" fill="#FF97A4" />
        <path d="M62 82 Q70 91 78 82" fill="none" stroke="#141926" strokeWidth="4" strokeLinecap="round" />
        {/* Holly leaves & berries on top */}
        <path d="M56 34 C41 25 35 38 46 47 C54 45 58 40 56 34 Z" fill="#149650" stroke="#141926" strokeWidth="3.5" />
        <path d="M84 34 C99 25 105 38 94 47 C86 45 82 40 84 34 Z" fill="#149650" stroke="#141926" strokeWidth="3.5" />
        <circle cx="70" cy="38" r="6" fill="#C81D34" stroke="#141926" strokeWidth="3" />
        <circle cx="68" cy="36" r="1.6" fill="#FFFFFF" />
        {/* Tiny gold sparkle */}
        <path d="M122 36 L124 41 L129 43 L124 45 L122 50 L120 45 L115 43 L120 41 Z" fill="#F5C833" stroke="#141926" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }

  if (kind === 'gift') {
    return (
      <svg viewBox="0 0 140 140" className={`${className} drop-shadow-[0_6px_12px_rgba(20,25,38,0.18)]`} aria-hidden="true">
        {/* Bow Loops */}
        <path d="M70 38 C51 12 30 23 43 40 C52 44 64 42 70 38 Z" fill="#C81D34" stroke="#141926" strokeWidth="4.5" />
        <path d="M70 38 C89 12 110 23 97 40 C88 44 76 42 70 38 Z" fill="#C81D34" stroke="#141926" strokeWidth="4.5" />
        <circle cx="70" cy="37" r="7" fill="#F5C833" stroke="#141926" strokeWidth="3.5" />
        {/* Box Lid */}
        <rect x="21" y="38" width="98" height="22" rx="8" fill="#FFFFFF" stroke="#141926" strokeWidth="4.5" />
        {/* Box Body */}
        <rect x="27" y="58" width="86" height="68" rx="11" fill="#FFFDF8" stroke="#141926" strokeWidth="4.5" />
        <rect x="29" y="114" width="82" height="10" rx="5" fill="#EDE7DA" />
        {/* Vertical Ribbon */}
        <rect x="61" y="38" width="18" height="88" fill="#C81D34" stroke="#141926" strokeWidth="4" />
        {/* Cute Face Sticker */}
        <rect x="39" y="69" width="62" height="44" rx="13" fill="#FFFFFF" stroke="#141926" strokeWidth="3.8" />
        <circle cx="56" cy="86" r="4.5" fill="#141926" />
        <circle cx="54.5" cy="84.5" r="1.5" fill="#FFFFFF" />
        <circle cx="84" cy="86" r="4.5" fill="#141926" />
        <circle cx="82.5" cy="84.5" r="1.5" fill="#FFFFFF" />
        <ellipse cx="48" cy="95" rx="5.5" ry="3.2" fill="#FF97A4" />
        <ellipse cx="92" cy="95" rx="5.5" ry="3.2" fill="#FF97A4" />
        <path d="M63 94 Q70 103 77 94" fill="none" stroke="#141926" strokeWidth="3.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'tree') {
    return (
      <svg viewBox="0 0 140 140" className={`${className} drop-shadow-[0_6px_12px_rgba(20,25,38,0.18)]`} aria-hidden="true">
        {/* Star Topper */}
        <polygon
          points="70,6 75,19 89,19 78,27 82,40 70,32 58,40 62,27 51,19 65,19"
          fill="#F5C833"
          stroke="#141926"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        {/* Pine Tree Silhouette */}
        <path
          d="M70 30 L107 74 L92 74 L117 114 L23 114 L48 74 L33 74 Z"
          fill="#FFFFFF"
          stroke="#141926"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Ornaments with specular shine */}
        <circle cx="51" cy="98" r="6.5" fill="#C81D34" stroke="#141926" strokeWidth="3" />
        <circle cx="49" cy="96" r="1.6" fill="#FFFFFF" />
        <circle cx="89" cy="100" r="6.5" fill="#F5C833" stroke="#141926" strokeWidth="3" />
        <circle cx="87" cy="98" r="1.6" fill="#FFFFFF" />
        <circle cx="70" cy="104" r="5.5" fill="#149650" stroke="#141926" strokeWidth="3" />
        {/* Smiling Face */}
        <circle cx="59" cy="69" r="4.3" fill="#141926" />
        <circle cx="57.7" cy="67.7" r="1.4" fill="#FFFFFF" />
        <path d="M77 69 Q82 63 88 69" fill="none" stroke="#141926" strokeWidth="3.8" strokeLinecap="round" />
        <ellipse cx="51" cy="78" rx="5.5" ry="3.2" fill="#FF97A4" />
        <ellipse cx="90" cy="78" rx="5.5" ry="3.2" fill="#FF97A4" />
        <path d="M63 78 Q70 86 77 78" fill="none" stroke="#141926" strokeWidth="3.8" strokeLinecap="round" />
        {/* Trunk */}
        <rect x="60" y="114" width="20" height="16" rx="4" fill="#9A5B13" stroke="#141926" strokeWidth="4" />
      </svg>
    );
  }

  if (kind === 'clock') {
    return (
      <svg viewBox="0 0 140 140" className={`${className} drop-shadow-[0_8px_16px_rgba(20,25,38,0.22)]`} aria-hidden="true">
        {/* Twin Bells */}
        <circle cx="34" cy="36" r="16" fill="#F5C833" stroke="#141926" strokeWidth="4.5" />
        <circle cx="29" cy="31" r="3.5" fill="#FFF4C2" />
        <circle cx="106" cy="36" r="16" fill="#F5C833" stroke="#141926" strokeWidth="4.5" />
        <circle cx="101" cy="31" r="3.5" fill="#FFF4C2" />
        {/* Santa Hat on Top */}
        <path d="M48 33 C59 5 89 7 100 28 Z" fill="#C81D34" stroke="#141926" strokeWidth="4.2" strokeLinejoin="round" />
        <rect x="46" y="29" width="54" height="10" rx="5" fill="#FFFFFF" stroke="#141926" strokeWidth="3.5" />
        <circle cx="102" cy="24" r="7.5" fill="#FFFFFF" stroke="#141926" strokeWidth="3.5" />
        {/* Clock Body */}
        <circle cx="70" cy="82" r="44" fill="#FFFFFF" stroke="#141926" strokeWidth="4.5" />
        <circle cx="70" cy="82" r="35" fill="#FFFDF7" stroke="#149650" strokeWidth="3.2" strokeDasharray="6 6" />
        {/* 00:00 Midnight Hands */}
        <line x1="70" y1="82" x2="70" y2="55" stroke="#C81D34" strokeWidth="5.2" strokeLinecap="round" />
        <circle cx="70" cy="82" r="5" fill="#141926" />
        {/* Cute Smile with eye shine */}
        <circle cx="54" cy="89" r="4" fill="#141926" />
        <circle cx="52.8" cy="87.8" r="1.3" fill="#FFFFFF" />
        <circle cx="86" cy="89" r="4" fill="#141926" />
        <circle cx="84.8" cy="87.8" r="1.3" fill="#FFFFFF" />
        <ellipse cx="46" cy="96" rx="5.5" ry="3.2" fill="#FF97A4" />
        <ellipse cx="94" cy="96" rx="5.5" ry="3.2" fill="#FF97A4" />
        <path d="M62 96 Q70 104 78 96" fill="none" stroke="#141926" strokeWidth="3.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'camera') {
    return (
      <svg viewBox="0 0 140 140" className={`${className} drop-shadow-[0_6px_12px_rgba(20,25,38,0.18)]`} aria-hidden="true">
        {/* Top Flash Bump */}
        <rect x="46" y="27" width="48" height="19" rx="7" fill="#F5C833" stroke="#141926" strokeWidth="4.5" />
        <rect x="55" y="32" width="16" height="5" rx="2.5" fill="#FFF4C2" />
        {/* Camera Body */}
        <rect x="17" y="42" width="106" height="76" rx="19" fill="#FFFFFF" stroke="#141926" strokeWidth="4.5" />
        <rect x="20" y="106" width="100" height="9" rx="4.5" fill="#ECE6D9" />
        {/* Red Record Accent Dot */}
        <circle cx="102" cy="58" r="6" fill="#C81D34" stroke="#141926" strokeWidth="3" />
        {/* Festive Green Lens Ring */}
        <circle cx="70" cy="80" r="28" fill="#149650" stroke="#141926" strokeWidth="4.5" />
        <circle cx="70" cy="80" r="19" fill="#FFFFFF" stroke="#141926" strokeWidth="4" />
        {/* Smiling Lens Eye */}
        <circle cx="63.5" cy="77" r="3.8" fill="#141926" />
        <circle cx="62.4" cy="75.9" r="1.2" fill="#FFFFFF" />
        <circle cx="76.5" cy="77" r="3.8" fill="#141926" />
        <circle cx="75.4" cy="75.9" r="1.2" fill="#FFFFFF" />
        <path d="M64 86 Q70 92 76 86" fill="none" stroke="#141926" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  // 'star'
  return (
    <svg viewBox="0 0 140 140" className={`${className} drop-shadow-[0_6px_12px_rgba(20,25,38,0.18)]`} aria-hidden="true">
      <polygon
        points="70,11 87,47 127,52 98,80 105,120 70,101 35,120 42,80 13,52 53,47"
        fill="#FFFFFF"
        stroke="#141926"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <circle cx="56" cy="68" r="4.8" fill="#141926" />
      <circle cx="54.5" cy="66.5" r="1.5" fill="#FFFFFF" />
      <circle cx="84" cy="68" r="4.8" fill="#141926" />
      <circle cx="82.5" cy="66.5" r="1.5" fill="#FFFFFF" />
      <ellipse cx="47" cy="79" rx="5.8" ry="3.4" fill="#FF97A4" />
      <ellipse cx="93" cy="79" rx="5.8" ry="3.4" fill="#FF97A4" />
      <path d="M62 79 Q70 88 78 79" fill="none" stroke="#141926" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Oversized corner-cropped card icon (matching IMG_7452 & IMG_7457 bottom-right motif style).
 */
export function GameCornerIcon({
  gameId,
  className = 'w-20 h-20',
}: {
  gameId: GameId;
  className?: string;
}) {
  switch (gameId) {
    case 'flag-guess':
    case 'capital-guess':
      return <Globe className={className} strokeWidth={2.2} />;
    case 'sing-word':
    case 'song-by-letter':
    case 'song-duel':
    case 'catch-rhythm':
      return <Music className={className} strokeWidth={2.2} />;
    case 'logo-guess':
    case 'emoji-guess':
    case 'try-not-to-laugh':
      return <Smile className={className} strokeWidth={2.2} />;
    case 'five-seconds':
    case 'category-clash':
    case 'say-color':
    case 'tongue-twister':
      return <Zap className={className} strokeWidth={2.2} />;
    case 'blind-ranking':
    case 'memory-test':
      return <ListOrdered className={className} strokeWidth={2.2} />;
    case 'this-or-that':
    case 'say-same-thing':
      return <Shuffle className={className} strokeWidth={2.2} />;
    case 'most-likely':
    case 'forbidden-word':
      return <Users className={className} strokeWidth={2.2} />;
    case 'poison-gift':
      return <Gift className={className} strokeWidth={2.2} />;
    case 'ny-trivia':
      return <Trophy className={className} strokeWidth={2.2} />;
    case 'act-it-out':
    case 'voice-jump':
      return <Mic className={className} strokeWidth={2.2} />;
    case 'prediction-2027':
      return <Sparkles className={className} strokeWidth={2.2} />;
    case 'pass-the-phone':
      return <Smartphone className={className} strokeWidth={2.2} />;
    case 'stop-at-zero':
      return <Timer className={className} strokeWidth={2.2} />;
    case 'truth-or-dare':
      return <Flame className={className} strokeWidth={2.2} />;
    case 'forehead-guess':
      return <ScanFace className={className} strokeWidth={2.2} />;
    case 'whisper-challenge':
      return <Smile className={className} strokeWidth={2.2} />;
    case 'lie-detector':
      return <ShieldCheck className={className} strokeWidth={2.2} />;
    case 'word-bomb':
      return <Bomb className={className} strokeWidth={2.2} />;
    case 'two-truths-one-lie':
      return <Users className={className} strokeWidth={2.2} />;
    default:
      return <Flame className={className} strokeWidth={2.2} />;
  }
}

export function SectionCornerIcon({
  section,
  className = 'w-20 h-20',
}: {
  section: 'games' | 'countdown' | 'leaveMemory' | 'photoBooth' | 'timeCapsule' | 'memories' | 'nightMovie' | 'random';
  className?: string;
}) {
  switch (section) {
    case 'games':
      return <Gamepad2 className={className} strokeWidth={2.2} />;
    case 'countdown':
      return <Clock className={className} strokeWidth={2.2} />;
    case 'leaveMemory':
      return <Heart className={className} strokeWidth={2.2} />;
    case 'photoBooth':
      return <Camera className={className} strokeWidth={2.2} />;
    case 'timeCapsule':
      return <Hourglass className={className} strokeWidth={2.2} />;
    case 'memories':
      return <FolderHeart className={className} strokeWidth={2.2} />;
    case 'nightMovie':
      return <Film className={className} strokeWidth={2.2} />;
    case 'random':
      return <Shuffle className={className} strokeWidth={2.2} />;
  }
}

/**
 * Illustrated 3-step "Nasıl Oynanır" onboarding modal directly referencing IMG_7455.
 */
export function HowToPlayModal({
  open,
  lang,
  gameTitle,
  gameDesc,
  onClose,
}: {
  open: boolean;
  lang: Language;
  gameTitle: string;
  gameDesc: string;
  onClose: () => void;
}) {
  const [step, setStep] = useState<number>(0);

  useEffect(() => {
    if (!open) return;
    setStep(0);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const t = TRANSLATIONS[lang];
  const steps = [
    {
      bg: 'bg-[#FFF3B0]',
      mascot: 'camera' as MascotKind,
      bubble: t.guide.step1Bubble,
      title: t.guide.step1Title,
      desc: t.guide.step1Desc(gameDesc),
    },
    {
      bg: 'bg-[#D8F3DC]',
      mascot: 'ornament' as MascotKind,
      bubble: t.guide.step2Bubble,
      title: t.guide.step2Title,
      desc: t.guide.step2Desc,
    },
    {
      bg: 'bg-[#FFD6DC]',
      mascot: 'gift' as MascotKind,
      bubble: t.guide.step3Bubble,
      title: t.guide.step3Title,
      desc: t.guide.step3Desc,
    },
  ];

  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div className="fixed inset-0 z-50 bg-[#F8F5EE] text-[#141926] flex flex-col justify-between px-5 py-6 overflow-y-auto animate-view-enter">
      {/* Top row matching IMG_7455 */}
      <div className="max-w-md w-full mx-auto">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.camera.close}
            className="w-11 h-11 rounded-full surface-card flex items-center justify-center text-[#141926] hover:bg-[#EFECE4] transition-colors"
          >
            <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-3 text-sm font-semibold text-[#5A6275] hover:text-[#C81D34] transition-colors"
          >
            {t.guide.skip}
          </button>
        </div>

        {/* Title row with mascot icon */}
        <div className="mt-5 flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl surface-card flex items-center justify-center shrink-0">
            <FestiveMascot kind={current.mascot} className="w-11 h-11" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#767E8F]">
              {t.games.howToPlayLabel}
            </p>
            <h2 className="font-display text-2xl font-extrabold text-[#141926] truncate">
              {gameTitle}
            </h2>
          </div>
        </div>

        {/* Illustrated Card (IMG_7455 style) */}
        <div
          className={`mt-6 relative rounded-3xl ${current.bg} border border-[#E6DFD0] p-6 min-h-[256px] flex flex-col items-center justify-between overflow-hidden shadow-sm`}
        >
          <div className="w-full flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#141926] text-white font-display font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
              {step + 1}
            </span>
            <div className="px-4 py-2 rounded-2xl bg-white border-2 border-[#141926] font-display font-bold text-sm text-[#141926] shadow-xs">
              {current.bubble}
            </div>
          </div>

          <div className="my-4">
            <FestiveMascot kind={current.mascot} className="w-36 h-36 animate-float-slow" />
          </div>
        </div>

        {/* Step Heading & Description */}
        <div className="mt-7 text-center px-2">
          <h3 className="font-display text-2xl font-extrabold text-[#141926] text-balance">
            {current.title}
          </h3>
          <p className="mt-2.5 text-sm sm:text-base text-[#5A6275] leading-relaxed">
            {current.desc}
          </p>
        </div>
      </div>

      {/* Bottom Step Dots + Dark Tactile Action Button */}
      <div className="max-w-md w-full mx-auto pt-8 pb-safe space-y-5">
        <div className="flex items-center justify-center gap-2">
          {steps.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Step ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === step ? 'w-7 bg-[#C81D34]' : 'w-2 bg-[#D1CBC0]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            if (isLast) {
              setStep(0);
              onClose();
            } else {
              setStep((s) => s + 1);
            }
          }}
          className="w-full min-h-[54px] rounded-2xl btn-ink-tactile text-white font-display font-bold text-base"
        >
          {isLast ? t.guide.gotIt : t.guide.next}
        </button>
      </div>
    </div>
  );
}
