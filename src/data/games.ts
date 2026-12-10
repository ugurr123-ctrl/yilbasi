import { Difficulty, GameId, GameSessionConfig, Language } from '../types';
import { GeometricLogoItem, LOGO_PUZZLES, getLogoAnswer, getLogoHint } from './gameLogos';
import {
  COLOR_WORDS_I18N,
  GAME_CATALOG_TEXT,
  GAME_CATEGORY_LABELS,
  GAME_KICKERS,
  SONG_LETTERS_I18N,
} from './gameCatalogLocales';
import { GLOBAL_GAME_DECKS } from './decks';
import { getLocalizedCountryName } from '../i18n/languages';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';

export type GameCategoryTag = 'party' | 'music' | 'quiz' | 'challenge';

export interface GameCategoryOption {
  id: string;
  labels: Record<Language, string>;
}

export interface GameDefinition {
  id: GameId;
  number: string;
  tag: GameCategoryTag;
  title: Record<Language, string>;
  shortDesc: Record<Language, string>;
  supportsSolo: boolean;
  supportsMulti: boolean;
  supportsDifficulty: boolean;
  questionCountOptions: number[];
  secondsOptions: number[];
  defaultConfig: GameSessionConfig;
  categories?: GameCategoryOption[];
  interactiveType?:
    | 'standard'
    | 'blind-ranking'
    | 'poison-gift'
    | 'memory-flash'
    | 'turn-duel'
    | 'this-or-that'
    | 'prediction-roulette'
    | 'stop-timer'
    | 'voice-jump'
    | 'truth-or-dare'
    | 'forehead-guess'
    | 'lie-detector'
    | 'word-bomb';
}

function buildGameTitles(id: GameId): Record<Language, string> {
  const entry = GAME_CATALOG_TEXT[id];
  const out = {} as Record<Language, string>;
  for (const meta of SUPPORTED_LANGUAGES) {
    out[meta.code] = entry[meta.code].title;
  }
  return out;
}

function buildGameDescs(id: GameId): Record<Language, string> {
  const entry = GAME_CATALOG_TEXT[id];
  const out = {} as Record<Language, string>;
  for (const meta of SUPPORTED_LANGUAGES) {
    out[meta.code] = entry[meta.code].shortDesc;
  }
  return out;
}

function catOpt(id: string, labelKey: string = id): GameCategoryOption {
  return { id, labels: GAME_CATEGORY_LABELS[labelKey] };
}

export interface GamePromptCard {
  id: string;
  kicker?: string;
  headline: string;
  subline?: string;
  emoji?: string;
  answer?: string;
  textColor?: string;
  leftOption?: string;
  rightOption?: string;
  forbiddenWord?: string;
  memoryItems?: string[];
  logoItem?: GeometricLogoItem;
  flagCode?: string;
  rouletteOptions?: string[];
  truthText?: string;
  dareText?: string;
  bombDurationSec?: number;
}

export function shuffleUnique<T>(items: T[], count?: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return count ? arr.slice(0, Math.min(count, arr.length)) : arr;
}

const RAW_GAMES_CATALOG: Omit<GameDefinition, 'title' | 'shortDesc'>[] = [
  {
    id: 'flag-guess',
    number: '01',
    tag: 'quiz',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: true,
    questionCountOptions: [10, 15, 20],
    secondsOptions: [5, 7],
    defaultConfig: { mode: 'solo', difficulty: 'easy', questionCount: 10, secondsPerQuestion: 5 },
  },
  {
    id: 'sing-word',
    number: '02',
    tag: 'music',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [8, 12, 16],
    secondsOptions: [5, 10],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 8, secondsPerQuestion: 10 },
  },
  {
    id: 'logo-guess',
    number: '03',
    tag: 'quiz',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: true,
    questionCountOptions: [10, 15, 20],
    secondsOptions: [5, 8],
    defaultConfig: { mode: 'solo', difficulty: 'easy', questionCount: 10, secondsPerQuestion: 5 },
  },
  {
    id: 'emoji-guess',
    number: '04',
    tag: 'quiz',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: true,
    questionCountOptions: [10, 15, 20],
    secondsOptions: [6, 8],
    defaultConfig: { mode: 'solo', difficulty: 'medium', questionCount: 10, secondsPerQuestion: 6 },
  },
  {
    id: 'five-seconds',
    number: '05',
    tag: 'party',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [10, 15, 20],
    secondsOptions: [5, 7],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 10, secondsPerQuestion: 5 },
  },
  {
    id: 'blind-ranking',
    number: '06',
    tag: 'party',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [5],
    secondsOptions: [15],
    defaultConfig: { mode: 'solo', difficulty: 'medium', questionCount: 5, secondsPerQuestion: 15, category: 'food' },
    categories: [
      catOpt('food'),
      catOpt('movies'),
      catOpt('cities'),
      catOpt('songs'),
      catOpt('vacations'),
      catOpt('nye'),
    ],
    interactiveType: 'blind-ranking',
  },
  {
    id: 'say-color',
    number: '07',
    tag: 'challenge',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: true,
    questionCountOptions: [12, 16, 20],
    secondsOptions: [3, 4, 5],
    defaultConfig: { mode: 'solo', difficulty: 'medium', questionCount: 12, secondsPerQuestion: 3 },
  },
  {
    id: 'tongue-twister',
    number: '08',
    tag: 'challenge',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: true,
    questionCountOptions: [6, 10],
    secondsOptions: [8, 12],
    defaultConfig: { mode: 'solo', difficulty: 'medium', questionCount: 6, secondsPerQuestion: 8 },
  },
  {
    id: 'most-likely',
    number: '09',
    tag: 'party',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [10, 15, 20],
    secondsOptions: [6, 8],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 10, secondsPerQuestion: 6 },
  },
  {
    id: 'forbidden-word',
    number: '10',
    tag: 'challenge',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [8, 12],
    secondsOptions: [10, 15],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 8, secondsPerQuestion: 10 },
  },
  {
    id: 'song-by-letter',
    number: '11',
    tag: 'music',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [10, 15],
    secondsOptions: [6, 10],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 10, secondsPerQuestion: 6 },
  },
  {
    id: 'capital-guess',
    number: '12',
    tag: 'quiz',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: true,
    questionCountOptions: [10, 15, 20],
    secondsOptions: [5, 7],
    defaultConfig: { mode: 'solo', difficulty: 'easy', questionCount: 10, secondsPerQuestion: 5 },
  },
  {
    id: 'act-it-out',
    number: '13',
    tag: 'party',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [8, 12],
    secondsOptions: [7, 10],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 8, secondsPerQuestion: 7 },
  },
  {
    id: 'try-not-to-laugh',
    number: '14',
    tag: 'challenge',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [8, 12],
    secondsOptions: [8, 12],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 8, secondsPerQuestion: 8 },
  },
  {
    id: 'say-same-thing',
    number: '15',
    tag: 'party',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [10, 15],
    secondsOptions: [5, 7],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 10, secondsPerQuestion: 5 },
  },
  {
    id: 'this-or-that',
    number: '16',
    tag: 'party',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [10, 15, 20],
    secondsOptions: [4, 6],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 10, secondsPerQuestion: 4 },
    interactiveType: 'this-or-that',
  },
  {
    id: 'category-clash',
    number: '17',
    tag: 'party',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [6, 10],
    secondsOptions: [5, 7],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 6, secondsPerQuestion: 5 },
    interactiveType: 'turn-duel',
  },
  {
    id: 'ny-trivia',
    number: '18',
    tag: 'quiz',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [10, 15],
    secondsOptions: [7, 10],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 10, secondsPerQuestion: 7 },
  },
  {
    id: 'catch-rhythm',
    number: '19',
    tag: 'challenge',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: true,
    questionCountOptions: [12, 18],
    secondsOptions: [2, 3],
    defaultConfig: { mode: 'solo', difficulty: 'medium', questionCount: 12, secondsPerQuestion: 3 },
  },
  {
    id: 'memory-test',
    number: '20',
    tag: 'challenge',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: true,
    questionCountOptions: [5, 8],
    secondsOptions: [10, 12],
    defaultConfig: { mode: 'solo', difficulty: 'medium', questionCount: 5, secondsPerQuestion: 10 },
    interactiveType: 'memory-flash',
  },
  {
    id: 'poison-gift',
    number: '21',
    tag: 'party',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [9],
    secondsOptions: [10],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 9, secondsPerQuestion: 10 },
    interactiveType: 'poison-gift',
  },
  {
    id: 'song-duel',
    number: '22',
    tag: 'music',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [6, 10],
    secondsOptions: [7, 10],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 6, secondsPerQuestion: 7 },
    interactiveType: 'turn-duel',
  },
  {
    id: 'prediction-2027',
    number: '23',
    tag: 'party',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [5, 8, 12],
    secondsOptions: [6, 8],
    defaultConfig: { mode: 'solo', difficulty: 'medium', questionCount: 5, secondsPerQuestion: 6 },
    interactiveType: 'prediction-roulette',
  },
  {
    id: 'pass-the-phone',
    number: '24',
    tag: 'party',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [10, 15, 20],
    secondsOptions: [7, 10],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 10, secondsPerQuestion: 7 },
  },
  {
    id: 'stop-at-zero',
    number: '25',
    tag: 'challenge',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: true,
    questionCountOptions: [3, 5, 8],
    secondsOptions: [3, 5, 7],
    defaultConfig: { mode: 'solo', difficulty: 'medium', questionCount: 5, secondsPerQuestion: 5 },
    interactiveType: 'stop-timer',
  },
  {
    id: 'voice-jump',
    number: '26',
    tag: 'challenge',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: true,
    questionCountOptions: [1],
    secondsOptions: [20, 30],
    defaultConfig: { mode: 'solo', difficulty: 'medium', questionCount: 1, secondsPerQuestion: 20 },
    interactiveType: 'voice-jump',
  },
  {
    id: 'truth-or-dare',
    number: '27',
    tag: 'party',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [8, 12, 16],
    secondsOptions: [10, 15],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 8, secondsPerQuestion: 10 },
    interactiveType: 'truth-or-dare',
  },
  {
    id: 'forehead-guess',
    number: '28',
    tag: 'party',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [10, 15, 20],
    secondsOptions: [10, 15],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 10, secondsPerQuestion: 10, category: 'mix' },
    categories: [
      catOpt('mix'),
      catOpt('celebs'),
      catOpt('movies', 'moviesTv'),
      catOpt('animals'),
      catOpt('nye'),
    ],
    interactiveType: 'forehead-guess',
  },
  {
    id: 'whisper-challenge',
    number: '29',
    tag: 'party',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [8, 12, 16],
    secondsOptions: [10, 15],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 8, secondsPerQuestion: 10 },
  },
  {
    id: 'lie-detector',
    number: '30',
    tag: 'party',
    supportsSolo: true,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [6, 10, 14],
    secondsOptions: [10, 15],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 6, secondsPerQuestion: 10 },
    interactiveType: 'lie-detector',
  },
  {
    id: 'word-bomb',
    number: '31',
    tag: 'challenge',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [5, 8, 10],
    secondsOptions: [12, 18],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 5, secondsPerQuestion: 12 },
    interactiveType: 'word-bomb',
  },
  {
    id: 'two-truths-one-lie',
    number: '32',
    tag: 'party',
    supportsSolo: false,
    supportsMulti: true,
    supportsDifficulty: false,
    questionCountOptions: [6, 10],
    secondsOptions: [20, 30],
    defaultConfig: { mode: 'multi', difficulty: 'medium', questionCount: 6, secondsPerQuestion: 20 },
    interactiveType: 'turn-duel',
  },
];

export const GAMES_CATALOG: GameDefinition[] = RAW_GAMES_CATALOG.map((item) => ({
  ...item,
  title: buildGameTitles(item.id),
  shortDesc: buildGameDescs(item.id),
}));

// --- RICH TR / EN CONTENT POOLS ---

const FLAGS: { code: string; tr: string; en: string; diff: Difficulty }[] = [
  { code: 'TR', tr: 'Türkiye', en: 'Turkey', diff: 'easy' },
  { code: 'BR', tr: 'Brezilya', en: 'Brazil', diff: 'easy' },
  { code: 'JP', tr: 'Japonya', en: 'Japan', diff: 'easy' },
  { code: 'FR', tr: 'Fransa', en: 'France', diff: 'easy' },
  { code: 'IT', tr: 'İtalya', en: 'Italy', diff: 'easy' },
  { code: 'DE', tr: 'Almanya', en: 'Germany', diff: 'easy' },
  { code: 'US', tr: 'ABD', en: 'United States', diff: 'easy' },
  { code: 'GB', tr: 'Birleşik Krallık', en: 'United Kingdom', diff: 'easy' },
  { code: 'ES', tr: 'İspanya', en: 'Spain', diff: 'easy' },
  { code: 'KR', tr: 'Güney Kore', en: 'South Korea', diff: 'easy' },
  { code: 'CA', tr: 'Kanada', en: 'Canada', diff: 'easy' },
  { code: 'GR', tr: 'Yunanistan', en: 'Greece', diff: 'easy' },
  { code: 'AR', tr: 'Arjantin', en: 'Argentina', diff: 'easy' },
  { code: 'CH', tr: 'İsviçre', en: 'Switzerland', diff: 'easy' },
  { code: 'AZ', tr: 'Azerbaycan', en: 'Azerbaijan', diff: 'easy' },
  { code: 'MX', tr: 'Meksika', en: 'Mexico', diff: 'medium' },
  { code: 'PT', tr: 'Portekiz', en: 'Portugal', diff: 'medium' },
  { code: 'SE', tr: 'İsveç', en: 'Sweden', diff: 'medium' },
  { code: 'NO', tr: 'Norveç', en: 'Norway', diff: 'medium' },
  { code: 'NL', tr: 'Hollanda', en: 'Netherlands', diff: 'medium' },
  { code: 'BE', tr: 'Belçika', en: 'Belgium', diff: 'medium' },
  { code: 'EG', tr: 'Mısır', en: 'Egypt', diff: 'medium' },
  { code: 'IN', tr: 'Hindistan', en: 'India', diff: 'medium' },
  { code: 'AU', tr: 'Avustralya', en: 'Australia', diff: 'medium' },
  { code: 'MA', tr: 'Fas', en: 'Morocco', diff: 'medium' },
  { code: 'UA', tr: 'Ukrayna', en: 'Ukraine', diff: 'medium' },
  { code: 'PL', tr: 'Polonya', en: 'Poland', diff: 'medium' },
  { code: 'TH', tr: 'Tayland', en: 'Thailand', diff: 'medium' },
  { code: 'CO', tr: 'Kolombiya', en: 'Colombia', diff: 'medium' },
  { code: 'ZA', tr: 'Güney Afrika', en: 'South Africa', diff: 'medium' },
  { code: 'IS', tr: 'İzlanda', en: 'Iceland', diff: 'hard' },
  { code: 'HR', tr: 'Hırvatistan', en: 'Croatia', diff: 'hard' },
  { code: 'PE', tr: 'Peru', en: 'Peru', diff: 'hard' },
  { code: 'CL', tr: 'Şili', en: 'Chile', diff: 'hard' },
  { code: 'NZ', tr: 'Yeni Zelanda', en: 'New Zealand', diff: 'hard' },
  { code: 'VN', tr: 'Vietnam', en: 'Vietnam', diff: 'hard' },
  { code: 'PH', tr: 'Filipinler', en: 'Philippines', diff: 'hard' },
  { code: 'MY', tr: 'Malezya', en: 'Malaysia', diff: 'hard' },
  { code: 'SG', tr: 'Singapur', en: 'Singapore', diff: 'hard' },
  { code: 'CZ', tr: 'Çekya', en: 'Czechia', diff: 'hard' },
  { code: 'KE', tr: 'Kenya', en: 'Kenya', diff: 'hard' },
  { code: 'NG', tr: 'Nijerya', en: 'Nigeria', diff: 'hard' },
  { code: 'UY', tr: 'Uruguay', en: 'Uruguay', diff: 'hard' },
  { code: 'GE', tr: 'Gürcistan', en: 'Georgia', diff: 'hard' },
  { code: 'LB', tr: 'Lübnan', en: 'Lebanon', diff: 'hard' },
];

const SING_WORDS = {
  tr: [
    'AŞK', 'GECE', 'KALP', 'YAĞMUR', 'GÜNEŞ', 'HAYAT', 'DÜNYA', 'SEVGİ', 'YILDIZ', 'RÜYA',
    'ZAMAN', 'GÖZLER', 'YALNIZLIK', 'MUTLULUK', 'DANS', 'DENİZ', 'ATEŞ', 'YOL', 'HASRET', 'SABAH',
    'ŞEHİR', 'SEN', 'KADER', 'RÜZGAR', 'İSTANBUL', 'BİR', 'SON', 'GÜL', 'AY', 'UMUT',
  ],
  en: [
    'LOVE', 'NIGHT', 'HEART', 'RAIN', 'SUN', 'LIFE', 'WORLD', 'FIRE', 'STARS', 'DREAM',
    'TIME', 'EYES', 'LONELY', 'HAPPY', 'DANCE', 'MIDNIGHT', 'BABY', 'FOREVER', 'SUMMER', 'MUSIC',
    'HOME', 'LIGHT', 'OCEAN', 'PARTY', 'GOLD', 'TONIGHT', 'KISS', 'CRAZY', 'SOUL', 'MAGIC',
  ],
};

const EMOJI_PUZZLES: { emoji: string; tr: string; en: string; hintTr: string; hintEn: string; diff: Difficulty }[] = [
  { emoji: '🚢❄️💔', tr: 'Titanik', en: 'Titanic', hintTr: 'Film', hintEn: 'Movie', diff: 'easy' },
  { emoji: '🦁👑🌅', tr: 'Aslan Kral', en: 'The Lion King', hintTr: 'Film', hintEn: 'Movie', diff: 'easy' },
  { emoji: '⚡👓🪄', tr: 'Harry Potter', en: 'Harry Potter', hintTr: 'Film Serisi', hintEn: 'Film Series', diff: 'easy' },
  { emoji: '🕷️🕸️🏙️', tr: 'Örümcek Adam', en: 'Spider-Man', hintTr: 'Film', hintEn: 'Movie', diff: 'easy' },
  { emoji: '🤡🎈🌧️', tr: 'O (IT)', en: 'IT', hintTr: 'Film', hintEn: 'Movie', diff: 'easy' },
  { emoji: '👑💍🌋', tr: 'Yüzüklerin Efendisi', en: 'Lord of the Rings', hintTr: 'Film', hintEn: 'Movie', diff: 'easy' },
  { emoji: '🐟🔍🌊', tr: 'Kayıp Balık Nemo', en: 'Finding Nemo', hintTr: 'Animasyon', hintEn: 'Animation', diff: 'easy' },
  { emoji: '❄️👸⛄', tr: 'Karlar Ülkesi', en: 'Frozen', hintTr: 'Animasyon', hintEn: 'Animation', diff: 'easy' },
  { emoji: '🏦🎭💰', tr: 'La Casa de Papel', en: 'Money Heist', hintTr: 'Dizi', hintEn: 'Series', diff: 'easy' },
  { emoji: '🦑🟢🔴', tr: 'Squid Game', en: 'Squid Game', hintTr: 'Dizi', hintEn: 'Series', diff: 'easy' },
  { emoji: '🏫🔔😂', tr: 'Hababam Sınıfı', en: 'School of Rock', hintTr: 'Film', hintEn: 'Movie', diff: 'medium' },
  { emoji: '🦖🌴🚙', tr: 'Jurassic Park', en: 'Jurassic Park', hintTr: 'Film', hintEn: 'Movie', diff: 'medium' },
  { emoji: '🧪🚐💎', tr: 'Breaking Bad', en: 'Breaking Bad', hintTr: 'Dizi', hintEn: 'Series', diff: 'medium' },
  { emoji: '🌌🚀🕳️', tr: 'Yıldızlararası', en: 'Interstellar', hintTr: 'Film', hintEn: 'Movie', diff: 'medium' },
  { emoji: '🗼🥐🍷', tr: 'Paris', en: 'Paris', hintTr: 'Şehir', hintEn: 'City', diff: 'easy' },
  { emoji: '🌉🧿☕', tr: 'İstanbul', en: 'Istanbul', hintTr: 'Şehir', hintEn: 'City', diff: 'easy' },
  { emoji: '🍕🏛️🛵', tr: 'Roma', en: 'Rome', hintTr: 'Şehir', hintEn: 'City', diff: 'medium' },
  { emoji: '🍣🌸🚄', tr: 'Japonya', en: 'Japan', hintTr: 'Ülke', hintEn: 'Country', diff: 'medium' },
  { emoji: '🦇🌃🃏', tr: 'Kara Şövalye', en: 'The Dark Knight', hintTr: 'Film', hintEn: 'Movie', diff: 'medium' },
  { emoji: '💤🌀🏢', tr: 'Başlangıç (Inception)', en: 'Inception', hintTr: 'Film', hintEn: 'Movie', diff: 'hard' },
  { emoji: '🐀👨‍🍳🥘', tr: 'Ratatuy', en: 'Ratatouille', hintTr: 'Film', hintEn: 'Movie', diff: 'medium' },
  { emoji: '🐺📈💵', tr: 'Para Avcısı', en: 'The Wolf of Wall Street', hintTr: 'Film', hintEn: 'Movie', diff: 'hard' },
  { emoji: '🕰️🚗⚡', tr: 'Geleceğe Dönüş', en: 'Back to the Future', hintTr: 'Film', hintEn: 'Movie', diff: 'hard' },
  { emoji: '🎸💀🌺', tr: 'Coco', en: 'Coco', hintTr: 'Animasyon', hintEn: 'Animation', diff: 'hard' },
];

const FIVE_SECOND_PROMPTS = {
  tr: [
    '3 kırmızı meyve say',
    '3 ülke say',
    '3 ünlü şarkıcı say',
    '3 yılbaşı hediyesi say',
    '3 Türk tatlısı say',
    '3 Avrupa başkenti say',
    '3 yaz tatili şehri say',
    '3 kahvaltılık say',
    '3 spor dalı say',
    '3 korku filmi say',
    '3 kahve çeşidi say',
    '3 otomobil markası say',
    '3 komedi oyuncusu say',
    '3 enstrüman say',
    '3 çizgi film karakteri say',
    '3 pizza malzemesi say',
    '3 uçan hayvan say',
    '3 2027 hedefi say',
    '3 sosyal medya uygulaması say',
    '3 kış kıyafeti say',
    '3 deniz canlısı say',
    '3 masa oyunu say',
    '3 ünlü futbolcu say',
    '3 sıcak içecek say',
  ],
  en: [
    'Name 3 red fruits',
    'Name 3 countries',
    'Name 3 famous singers',
    'Name 3 New Year gifts',
    'Name 3 European capitals',
    'Name 3 pizza toppings',
    'Name 3 classic movies',
    'Name 3 coffee drinks',
    'Name 3 car brands',
    'Name 3 musical instruments',
    'Name 3 winter outfits',
    'Name 3 board games',
    'Name 3 ocean creatures',
    'Name 3 superheroes',
    'Name 3 desserts',
    'Name 3 things at a NYE party',
    'Name 3 sports',
    'Name 3 dream destinations',
    'Name 3 breakfast foods',
    'Name 3 pop icons',
    'Name 3 2027 resolutions',
    'Name 3 animals that fly',
  ],
};

const BLIND_RANKING_POOLS: Record<string, { tr: string[]; en: string[] }> = {
  food: {
    tr: ['İskender Kebap', 'Mantı', 'Sushi', 'Pizza', 'Lahmacun', 'Hamburger', 'Baklava', 'Taco', 'Makarna', 'Kokoreç'],
    en: ['Neapolitan Pizza', 'Sushi', 'Smash Burger', 'Tacos', 'Ramen', 'Steak Frites', 'Pasta Carbonara', 'Croissant', 'Tiramisu', 'Pad Thai'],
  },
  movies: {
    tr: ['Interstellar', 'Hababam Sınıfı', 'Harry Potter', 'Yüzüklerin Efendisi', 'Inception', 'Titanik', 'Kara Şövalye', 'G.O.R.A.', 'Matrix', 'Esaretin Bedeli'],
    en: ['Interstellar', 'The Dark Knight', 'Inception', 'Lord of the Rings', 'Harry Potter', 'Titanic', 'The Matrix', 'Parasite', 'Pulp Fiction', 'Spirited Away'],
  },
  cities: {
    tr: ['İstanbul', 'Paris', 'Tokyo', 'Roma', 'New York', 'Barselona', 'Amsterdam', 'Londra', 'Lizbon', 'Prag'],
    en: ['Tokyo', 'Paris', 'New York', 'Rome', 'Istanbul', 'Barcelona', 'London', 'Lisbon', 'Amsterdam', 'Kyoto'],
  },
  songs: {
    tr: ['Tarkan — Şımarık', 'Sezen Aksu — Gülümse', 'Mabel Matiz — Antidepresan', 'Duman — Senden Daha Güzel', 'Sertab Erener — Everyway That I Can', 'Kenan Doğulu — Tutamıyorum Zamanı', 'Barış Manço — Gülpembe', 'Teoman — İstanbul’da Sonbahar'],
    en: ['Queen — Bohemian Rhapsody', 'The Weeknd — Blinding Lights', 'ABBA — Dancing Queen', 'Daft Punk — Get Lucky', 'Whitney Houston — I Wanna Dance With Somebody', 'Earth Wind & Fire — September', 'Fleetwood Mac — Dreams', 'Michael Jackson — Billie Jean'],
  },
  vacations: {
    tr: ['Maldivler', 'Kapadokya Balon Turu', 'İsviçre Alpleri', 'İtalya Sahil Turu', 'Japonya Kiraz Mevsimi', 'Kaş Tekne Tatili', 'İzlanda Kuzey Işıkları', 'Bali'],
    en: ['Maldives', 'Swiss Alps Ski Trip', 'Amalfi Coast', 'Japan Cherry Blossoms', 'Iceland Northern Lights', 'Cappadocia', 'Bali Villa Escape', 'Greek Islands'],
  },
  nye: {
    tr: ['Ev Partisi', 'Meydanda Geri Sayım', 'Dağ Evinde Şömine', 'Yurtdışı Kaçamağı', 'Pijama & Film Maratonu', 'Canlı Konser', 'Oyun Gecesi', 'Boğaz’da Yemek'],
    en: ['House Party', 'Fireworks Downtown', 'Mountain Cabin Fireplace', 'Abroad City Break', 'Cozy Pajama Movie Night', 'Live Concert', 'Game Night With Friends', 'Rooftop Dinner'],
  },
};


const TONGUE_TWISTERS: { tr: string; en: string; diff: Difficulty }[] = [
  { tr: 'Şu köşe yaz köşesi, şu köşe kış köşesi, ortada su şişesi.', en: 'Red lorry, yellow lorry, red lorry, yellow lorry.', diff: 'easy' },
  { tr: 'Dal sarkar kartal kalkar, kartal kalkar dal sarkar.', en: 'She sells seashells by the seashore.', diff: 'easy' },
  { tr: 'Bir berber bir berbere: Gel beraber bir berber dükkanı açalım demiş.', en: 'Peter Piper picked a peck of pickled peppers.', diff: 'easy' },
  { tr: 'Üç tunç tas has kayısı hoşafı.', en: 'Unique New York, you know you need unique New York.', diff: 'medium' },
  { tr: 'Bu yoğurdu sarımsaklasak da mı saklasak, sarımsaklamasak da mı saklasak?', en: 'How much wood would a woodchuck chuck if a woodchuck could chuck wood?', diff: 'medium' },
  { tr: 'Kartal kalkar dal sarkar, dal sarkar kartal kalkar, kalkan kartal dala konar.', en: 'Betty Botter bought some butter, but she said the butter’s bitter.', diff: 'medium' },
  { tr: 'Al bu takatukaları takatukacıya takatukalatmaya götür.', en: 'Irish wristwatch, Swiss wristwatch, Irish wristwatch.', diff: 'hard' },
  { tr: 'Şemsi Paşa pasajında sesi büzüşesiceler.', en: 'Pad kid poured curd pulled cod.', diff: 'hard' },
  { tr: 'Çatalca’da topal çoban çatal yapıp çatal satar.', en: 'The sixth sick sheik’s sixth sheep’s sick.', diff: 'hard' },
  { tr: 'Kırk küp, kırkının da kulpu kırık kara küp.', en: 'Fuzzy Wuzzy was a bear. Fuzzy Wuzzy had no hair.', diff: 'easy' },
  { tr: 'O pikap, bu pikap, şu pikap.', en: 'Toy boat, toy boat, toy boat, toy boat.', diff: 'medium' },
  { tr: 'Pireli peyniri perhizli pireler tepelerse pireli peynirler de pırpır ederler.', en: 'Six sleek swans swam swiftly southwards.', diff: 'hard' },
];

const MOST_LIKELY = {
  tr: [
    'Kim daha çok uyur?',
    'Kim daha çok para harcar?',
    'Kim daha romantik?',
    "Kim 2027'de evlenir?",
    'Kim yeni yıl kararlarını ilk bozar?',
    'Kim mesajlara en geç döner?',
    'Kim sabah alarmını 10 kez erteler?',
    'Kim en iyi yemek yapar?',
    'Kim gece yarısı ilk duygusallaşır?',
    'Kim en çok fotoğraf çeker?',
    'Kim gizlice en iyi dans eder?',
    'Kim spontane uçak bileti alır?',
    'Kim dedikoduyu ilk öğrenir?',
    'Kim telefonunu en sık kaybeder?',
    'Kim bir diziyi tek gecede bitirir?',
    'Kim 2027’de en çok gezer?',
    'Kim en çok kahve içer?',
    'Kim kavga çıkarsa hemen barıştırır?',
    'Kim partinin DJ’i olur?',
    'Kim gece yarısı hala acıkmış olur?',
  ],
  en: [
    'Who sleeps the most?',
    'Who spends the most money?',
    'Who is the most romantic?',
    'Who is getting married in 2027?',
    'Who breaks New Year’s resolutions first?',
    'Who takes longest to text back?',
    'Who snoozes their alarm 10 times?',
    'Who cooks the best meal?',
    'Who gets emotional at midnight first?',
    'Who takes the most photos tonight?',
    'Who secretly has the best dance moves?',
    'Who books a spontaneous flight?',
    'Who always hears the gossip first?',
    'Who loses their phone the most?',
    'Who binges a whole series in one night?',
    'Who will travel the most in 2027?',
    'Who drinks the most coffee?',
    'Who takes over the party playlist?',
    'Who orders midnight snacks first?',
    'Who becomes famous by accident?',
  ],
};

const FORBIDDEN_PROMPTS: { qTr: string; wTr: string; qEn: string; wEn: string }[] = [
  { qTr: '2026 yılı nasıl geçti?', wTr: 'İYİ / KÖTÜ', qEn: 'How was your 2026?', wEn: 'GOOD / BAD' },
  { qTr: 'Bu gece en çok neyi seviyorsun?', wTr: 'YILBAŞI', qEn: 'What do you love about tonight?', wEn: 'NEW YEAR' },
  { qTr: 'Kendini 3 cümleyle anlat', wTr: 'BEN', qEn: 'Describe yourself in 3 sentences', wEn: 'I / ME' },
  { qTr: 'En sevdiğin tatilini anlat', wTr: 'DENİZ', qEn: 'Describe your best vacation', wEn: 'BEACH' },
  { qTr: 'Yanındaki kişiyi öv', wTr: 'ÇOK', qEn: 'Compliment the person beside you', wEn: 'VERY / REALLY' },
  { qTr: 'Sabah rutinini anlat', wTr: 'KAHVE', qEn: 'Describe your morning routine', wEn: 'COFFEE' },
  { qTr: 'En sevdiğin yemeği tarif et', wTr: 'LEZZETLİ', qEn: 'Describe your favorite food', wEn: 'DELICIOUS' },
  { qTr: '2027 planlarını anlat', wTr: 'İSTİYORUM', qEn: 'Tell us your 2027 plans', wEn: 'WANT' },
  { qTr: 'Sadece hayır demeden cevapla: Bu gece eğleniyor musun?', wTr: 'EVET / HAYIR', qEn: 'Are you having fun tonight?', wEn: 'YES / NO' },
  { qTr: 'En sevdiğin mevsimi anlat', wTr: 'YAZ / KIŞ', qEn: 'Describe your favorite season', wEn: 'SUMMER / WINTER' },
  { qTr: 'Müzik zevkini anlat', wTr: 'ŞARKI', qEn: 'Describe your music taste', wEn: 'SONG / MUSIC' },
  { qTr: 'Hayalindeki evi tarif et', wTr: 'BÜYÜK', qEn: 'Describe your dream home', wEn: 'BIG' },
];


const CAPITALS: { countryTr: string; capTr: string; countryEn: string; capEn: string; diff: Difficulty }[] = [
  { countryTr: 'Türkiye', capTr: 'Ankara', countryEn: 'Turkey', capEn: 'Ankara', diff: 'easy' },
  { countryTr: 'Fransa', capTr: 'Paris', countryEn: 'France', capEn: 'Paris', diff: 'easy' },
  { countryTr: 'İtalya', capTr: 'Roma', countryEn: 'Italy', capEn: 'Rome', diff: 'easy' },
  { countryTr: 'Almanya', capTr: 'Berlin', countryEn: 'Germany', capEn: 'Berlin', diff: 'easy' },
  { countryTr: 'Japonya', capTr: 'Tokyo', countryEn: 'Japan', capEn: 'Tokyo', diff: 'easy' },
  { countryTr: 'İngiltere', capTr: 'Londra', countryEn: 'United Kingdom', capEn: 'London', diff: 'easy' },
  { countryTr: 'İspanya', capTr: 'Madrid', countryEn: 'Spain', capEn: 'Madrid', diff: 'easy' },
  { countryTr: 'Yunanistan', capTr: 'Atina', countryEn: 'Greece', capEn: 'Athens', diff: 'easy' },
  { countryTr: 'Mısır', capTr: 'Kahire', countryEn: 'Egypt', capEn: 'Cairo', diff: 'easy' },
  { countryTr: 'Güney Kore', capTr: 'Seul', countryEn: 'South Korea', capEn: 'Seoul', diff: 'easy' },
  { countryTr: 'Avustralya', capTr: 'Canberra', countryEn: 'Australia', capEn: 'Canberra', diff: 'medium' },
  { countryTr: 'Kanada', capTr: 'Ottawa', countryEn: 'Canada', capEn: 'Ottawa', diff: 'medium' },
  { countryTr: 'Brezilya', capTr: 'Brasilia', countryEn: 'Brazil', capEn: 'Brasilia', diff: 'medium' },
  { countryTr: 'İsviçre', capTr: 'Bern', countryEn: 'Switzerland', capEn: 'Bern', diff: 'medium' },
  { countryTr: 'Portekiz', capTr: 'Lizbon', countryEn: 'Portugal', capEn: 'Lisbon', diff: 'medium' },
  { countryTr: 'Norveç', capTr: 'Oslo', countryEn: 'Norway', capEn: 'Oslo', diff: 'medium' },
  { countryTr: 'İsveç', capTr: 'Stockholm', countryEn: 'Sweden', capEn: 'Stockholm', diff: 'medium' },
  { countryTr: 'Hollanda', capTr: 'Amsterdam', countryEn: 'Netherlands', capEn: 'Amsterdam', diff: 'medium' },
  { countryTr: 'Arjantin', capTr: 'Buenos Aires', countryEn: 'Argentina', capEn: 'Buenos Aires', diff: 'medium' },
  { countryTr: 'Avusturya', capTr: 'Viyana', countryEn: 'Austria', capEn: 'Vienna', diff: 'medium' },
  { countryTr: 'İzlanda', capTr: 'Reykjavik', countryEn: 'Iceland', capEn: 'Reykjavik', diff: 'hard' },
  { countryTr: 'Fas', capTr: 'Rabat', countryEn: 'Morocco', capEn: 'Rabat', diff: 'hard' },
  { countryTr: 'Yeni Zelanda', capTr: 'Wellington', countryEn: 'New Zealand', capEn: 'Wellington', diff: 'hard' },
  { countryTr: 'Kazakistan', capTr: 'Astana', countryEn: 'Kazakhstan', capEn: 'Astana', diff: 'hard' },
  { countryTr: 'Peru', capTr: 'Lima', countryEn: 'Peru', capEn: 'Lima', diff: 'hard' },
  { countryTr: 'Tayland', capTr: 'Bangkok', countryEn: 'Thailand', capEn: 'Bangkok', diff: 'hard' },
  { countryTr: 'Hırvatistan', capTr: 'Zagreb', countryEn: 'Croatia', capEn: 'Zagreb', diff: 'hard' },
  { countryTr: 'Şili', capTr: 'Santiago', countryEn: 'Chile', capEn: 'Santiago', diff: 'hard' },
];

const ACT_PROMPTS = {
  tr: [
    'Uykusuz bir kedi', 'Piyangoyu yeni kazanmış biri', 'Çok acı biber yemiş şef', 'Kırmızı halıda poz veren yıldız',
    'Yavaş çekimde koşan sporcu', 'Korkulu rüyadan uyanan biri', 'Trafikte kalmış taksi şoförü', 'İlk kez kar gören penguen',
    'Opera söyleyen robot', 'Sırrını saklamaya çalışan dedektif', 'Mikrofonu bozulan sunucu', 'Gizli ajan',
    'Şampanya patlatan garson', 'Kameraya yakalanmış kedi',
  ],
  en: [
    'A sleepy house cat', 'Someone who just won the lottery', 'A chef tasting ultra-spicy chili', 'A movie star on the red carpet',
    'Slow-motion Olympic sprinter', 'A penguin seeing snow for the first time', 'Opera-singing robot', 'Undercover secret agent',
    'News anchor with a broken mic', 'Waiter popping champagne', 'Detective hiding a clue', 'Pop star losing their voice',
  ],
};

const DONT_LAUGH = {
  tr: [
    'Hiç gülmeden en ciddi halinle "Miyav" de',
    'Yanındaki kişinin gözlerinin içine 8 saniye ciddi bak',
    'Kaşlarını kaldırıp en dramatik haber spikeri gibi 2027’yi duyur',
    'Hiç gülümsemeden yavaş çekimde alkışla',
    'Ağzını açmadan en sevdiğin şarkıyı mırıldan',
    'En tuhaf yüz ifadeni yap ama asla gülme',
    'Ciddi bir ifadeyle "Ben çok havalı bir penguenim" de',
    'Göz kırpmadan kameraya bak ve "Mutlu yıllar" fısılda',
    'Kendi komik kahkahanı taklit et ama gerçekten gülme',
    'Yanındakinin taklidini 5 saniye yap, ikiniz de gülmeyin',
    'Ters ses tonuyla 10’dan geriye say',
    'Gülmeden en abartılı öpücüğü kameraya yolla',
  ],
  en: [
    'Say "Meow" with a completely serious news-anchor face',
    'Stare deadpan into the person beside you for 8 seconds',
    'Deliver a dramatic 2027 breaking news report without smiling',
    'Slow-motion clap with zero facial expression',
    'Hum a party anthem with your mouth closed—stay serious',
    'Say "I am a majestic flamingo" without cracking a smile',
    'Make the weirdest face you can without laughing',
    'Whisper "Happy New Year" without blinking',
    'Imitate the person next to you—neither of you may laugh',
    'Do an intense runway walk stare right into the lens',
    'Count backwards from 10 in a dramatic villain voice without smiling',
    'Blow an ultra-serious slow-motion kiss to the camera',
  ],
};

const SAME_THING_CATEGORIES = {
  tr: [
    'Bir pizza malzemesi', 'Bir Avrupa şehri', 'Bir renk', 'Bir meyve', 'Bir Türk şarkıcı',
    'Bir dondurma aroması', 'Bir evcil hayvan', 'Bir içecek', 'Bir mevsim', 'Bir spor dalı',
    'Bir sosyal medya uygulaması', 'Bir kahvaltılık', 'Bir süper kahraman', 'Bir yılbaşı dileği',
    'Bir araba markası', 'Bir film türü',
  ],
  en: [
    'A pizza topping', 'A European city', 'A color', 'A fruit', 'A pop star',
    'An ice cream flavor', 'A pet animal', 'A drink', 'A season', 'A sport',
    'A social app', 'A breakfast item', 'A superhero', 'A New Year wish',
    'A car brand', 'A movie genre',
  ],
};

const THIS_OR_THAT: { lTr: string; rTr: string; lEn: string; rEn: string }[] = [
  { lTr: 'Kahve', rTr: 'Çay', lEn: 'Coffee', rEn: 'Tea' },
  { lTr: 'Yaz', rTr: 'Kış', lEn: 'Summer', rEn: 'Winter' },
  { lTr: 'Deniz', rTr: 'Dağ', lEn: 'Beach', rEn: 'Mountains' },
  { lTr: 'Gece Kuşu', rTr: 'Erken Kalkan', lEn: 'Night Owl', rEn: 'Early Bird' },
  { lTr: 'Ev Partisi', rTr: 'Dışarıda Kutlama', lEn: 'House Party', rEn: 'Night Out' },
  { lTr: 'Tatlı', rTr: 'Tuzlu', lEn: 'Sweet', rEn: 'Savory' },
  { lTr: 'Film', rTr: 'Dizi', lEn: 'Movies', rEn: 'Series' },
  { lTr: 'Kedi', rTr: 'Köpek', lEn: 'Cats', rEn: 'Dogs' },
  { lTr: 'Mesaj', rTr: 'Sesli Arama', lEn: 'Text', rEn: 'Call' },
  { lTr: 'Planlı Tatil', rTr: 'Spontane Kaçamak', lEn: 'Planned Trip', rEn: 'Spontaneous' },
  { lTr: 'Geçmişe Git', rTr: 'Geleceğe Git', lEn: 'Visit Past', rEn: 'Visit Future' },
  { lTr: 'Pizza', rTr: 'Hamburger', lEn: 'Pizza', rEn: 'Burger' },
  { lTr: 'Şehir Turu', rTr: 'Doğa Kampı', lEn: 'City Break', rEn: 'Nature Camp' },
  { lTr: 'Kitap', rTr: 'Podcast', lEn: 'Books', rEn: 'Podcasts' },
  { lTr: 'Müzik', rTr: 'Sessizlik', lEn: 'Music', rEn: 'Silence' },
  { lTr: 'Altın', rTr: 'Gümüş', lEn: 'Gold', rEn: 'Silver' },
  { lTr: '2026', rTr: '2027', lEn: '2026', rEn: '2027' },
  { lTr: 'Şans', rTr: 'Yetenek', lEn: 'Luck', rEn: 'Skill' },
  { lTr: 'Karaoke', rTr: 'Dans Pisti', lEn: 'Karaoke', rEn: 'Dance Floor' },
  { lTr: 'Kar Tatili', rTr: 'Tropik Ada', lEn: 'Ski Trip', rEn: 'Tropical Island' },
  { lTr: 'Sürpriz Hediye', rTr: 'İstek Listesi', lEn: 'Surprise Gift', rEn: 'Wishlist' },
  { lTr: 'Gece Yarısı', rTr: 'Gün Doğumu', lEn: 'Midnight', rEn: 'Sunrise' },
];

const CATEGORY_CLASH = {
  tr: [
    'Dünya Başkentleri', 'Meyve ve Sebzeler', 'Ünlü Müzik Grupları', 'Türk Dizileri',
    'Spor Dalları', 'Tatlı İsimleri', 'Otomobil Markaları', 'Hayvanlar', 'Film İsimleri', 'Avrupa Ülkeleri',
  ],
  en: [
    'World Capitals', 'Fruits & Veggies', 'Famous Bands', 'Classic Movies',
    'Sports', 'Desserts', 'Car Brands', 'Animals', 'Pop Songs', 'European Countries',
  ],
};

const NY_TRIVIA: { qTr: string; aTr: string; qEn: string; aEn: string }[] = [
  {
    qTr: 'İspanya’da gece yarısı saat 12 çalarken şans için hangi meyveden 12 adet yenir?',
    aTr: 'Üzüm',
    qEn: 'In Spain, what fruit do people eat 12 of at midnight for good luck?',
    aEn: 'Grapes',
  },
  {
    qTr: 'Yeni yıla dünyada ilk giren büyük başkentlerden biri hangisidir?',
    aTr: 'Auckland / Wellington (Yeni Zelanda)',
    qEn: 'Which country is among the very first major nations to welcome New Year?',
    aEn: 'New Zealand / Kiribati',
  },
  {
    qTr: 'Japonya’da yılbaşı gecesi tapınak çanları tam kaç kez çalınır?',
    aTr: '108 kez',
    qEn: 'How many times are temple bells rung in Japan on New Year’s Eve?',
    aEn: '108 times',
  },
  {
    qTr: '2026 FIFA Dünya Kupası hangi üç ülkede düzenlendi?',
    aTr: 'ABD, Kanada ve Meksika',
    qEn: 'Which three nations co-hosted the 2026 FIFA World Cup?',
    aEn: 'USA, Canada, and Mexico',
  },
  {
    qTr: '2026 Kış Olimpiyatları İtalya’nın hangi iki şehrinde yapıldı?',
    aTr: 'Milano ve Cortina d’Ampezzo',
    qEn: 'Which two Italian host cities staged the 2026 Winter Olympics?',
    aEn: 'Milan and Cortina d’Ampezzo',
  },
  {
    qTr: 'İskoçya’da yılbaşı gecesi kutlamalarına verilen geleneksel ad nedir?',
    aTr: 'Hogmanay',
    qEn: 'What is the traditional Scottish name for New Year’s Eve?',
    aEn: 'Hogmanay',
  },
  {
    qTr: 'Brezilya’da yılbaşı gecesi barış ve şans için geleneksel olarak hangi renk giyilir?',
    aTr: 'Beyaz',
    qEn: 'What color is traditionally worn in Brazil on New Year’s Eve for peace?',
    aEn: 'White',
  },
  {
    qTr: 'New York Times Square’de yılbaşı topu ilk kez hangi yılda indirildi?',
    aTr: '1907',
    qEn: 'In what year did the Times Square New Year’s Eve Ball first drop?',
    aEn: '1907',
  },
  {
    qTr: 'Danimarka’da yeni yıla girerken şans getirmesi için kapı önlerinde ne kırılır?',
    aTr: 'Tabak',
    qEn: 'In Denmark, what do people traditionally smash on friends’ doorsteps for luck?',
    aEn: 'Plates',
  },
  {
    qTr: 'İngilizce konuşulan ülkelerde gece yarısı söylenen klasik yılbaşı şarkısı hangisidir?',
    aTr: 'Auld Lang Syne',
    qEn: 'What traditional Scottish song is sung at midnight across the English-speaking world?',
    aEn: 'Auld Lang Syne',
  },
  {
    qTr: 'Türkiye’de yılbaşı gecesi bereket getirmesi için kapı eşiğinde hangi meyve kırılır?',
    aTr: 'Nar',
    qEn: 'In Turkey, which fruit is smashed at the doorstep on New Year’s for abundance?',
    aEn: 'Pomegranate',
  },
  {
    qTr: '2027 yılı Çin takvimine göre hangi burç yılı olacak?',
    aTr: 'Keçi (Koyun) Yılı',
    qEn: 'According to the Chinese zodiac, 2027 becomes the Year of which animal?',
    aEn: 'Year of the Goat (Sheep)',
  },
  {
    qTr: 'Avustralya’da yılbaşı havai fişek gösterisiyle ünlenen ikonik köprü hangisidir?',
    aTr: 'Sidney Liman Köprüsü',
    qEn: 'Which iconic Australian bridge hosts one of the world’s first major NYE fireworks shows?',
    aEn: 'Sydney Harbour Bridge',
  },
  {
    qTr: 'Filipinler’de yılbaşı sofrasında bereket için kaç adet yuvarlak meyve bulundurulur?',
    aTr: '12 adet',
    qEn: 'In the Philippines, how many round fruits are placed on the table for NYE prosperity?',
    aEn: '12 round fruits',
  },
  {
    qTr: 'Kolombiya ve Latin Amerika’da yeni yılda çok gezmek isteyenler gece yarısı neyle yürür?',
    aTr: 'Boş bavulla',
    qEn: 'In Colombia and Latin America, what do people walk around with at midnight for a year of travel?',
    aEn: 'An empty suitcase',
  },
  {
    qTr: 'Yunanistan’da yılbaşı gecesi içine şans parası saklanan geleneksel kekin adı nedir?',
    aTr: 'Vasilopita',
    qEn: 'What is the traditional Greek New Year’s cake baked with a hidden lucky coin inside?',
    aEn: 'Vasilopita',
  },
];

const RHYTHM_CUES = {
  tr: [
    'ELLER YUKARI', 'ALKIŞ!', 'SAĞA EĞİL', 'SOLA EĞİL', 'DON!', 'GÖZ KIRP',
    'PARMAK ŞIKLAT', 'KENDİNİ GÖSTER', 'ZAFER İŞARETİ', 'OMUZ SALLA', 'KAMERAYA EL SALLA', 'KALP YAP',
    'DÖN!', 'ŞAŞIRMIŞ POZ', 'HAVAİ FİŞEK POZU', 'KADEH KALDIR',
    'İKİ ELLE ALKIŞ', 'BAŞINI SALLA', 'KAHRAMAN POZU', 'YILDIZ POZU',
  ],
  en: [
    'HANDS UP', 'CLAP!', 'LEAN RIGHT', 'LEAN LEFT', 'FREEZE!', 'WINK',
    'SNAP FINGERS', 'POINT AT CAMERA', 'PEACE SIGN', 'SHOULDER SHAKE', 'WAVE', 'MAKE A HEART',
    'SPIN!', 'SURPRISED FACE', 'RAISE A TOAST', 'DISCO POINT',
    'DOUBLE CLAP', 'HEAD NOD', 'HERO POSE', 'STAR POSE',
  ],
};

const MEMORY_SETS = {
  tr: [
    ['Altın', 'Yıldız', 'Gece', 'Saat', 'Konfeti'],
    ['Kahve', 'Kar', 'Müzik', 'Şehir', 'Rüya'],
    ['Nar', 'Şampanya', 'Kadeh', 'Işık', 'Dans'],
    ['Uçak', 'Bilet', 'Deniz', 'Güneş', 'Harita'],
    ['Kedi', 'Gitar', 'Sinema', 'Pasta', 'Kitap'],
    ['Disko', 'Ayna', 'Yılbaşı', 'Sürpriz', 'Dilek'],
    ['Kamera', 'Flaş', 'Gülüş', 'Anı', '2027'],
    ['Piyano', 'Yağmur', 'Pencere', 'Mum', 'Kış'],
  ],
  en: [
    ['Gold', 'Star', 'Midnight', 'Clock', 'Confetti'],
    ['Coffee', 'Snow', 'Music', 'City', 'Dream'],
    ['Toast', 'Champagne', 'Spark', 'Light', 'Dance'],
    ['Flight', 'Ticket', 'Ocean', 'Sun', 'Map'],
    ['Cat', 'Guitar', 'Cinema', 'Cake', 'Book'],
    ['Disco', 'Mirror', 'Countdown', 'Wish', '2027'],
    ['Camera', 'Flash', 'Laugh', 'Memory', 'Film'],
    ['Piano', 'Rain', 'Window', 'Candle', 'Winter'],
  ],
};

function filterByDifficulty<T extends { diff: Difficulty }>(list: T[], difficulty: Difficulty): T[] {
  if (difficulty === 'easy') return list.filter((i) => i.diff === 'easy');
  if (difficulty === 'medium') return list.filter((i) => i.diff === 'easy' || i.diff === 'medium');
  return list;
}

export function buildGameDeck(gameId: GameId, config: GameSessionConfig, lang: Language): GamePromptCard[] {
  const count = config.questionCount;
  const k = GAME_KICKERS[lang];
  const ext = lang !== 'tr' && lang !== 'en' ? GLOBAL_GAME_DECKS[lang] : null;
  const coreLang: 'tr' | 'en' = lang === 'tr' ? 'tr' : 'en';

  switch (gameId) {
    case 'flag-guess': {
      const pool = filterByDifficulty(FLAGS, config.difficulty);
      const source = pool.length >= count ? pool : FLAGS;
      return shuffleUnique(source, count).map((item, idx) => ({
        id: `flag-${idx}-${item.code}`,
        kicker: k.whichCountry,
        headline: '',
        flagCode: item.code,
        answer: getLocalizedCountryName(item.code, lang, item.tr, item.en),
      }));
    }

    case 'sing-word': {
      const pool = ext ? ext.singWords : SING_WORDS[coreLang];
      return shuffleUnique(pool, count).map((word, idx) => ({
        id: `sing-${idx}-${word}`,
        kicker: k.singWord,
        headline: word,
      }));
    }

    case 'logo-guess': {
      const pool = LOGO_PUZZLES.filter((l) =>
        config.difficulty === 'easy'
          ? l.difficulty === 'easy'
          : config.difficulty === 'medium'
          ? l.difficulty !== 'hard'
          : true
      );
      const source = pool.length >= count ? pool : LOGO_PUZZLES;
      return shuffleUnique(source, count).map((item) => ({
        id: `logo-${item.id}`,
        kicker: k.guessSymbol,
        headline: '',
        subline: getLogoHint(item, lang),
        answer: getLogoAnswer(item, lang),
        logoItem: item,
      }));
    }

    case 'emoji-guess': {
      if (ext) {
        const pool = filterByDifficulty(ext.emojiPuzzles, config.difficulty);
        const source = pool.length >= count ? pool : ext.emojiPuzzles;
        return shuffleUnique(source, count).map((item, idx) => ({
          id: `emoji-${idx}`,
          kicker: item.hint,
          headline: '',
          emoji: item.emoji,
          answer: item.answer,
        }));
      }
      const pool = filterByDifficulty(EMOJI_PUZZLES, config.difficulty);
      const source = pool.length >= count ? pool : EMOJI_PUZZLES;
      return shuffleUnique(source, count).map((item, idx) => ({
        id: `emoji-${idx}`,
        kicker: coreLang === 'tr' ? item.hintTr : item.hintEn,
        headline: '',
        emoji: item.emoji,
        answer: coreLang === 'tr' ? item.tr : item.en,
      }));
    }

    case 'five-seconds': {
      const pool = ext ? ext.fiveSeconds : FIVE_SECOND_PROMPTS[coreLang];
      return shuffleUnique(pool, count).map((prompt, idx) => ({
        id: `5sec-${idx}`,
        kicker: k.inFiveSec,
        headline: prompt,
      }));
    }

    case 'blind-ranking': {
      const cat = (config.category || 'food') as 'food' | 'movies' | 'cities' | 'songs' | 'vacations' | 'nye';
      const pool = ext
        ? ext.blindRanking[cat] || ext.blindRanking.food
        : BLIND_RANKING_POOLS[cat]?.[coreLang] || BLIND_RANKING_POOLS.food[coreLang];
      return shuffleUnique(pool, 5).map((item, idx) => ({
        id: `rank-${idx}`,
        kicker: k.blindRanking,
        headline: item,
      }));
    }

    case 'say-color': {
      const colorPool =
        config.difficulty === 'easy'
          ? COLOR_WORDS_I18N.slice(0, 4)
          : config.difficulty === 'medium'
          ? COLOR_WORDS_I18N.slice(0, 6)
          : COLOR_WORDS_I18N;
      const cards: GamePromptCard[] = [];
      for (let i = 0; i < count; i++) {
        const wordObj = colorPool[Math.floor(Math.random() * colorPool.length)];
        const inkCandidates = colorPool.filter((c) => c.hex !== wordObj.hex);
        const inkObj = inkCandidates[Math.floor(Math.random() * inkCandidates.length)];
        cards.push({
          id: `color-${i}`,
          kicker: k.sayInkColor,
          headline: wordObj.labels[lang],
          textColor: inkObj.hex,
          answer: inkObj.labels[lang],
        });
      }
      return cards;
    }

    case 'tongue-twister': {
      const rank = { easy: 0, medium: 1, hard: 2 };
      if (ext) {
        const pool = filterByDifficulty(ext.tongueTwisters, config.difficulty);
        const source = pool.length >= count ? pool : ext.tongueTwisters;
        const sorted = [...shuffleUnique(source, count)].sort((a, b) => rank[a.diff] - rank[b.diff]);
        return sorted.map((item, idx) => ({
          id: `tt-${idx}`,
          kicker: k.twisterNum(idx + 1),
          headline: item.text,
        }));
      }
      const pool = filterByDifficulty(TONGUE_TWISTERS, config.difficulty);
      const source = pool.length >= count ? pool : TONGUE_TWISTERS;
      const sorted = [...shuffleUnique(source, count)].sort((a, b) => rank[a.diff] - rank[b.diff]);
      return sorted.map((item, idx) => ({
        id: `tt-${idx}`,
        kicker: k.twisterNum(idx + 1),
        headline: coreLang === 'tr' ? item.tr : item.en,
      }));
    }

    case 'most-likely': {
      const pool = ext ? ext.mostLikely : MOST_LIKELY[coreLang];
      return shuffleUnique(pool, count).map((q, idx) => ({
        id: `ml-${idx}`,
        kicker: k.pointOnCamera,
        headline: q,
      }));
    }

    case 'forbidden-word': {
      if (ext) {
        return shuffleUnique(ext.forbidden, count).map((item, idx) => ({
          id: `fw-${idx}`,
          kicker: k.forbiddenPrefix(item.w),
          headline: item.q,
          forbiddenWord: item.w,
        }));
      }
      return shuffleUnique(FORBIDDEN_PROMPTS, count).map((item, idx) => {
        const w = coreLang === 'tr' ? item.wTr : item.wEn;
        return {
          id: `fw-${idx}`,
          kicker: k.forbiddenPrefix(w),
          headline: coreLang === 'tr' ? item.qTr : item.qEn,
          forbiddenWord: w,
        };
      });
    }

    case 'song-by-letter': {
      return shuffleUnique(SONG_LETTERS_I18N[lang], count).map((letter, idx) => ({
        id: `letter-${idx}-${letter}`,
        kicker: k.songStartingWith,
        headline: letter,
      }));
    }

    case 'capital-guess': {
      if (ext) {
        const pool = filterByDifficulty(ext.capitals, config.difficulty);
        const source = pool.length >= count ? pool : ext.capitals;
        return shuffleUnique(source, count).map((item, idx) => ({
          id: `cap-${idx}`,
          kicker: k.whatIsCapital,
          headline: item.country,
          answer: item.cap,
        }));
      }
      const pool = filterByDifficulty(CAPITALS, config.difficulty);
      const source = pool.length >= count ? pool : CAPITALS;
      return shuffleUnique(source, count).map((item, idx) => ({
        id: `cap-${idx}`,
        kicker: k.whatIsCapital,
        headline: coreLang === 'tr' ? item.countryTr : item.countryEn,
        answer: coreLang === 'tr' ? item.capTr : item.capEn,
      }));
    }

    case 'act-it-out': {
      const pool = ext ? ext.actPrompts : ACT_PROMPTS[coreLang];
      return shuffleUnique(pool, count).map((item, idx) => ({
        id: `act-${idx}`,
        kicker: k.actItOut,
        headline: item,
      }));
    }

    case 'try-not-to-laugh': {
      const pool = ext ? ext.dontLaugh : DONT_LAUGH[coreLang];
      return shuffleUnique(pool, count).map((item, idx) => ({
        id: `laugh-${idx}`,
        kicker: k.tryNotToLaugh,
        headline: item,
      }));
    }

    case 'say-same-thing': {
      const pool = ext ? ext.sameThing : SAME_THING_CATEGORIES[coreLang];
      return shuffleUnique(pool, count).map((cat, idx) => ({
        id: `same-${idx}`,
        kicker: k.sayTogether,
        headline: cat,
      }));
    }

    case 'this-or-that': {
      if (ext) {
        return shuffleUnique(ext.thisOrThat, count).map((pair, idx) => ({
          id: `tot-${idx}`,
          kicker: k.thisOrThat,
          headline: '',
          leftOption: pair.l,
          rightOption: pair.r,
        }));
      }
      return shuffleUnique(THIS_OR_THAT, count).map((pair, idx) => ({
        id: `tot-${idx}`,
        kicker: k.thisOrThat,
        headline: '',
        leftOption: coreLang === 'tr' ? pair.lTr : pair.lEn,
        rightOption: coreLang === 'tr' ? pair.rTr : pair.rEn,
      }));
    }

    case 'category-clash': {
      const pool = ext ? ext.categoryClash : CATEGORY_CLASH[coreLang];
      return shuffleUnique(pool, count).map((cat, idx) => ({
        id: `clash-${idx}`,
        kicker: k.categoryClash,
        headline: cat,
      }));
    }

    case 'ny-trivia': {
      if (ext) {
        return shuffleUnique(ext.nyTrivia, count).map((item, idx) => ({
          id: `triv-${idx}`,
          kicker: k.nyTrivia,
          headline: item.q,
          answer: item.a,
        }));
      }
      return shuffleUnique(NY_TRIVIA, count).map((item, idx) => ({
        id: `triv-${idx}`,
        kicker: k.nyTrivia,
        headline: coreLang === 'tr' ? item.qTr : item.qEn,
        answer: coreLang === 'tr' ? item.aTr : item.aEn,
      }));
    }

    case 'catch-rhythm': {
      const pool = ext ? ext.rhythmCues : RHYTHM_CUES[coreLang];
      return shuffleUnique(pool, count).map((cue, idx) => ({
        id: `rhy-${idx}`,
        kicker: k.hitTheBeat,
        headline: cue,
      }));
    }

    case 'memory-test': {
      const sets = shuffleUnique(ext ? ext.memorySets : MEMORY_SETS[coreLang], count);
      const sliceCount = config.difficulty === 'easy' ? 3 : config.difficulty === 'medium' ? 4 : 5;
      return sets.map((words, idx) => ({
        id: `mem-${idx}`,
        kicker: k.memorizeThese,
        headline: words.slice(0, sliceCount).join('  ·  '),
        memoryItems: words.slice(0, sliceCount),
        answer: words.slice(0, sliceCount).join(' · '),
      }));
    }

    case 'poison-gift': {
      return [
        {
          id: 'poison-session',
          kicker: k.poisonGift,
          headline: k.poisonHeadline,
        },
      ];
    }

    case 'song-duel': {
      const pool = ext ? ext.singWords : SING_WORDS[coreLang];
      return shuffleUnique(pool, count).map((word, idx) => ({
        id: `duel-${idx}-${word}`,
        kicker: k.songDuel,
        headline: word,
      }));
    }

    case 'prediction-2027': {
      if (ext) {
        return shuffleUnique(ext.predictions2027, count).map((item, idx) => {
          const winner = item.opts[Math.floor(Math.random() * item.opts.length)];
          return {
            id: `pred-${idx}`,
            kicker: item.q,
            headline: winner,
            rouletteOptions: item.opts,
          };
        });
      }
      return shuffleUnique(PREDICTIONS_2027, count).map((item, idx) => {
        const opts = coreLang === 'tr' ? item.optsTr : item.optsEn;
        const winner = opts[Math.floor(Math.random() * opts.length)];
        return {
          id: `pred-${idx}`,
          kicker: coreLang === 'tr' ? item.qTr : item.qEn,
          headline: winner,
          rouletteOptions: opts,
        };
      });
    }

    case 'pass-the-phone': {
      const pool = ext ? ext.passThePhone : PASS_THE_PHONE[coreLang];
      return shuffleUnique(pool, count).map((line, idx) => ({
        id: `pass-${idx}`,
        kicker: k.passThePhone,
        headline: line,
      }));
    }

    case 'stop-at-zero': {
      return Array.from({ length: count }).map((_, idx) => ({
        id: `stop-${idx}`,
        kicker: k.stopRightAt(config.secondsPerQuestion),
        headline: `${config.secondsPerQuestion}.00`,
      }));
    }

    case 'voice-jump': {
      return [
        {
          id: 'voice-jump-run',
          kicker: k.voiceJump,
          headline: '',
        },
      ];
    }

    case 'truth-or-dare': {
      const truths = shuffleUnique(ext ? ext.truths : TRUTH_PROMPTS[coreLang], count);
      const dares = shuffleUnique(ext ? ext.dares : DARE_PROMPTS[coreLang], count);
      return Array.from({ length: count }).map((_, idx) => ({
        id: `tod-${idx}`,
        kicker: k.pickYourSide,
        headline: '',
        leftOption: k.truthOption,
        rightOption: k.dareOption,
        truthText: truths[idx % truths.length],
        dareText: dares[idx % dares.length],
      }));
    }

    case 'forehead-guess': {
      const cat = config.category || 'mix';
      let pool: string[];
      if (ext) {
        pool =
          cat === 'mix'
            ? [...ext.forehead.celebs, ...ext.forehead.movies, ...ext.forehead.animals, ...ext.forehead.nye]
            : ext.forehead[cat as 'celebs' | 'movies' | 'animals' | 'nye'] || ext.forehead.nye;
      } else {
        pool =
          cat === 'mix'
            ? [
                ...FOREHEAD_POOLS.celebs[coreLang],
                ...FOREHEAD_POOLS.movies[coreLang],
                ...FOREHEAD_POOLS.animals[coreLang],
                ...FOREHEAD_POOLS.nye[coreLang],
              ]
            : FOREHEAD_POOLS[cat]?.[coreLang] || FOREHEAD_POOLS.nye[coreLang];
      }
      return shuffleUnique(pool, count).map((word, idx) => ({
        id: `head-${idx}`,
        kicker: k.foreheadControls,
        headline: word,
      }));
    }

    case 'whisper-challenge': {
      const pool = ext ? ext.whisperPhrases : WHISPER_PHRASES[coreLang];
      return shuffleUnique(pool, count).map((phrase, idx) => ({
        id: `whisp-${idx}`,
        kicker: k.whisperChallenge,
        headline: phrase,
      }));
    }

    case 'lie-detector': {
      const pool = ext ? ext.lieDetector : LIE_DETECTOR_QUESTIONS[coreLang];
      return shuffleUnique(pool, count).map((q, idx) => ({
        id: `lie-${idx}`,
        kicker: k.lieDetectorTap,
        headline: q,
      }));
    }

    case 'word-bomb': {
      const maxSec = Math.max(9, config.secondsPerQuestion);
      const minSec = Math.max(6, Math.round(maxSec * 0.55));
      const pool = ext ? ext.wordBomb : WORD_BOMB_CATEGORIES[coreLang];
      return shuffleUnique(pool, count).map((cat, idx) => ({
        id: `bomb-${idx}`,
        kicker: k.wordBombTap,
        headline: cat,
        bombDurationSec: minSec + Math.random() * (maxSec - minSec),
      }));
    }

    case 'two-truths-one-lie': {
      const pool = ext ? ext.twoTruths : TWO_TRUTHS_TOPICS[coreLang];
      return shuffleUnique(pool, count).map((topic, idx) => ({
        id: `2t1l-${idx}`,
        kicker: k.twoTruthsOneLie,
        headline: topic,
      }));
    }
  }
}

const PREDICTIONS_2027: { qTr: string; qEn: string; optsTr: string[]; optsEn: string[] }[] = [
  {
    qTr: '2027’de başına gelecek en büyük sürpriz?',
    qEn: 'Your biggest surprise in 2027?',
    optsTr: ['Ani Yurtdışı Bileti', 'Büyük Terfi', 'Sürpriz Aşk', 'Viral Video', 'Yeni Ev', 'Piyango Şansı', 'Hayalindeki Tatil', 'Gizli Hayran'],
    optsEn: ['Spontaneous Flight', 'Big Promotion', 'Surprise Romance', 'Going Viral', 'Dream Apartment', 'Lucky Windfall', 'Bucket-List Trip', 'Secret Admirer'],
  },
  {
    qTr: '2027’de aşk hayatın nasıl geçecek?',
    qEn: 'Your 2027 love forecast?',
    optsTr: ['Masal Gibi Aşk', 'Eski Mesaj Atacak', 'Yaz Aşkı', 'Sadece Kendine Aşık', 'Evlilik Teklifi', 'Platonik Çıkacak', 'Ruh Eşinle Tanışma', 'Tam Kaos'],
    optsEn: ['Fairytale Romance', 'Ex Texts Back', 'Summer Fling', 'Self-Love Era', 'Engagement Ring', 'Crush Confesses', 'Meet Your Soulmate', 'Pure Chaos'],
  },
  {
    qTr: '2027’de ilk gideceğin yer?',
    qEn: 'Your first destination in 2027?',
    optsTr: ['Roma', 'Tokyo', 'Paris', 'Kapadokya', 'Bali', 'New York', 'Kaş', 'Barselona'],
    optsEn: ['Rome', 'Tokyo', 'Paris', 'Cappadocia', 'Bali', 'New York', 'Amalfi Coast', 'Barcelona'],
  },
  {
    qTr: '2027’deki finansal durumun?',
    qEn: 'Your 2027 money energy?',
    optsTr: ['Zenginlik Çağı', 'Kahveye Batan Bütçe', 'Sürpriz İkramiye', 'Yatırım Dehası', 'Alışveriş Krizi', 'Bolluk & Bereket', 'Kendi İşini Kurma', 'Beleş Tatil'],
    optsEn: ['Wealth Era', 'Broke From Lattes', 'Surprise Bonus', 'Investing Genius', 'Shopping Spree', 'Pure Abundance', 'Side Hustle Boom', 'Free Vacation'],
  },
  {
    qTr: '2027’de kazanacağın yeni alışkanlık?',
    qEn: 'Your new 2027 habit?',
    optsTr: ['Sabah 6’da Kalkma', 'Düzenli Spor', 'Her Ay Bir Kitap', 'Erken Uyuma', 'Şef Gibi Yemek', 'Dijital Detoks', 'Her Hafta Gezme', 'Sıfır Stres'],
    optsEn: ['6 AM Club', 'Gym Consistency', 'Book a Month', 'Sleep Before Midnight', 'Home Chef Era', 'Digital Detox', 'Weekend Explorer', 'Zero Stress'],
  },
  {
    qTr: '2027’nin senin için tek kelimesi?',
    qEn: 'One word that defines your 2027?',
    optsTr: ['ÖZGÜRLÜK', 'ŞANS', 'AŞK', 'ZİRVE', 'HUZUR', 'MACERA', 'PARLAMA', 'MUCİZE'],
    optsEn: ['FREEDOM', 'LUCK', 'LOVE', 'PEAK', 'PEACE', 'ADVENTURE', 'GLOW-UP', 'MIRACLE'],
  },
  {
    qTr: '2027’de hangi ünlüyle arkadaş olursun?',
    qEn: 'Which vibe matches your 2027?',
    optsTr: ['Tarkan', 'Zendaya', 'Cem Yılmaz', 'Pedro Pascal', 'Hadise', 'Rihanna', 'Kıvanç Tatlıtuğ', 'Taylor Swift'],
    optsEn: ['Zendaya', 'Pedro Pascal', 'Rihanna', 'Taylor Swift', 'Keanu Reeves', 'Dua Lipa', 'Ryan Gosling', 'Beyoncé'],
  },
  {
    qTr: '2027’de en çok neye para harcarsın?',
    qEn: 'What will drain your wallet in 2027?',
    optsTr: ['Uçak Biletleri', 'Konser & Festival', 'Kahve & Tatlı', 'Yeni Telefon', 'Kıyafet & Ayakkabı', 'Restoran Keşifleri', 'Ev Dekorasyonu', 'Hediyeler'],
    optsEn: ['Flight Tickets', 'Concerts & Festivals', 'Iced Coffee', 'Tech Upgrades', 'Wardrobe Refresh', 'Fine Dining', 'Home Decor', 'Party Gifts'],
  },
  {
    qTr: '2027’de seni kim en çok güldürecek?',
    qEn: 'Who will make you laugh most in 2027?',
    optsTr: ['Yanındaki Kişi', 'En Yakın Arkadaşın', 'Yeni Tanışacağın Biri', 'Ailen', 'İş Arkadaşların', 'Kendi Sakarlıkların', 'Eski Bir Dost', 'Evcil Hayvanın'],
    optsEn: ['Person Next To You', 'Your Best Friend', 'Someone Brand New', 'Your Family', 'Work Bestie', 'Your Own Clumsiness', 'An Old Friend', 'A Future Pet'],
  },
  {
    qTr: '2027’de telefonuna gelecek en şok mesaj?',
    qEn: 'Most shocking text you will get in 2027?',
    optsTr: ['"Havalimanındayım, gel!"', '"İşe kabul edildin!"', '"Sana itirafım var..."', '"Büyük ödülü kazandın!"', '"Biletleri aldım, hazırlan"', '"Seni çok özledim"', '"Evleniyoruz!"', '"Sürpriz parti senin için!"'],
    optsEn: ['"At the airport, come!"', '"You got the job!"', '"I have a confession..."', '"You won the giveaway!"', '"Booked flights, pack up"', '"I miss you so much"', '"We’re getting married!"', '"Surprise party for you!"'],
  },
  {
    qTr: '2027 yazında neredesin?',
    qEn: 'Where are you in Summer 2027?',
    optsTr: ['Ege Koylarında', 'İtalya Sahilinde', 'Yunan Adalarında', 'Müzik Festivalinde', 'Yat Turunda', 'Klima Altında', 'Bali Plajında', 'Road Trip’te'],
    optsEn: ['Greek Islands', 'Amalfi Coast', 'Music Festival', 'Yacht Week', 'Under the AC', 'Bali Beach Club', 'Coastal Road Trip', 'Ibiza Sunset'],
  },
  {
    qTr: '2027’de gizli süper gücün ne olacak?',
    qEn: 'Your secret superpower in 2027?',
    optsTr: ['Doğru Zamanda Orada Olma', 'Sıfır Pişmanlık', 'Anında İkna Etme', 'Sonsuz Enerji', 'Kusursuz Fotojeniklik', 'Altıncı His', 'Mükemmel Zamanlama', 'Herkesi Güldürme'],
    optsEn: ['Always Lucky Timing', 'Zero Regrets', 'Instant Charisma', 'Unlimited Energy', 'Flawless Photos', 'Sixth Sense', 'Perfect Intuition', 'Main Character Aura'],
  },
];

const PASS_THE_PHONE = {
  tr: [
    'Gece yarısı olmadan uyuyakalacak kişiye ver',
    '2027’de kesin aşık olacak kişiye ver',
    'Mesajlara 3 gün sonra dönen kişiye ver',
    'Grubun en dramatik kişisine ver',
    'Her yılbaşı aynı şarkıyı açan kişiye ver',
    'En çok dedikodu bilen kişiye ver',
    'Hesabı hep en son kontrol eden kişiye ver',
    'Gizlice en iyi dans eden kişiye ver',
    'Sabah alarmını 15 kez erteleyen kişiye ver',
    'Spontane uçak bileti alabilecek kişiye ver',
    'En çok fotoğraf çektiren kişiye ver',
    '2027’de en çok para harcayacak kişiye ver',
    'Her tartışmayı espriyle çözen kişiye ver',
    'Gece yarısı ilk duygusallaşacak kişiye ver',
    'Yılbaşı kararlarını 2 Ocak’ta bozacak kişiye ver',
    'En geç hazırlanan kişiye ver',
    'Grubun gizli şefine ver',
    'Telefonunu sürekli bir yerde unutan kişiye ver',
    'En çok kahve tüketen kişiye ver',
    'Bu odadaki en iyi sır saklayan kişiye ver',
    'Partinin DJ’liğini eline alacak kişiye ver',
    'En komik kahkahaya sahip kişiye ver',
  ],
  en: [
    'Someone who will fall asleep before midnight',
    'Someone most likely to fall in love in 2027',
    'Someone who replies to texts 3 days late',
    'The most dramatic person in this room',
    'Someone who hijacks the party playlist',
    'The person who always knows the gossip first',
    'Someone who takes the longest to get ready',
    'The secret best dancer in the group',
    'Someone who snoozes their alarm 15 times',
    'Someone who would book a spontaneous flight tonight',
    'The person who takes 100 photos to post 1',
    'Someone who will spend the most money in 2027',
    'The peacemaker who defuses every argument',
    'Someone who will cry happy tears at midnight',
    'Someone who breaks New Year’s resolutions on Jan 2',
    'The best cook in the group',
    'Someone who constantly loses their phone',
    'The biggest coffee addict here',
    'The best secret-keeper in the room',
    'Someone who is always hungry at 2 AM',
    'The person with the most contagious laugh',
    'Someone destined to go viral in 2027',
  ],
};

const TRUTH_PROMPTS = {
  tr: [
    '2026’da yaptığın ama kimseye söylemediğin en komik şey ne?',
    'Bu odadaki birinin telefonuna 10 saniye bakabilsen kime bakardın?',
    '2026’da en çok pişman olduğun harcama neydi?',
    'Şu an telefonundaki en son arattığın şey ne?',
    'Bu yıl birine söylediğin en büyük beyaz yalan neydi?',
    '2027’de hayatından kesin çıkarmak istediğin alışkanlık ne?',
    'Bu odadaki en kötü şoför sence kim?',
    'Gizlice hayran olduğun ama itiraf etmediğin bir şarkı söyle',
    '2026’nın senin için en utandırıcı anı neydi?',
    'Eski bir mesajlaşmayı silebilsen hangisini silerdin?',
    'Bu grupta ıssız adaya düşsen yanına kimi almazdın?',
    'Son 1 yılda en çok kimi stalkladın?',
    '2027’den en gizli dileğin ne?',
    'Hiç "hastayım" deyip bir buluşmayı ektin mi?',
    'Bu odadaki kimin stilini gizlice kıskanıyorsun?',
    'Telefonundaki en garip fotoğrafın hikayesi ne?',
  ],
  en: [
    'What is the funniest thing you did in 2026 that nobody knows?',
    'Whose phone in this room would you peek at for 10 seconds?',
    'What was your most regrettable purchase of 2026?',
    'What is the very last thing in your search history?',
    'What is the biggest white lie you told this year?',
    'Which habit are you desperately leaving behind in 2026?',
    'Who is secretly the worst driver in this room?',
    'What is your most embarrassing guilty-pleasure song?',
    'What was your most awkward moment of 2026?',
    'If you could unsend one text from this year, which one?',
    'Who here would survive least on a deserted island?',
    'Have you ever faked being sick to cancel plans this year?',
    'What is your most secret wish for 2027?',
    'Whose wardrobe in this room do you secretly envy?',
    'Who here takes the longest to get over a crush?',
    'What is the story behind the weirdest photo on your phone?',
  ],
};

const DARE_PROMPTS = {
  tr: [
    'Kameraya 5 saniye boyunca en abartılı kırmızı halı pozunu ver',
    'Yanındaki kişinin en komik taklidini hemen şimdi yap',
    'Ağzını açmadan en sevdiğin şarkının nakaratını mırıldan',
    '2027’ye girmiş gibi 5 saniye boyunca abartılı kutlama dansı yap',
    'Kameraya bakarak en dramatik dizi repliğini doğaçla',
    'Göz kırpmadan 8 saniye kameraya ciddi bak',
    'Solundaki kişiye 3 abartılı iltifat et',
    'Yavaş çekimde şampanya patlatma sahnesi canlandır',
    'En komik ses tonunla "Mutlu Yıllar 2027" diye bağır',
    'Kameraya robot gibi yürüyüp selam ver',
    '10 saniye boyunca sadece fısıldayarak konuş',
    'Sağındaki kişiyle senkronize kalp pozu ver',
    'Kendi hayali ödül konuşmanı 8 saniyede yap',
    'En sevdiğin hayvanın sesini ve hareketini canlandır',
    'Kameraya bakarak tek nefeste 10’dan geriye say',
    'En havalı DJ hareketini yapıp partiyi coştur',
  ],
  en: [
    'Strike your most dramatic red-carpet pose for 5 seconds',
    'Do your best impression of the person next to you right now',
    'Hum a party anthem with your mouth closed while others guess',
    'Do a 5-second over-the-top midnight victory dance',
    'Deliver an Oscar acceptance speech to the camera in 8 seconds',
    'Stare deadpan into the camera without blinking for 8 seconds',
    'Give 3 dramatic compliments to the person on your left',
    'Act out popping a champagne bottle in ultra slow motion',
    'Announce "Happy 2027!" like a stadium sports commentator',
    'Walk up to the lens like a runway supermodel',
    'Do a synchronized heart pose with the person next to you',
    'Speak only in a dramatic whisper for the next round',
    'Impersonate your favorite animal on camera right now',
    'Count down from 10 in one single breath at lightning speed',
    'Show off your signature DJ drop move to the camera',
    'Sing the chorus of a holiday song in opera voice',
  ],
};

const FOREHEAD_POOLS: Record<string, { tr: string[]; en: string[] }> = {
  celebs: {
    tr: [
      'Tarkan', 'Sezen Aksu', 'Cem Yılmaz', 'Barış Manço', 'Hadise', 'Kıvanç Tatlıtuğ', 'Serenay Sarıkaya', 'Acun Ilıcalı',
      'Kemal Sunal', 'Kenan Doğulu', 'Mabel Matiz', 'Demet Akalın', 'Cristiano Ronaldo', 'Lionel Messi', 'Taylor Swift', 'Rihanna',
      'Brad Pitt', 'Leonardo DiCaprio', 'Beyoncé', 'Shakira',
    ],
    en: [
      'Taylor Swift', 'Beyoncé', 'Cristiano Ronaldo', 'Lionel Messi', 'Rihanna', 'Leonardo DiCaprio', 'Zendaya', 'Tom Holland',
      'Dwayne Johnson', 'Lady Gaga', 'Brad Pitt', 'Adele', 'Elon Musk', 'Billie Eilish', 'Shakira', 'Ed Sheeran',
      'Bruno Mars', 'Keanu Reeves', 'Ariana Grande', 'Pedro Pascal',
    ],
  },
  movies: {
    tr: [
      'Harry Potter', 'Titanik', 'Hababam Sınıfı', 'G.O.R.A.', 'Yüzüklerin Efendisi', 'Örümcek Adam', 'Squid Game', 'La Casa de Papel',
      'Matrix', 'Aslan Kral', 'Karlar Ülkesi', 'Recep İvedik', 'Kurtlar Vadisi', 'Aşk-ı Memnu', 'Avrupa Yakası', 'Friends',
      'Stranger Things', 'Batman', 'Avatar', 'Hızlı ve Öfkeli',
    ],
    en: [
      'Harry Potter', 'Titanic', 'Lord of the Rings', 'Spider-Man', 'Squid Game', 'Money Heist', 'The Matrix', 'The Lion King',
      'Frozen', 'Friends', 'Stranger Things', 'Batman', 'Avatar', 'Fast & Furious', 'Star Wars', 'Jurassic Park',
      'Home Alone', 'Inception', 'Toy Story', 'Barbie',
    ],
  },
  animals: {
    tr: [
      'Penguen', 'Zürafa', 'Flamingo', 'Ahtapot', 'Kanguru', 'Tembel Hayvan', 'Yunus', 'Bukalemun',
      'Kirpi', 'Panda', 'Tavus Kuşu', 'Su Aygırı', 'Baykuş', 'Çita', 'Deve', 'Kutup Ayısı',
      'Sincap', 'Pelikan', 'Koala', 'Geyik',
    ],
    en: [
      'Penguin', 'Giraffe', 'Flamingo', 'Octopus', 'Kangaroo', 'Sloth', 'Dolphin', 'Chameleon',
      'Hedgehog', 'Panda', 'Peacock', 'Hippo', 'Owl', 'Cheetah', 'Camel', 'Polar Bear',
      'Squirrel', 'Pelican', 'Koala', 'Reindeer',
    ],
  },
  nye: {
    tr: [
      'Noel Baba', 'Havai Fişek', 'Şampanya', 'Yılbaşı Ağacı', 'Kardan Adam', 'Tombala', 'Konfeti', 'Geri Sayım',
      'Hediye Paketi', 'Kar Küresi', 'Kızak', 'Sıcak Çikolata', 'Disko Topu', 'Kokina Çiçeği', 'Hindi', 'Kestane',
      'Nar Kırmak', 'Piyango Bileti', 'Şömine', 'Işık Zinciri',
    ],
    en: [
      'Santa Claus', 'Fireworks', 'Champagne', 'Christmas Tree', 'Snowman', 'Confetti', 'Countdown', 'Gift Box',
      'Snow Globe', 'Sleigh', 'Hot Chocolate', 'Disco Ball', 'Sparkler', 'Midnight Kiss', 'Reindeer', 'Candy Cane',
      'Fireplace', 'Party Hat', 'Resolution', 'Mistletoe',
    ],
  },
};

const WHISPER_PHRASES = {
  tr: [
    'Noel Baba bacada sıkıştı',
    'Şampanya patladı kedi kaçtı',
    '2027’de hepimiz zengin oluyoruz',
    'Fırındaki hindi biraz fazla kızardı',
    'Kardan adamın burnunu kim yedi?',
    'Gece yarısı nar kırmayı unutma',
    'Tombalada çinko yapmadan kalkmam',
    'Kestane kebap yemesi sevap',
    'Geyikler kırmızı ışıkta durdu',
    'Bu gece uyuyan hesabını öder',
    'Konfetiler salona kadar uçtu',
    'Sıcak çikolataya tarçın dök',
    'Yılbaşı çekilişi bana çıkacak',
    'Pijamayla partiye gelmek serbest',
    'Kar yağarsa kartopu savaşı başlar',
    'Yeni yıl kararım spora başlamak',
    'Saat on ikiye beş var',
    'Disko topu tavandan parlıyor',
  ],
  en: [
    'Santa got stuck in the chimney',
    'The champagne popped and scared the cat',
    'We are all getting rich in 2027',
    'Who ate the snowman’s carrot nose?',
    'Don’t forget the midnight countdown',
    'Whoever falls asleep pays for brunch',
    'Confetti is literally everywhere now',
    'Pour extra marshmallows in the cocoa',
    'Reindeer stopped at a red light',
    'Pajamas are mandatory at this party',
    'My New Year resolution starts Monday',
    'Five minutes left until midnight',
    'The disco ball is spinning too fast',
    'Wrap that giant present with tape',
    'Snowball fight in the backyard at noon',
    'Pass the sparkling cider right now',
    'This playlist deserves a Grammy award',
    'Make a secret wish before zero',
  ],
};

const LIE_DETECTOR_QUESTIONS = {
  tr: [
    '2026’da hiç beyaz yalan söyledin mi?',
    'Bu odadaki herkese %100 güveniyor musun?',
    '2027 hedeflerine gerçekten uyacak mısın?',
    'Bu yıl eski sevgilinin profiline baktın mı?',
    'Şu an sakladığın gizli bir sırrın var mı?',
    'Bu grupta en iyi dans edenin sen olduğunu mu düşünüyorsun?',
    'Hiç bir hediyeyi beğenmeyip beğenmiş gibi yaptın mı?',
    'Bu gece saat 02:00’den önce uyuyacak mısın?',
    'Telefonunun şifresini yanındaki kişiye verir misin?',
    '2026’da yaptığın bir şeyden hâlâ pişman mısın?',
    'Bu yıl "yoldayım" deyip hâlâ evde olduğun oldu mu?',
    'Gelecek yıl kesin zengin olacağına inanıyor musun?',
    'Bu odadaki birinin yemeğini gizlice beğenmediğin oldu mu?',
    'Gizlice ünlü olmak istiyor musun?',
    'Son 1 haftada kimse hakkında dedikodu yaptın mı?',
    'Bu gece hayatının en iyi yılbaşı gecelerinden biri mi?',
  ],
  en: [
    'Did you tell any white lies in 2026?',
    'Do you trust everyone in this room 100%?',
    'Will you actually stick to your 2027 resolutions?',
    'Did you stalk an ex’s profile this year?',
    'Are you keeping a secret right now?',
    'Do you secretly think you’re the best dancer here?',
    'Have you ever pretended to love a bad gift?',
    'Are you staying awake past 2 AM tonight?',
    'Would you hand your unlocked phone to the person beside you?',
    'Have you texted "on my way" while still in bed this year?',
    'Do you secretly want to become famous?',
    'Did you gossip about someone in the last 7 days?',
    'Are you still regretting one choice from 2026?',
    'Have you ever regifted a holiday present?',
    'Do you genuinely love pineapple on pizza?',
    'Is tonight one of your best New Year’s Eves ever?',
  ],
};

const WORD_BOMB_CATEGORIES = {
  tr: [
    'Kırmızı Şeyler', 'Avrupa Şehirleri', 'Ünlü Şarkıcılar', 'Tatlı İsimleri',
    'Yılbaşı Hediyeleri', 'Kahvaltılıklar', 'Otomobil Markaları', 'Dizi & Filmler',
    'Hayvanlar', 'Spor Dalları', 'İçecekler', 'Meslekler',
    'Mutfak Eşyaları', 'Tatil Yerleri',
  ],
  en: [
    'Red Things', 'European Cities', 'Famous Singers', 'Desserts',
    'Holiday Gifts', 'Breakfast Foods', 'Car Brands', 'Movies & Shows',
    'Animals', 'Sports', 'Drinks', 'Jobs',
    'Kitchen Items', 'Dream Destinations',
  ],
};

const TWO_TRUTHS_TOPICS = {
  tr: [
    '2026’da yaşadığın 3 olay',
    'Çocukluğunla ilgili 3 anı',
    'Tatil maceralarınla ilgili 3 şey',
    'Gizli yeteneklerinle ilgili 3 cümle',
    '2027 hedeflerinle ilgili 3 şey',
    'En tuhaf alışkanlıklarınla ilgili 3 cümle',
    'Yemek zevkinle ilgili 3 gerçek',
    'Okul yıllarınla ilgili 3 anı',
    'Müzik & konser anılarınla ilgili 3 şey',
    'Aşk & arkadaşlık hakkında 3 cümle',
    'Korkularınla ilgili 3 şey',
    'Şanslı anlarınla ilgili 3 olay',
  ],
  en: [
    '3 things that happened to you in 2026',
    '3 childhood memories',
    '3 wild travel stories',
    '3 statements about your hidden talents',
    '3 goals you have for 2027',
    '3 quirky daily habits',
    '3 bold food opinions',
    '3 school-year stories',
    '3 concert or music memories',
    '3 fun facts about your friendships',
    '3 irrational fears',
    '3 lucky coincidences in your life',
  ],
};

export function getGameById(id: GameId): GameDefinition {
  return GAMES_CATALOG.find((g) => g.id === id) || GAMES_CATALOG[0];
}
