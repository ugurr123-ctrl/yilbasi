export type Language =
  | 'tr'
  | 'en'
  | 'es'
  | 'fr'
  | 'de'
  | 'it'
  | 'pt'
  | 'ru'
  | 'ar'
  | 'ja'
  | 'ko'
  | 'zh';

export type NavTab = 'home' | 'games' | 'camera' | 'memories';

export type AppScreen =
  | { view: 'tab'; tab: NavTab }
  | { view: 'game-setup'; gameId: GameId }
  | { view: 'game-play'; gameId: GameId; config: GameSessionConfig }
  | { view: 'countdown-setup' }
  | { view: 'countdown-live'; previewMode: boolean; voiceEnabled: boolean }
  | { view: 'memory-prompt-setup'; categoryId?: MemoryPromptCategoryId }
  | { view: 'memory-prompt-live'; categoryId: MemoryPromptCategoryId }
  | { view: 'photo-booth' }
  | { view: 'time-capsule-hub' }
  | { view: 'night-movie' };

export type GameId =
  | 'flag-guess'
  | 'sing-word'
  | 'logo-guess'
  | 'emoji-guess'
  | 'five-seconds'
  | 'blind-ranking'
  | 'say-color'
  | 'tongue-twister'
  | 'most-likely'
  | 'forbidden-word'
  | 'song-by-letter'
  | 'capital-guess'
  | 'act-it-out'
  | 'try-not-to-laugh'
  | 'say-same-thing'
  | 'this-or-that'
  | 'category-clash'
  | 'ny-trivia'
  | 'catch-rhythm'
  | 'memory-test'
  | 'poison-gift'
  | 'song-duel'
  | 'prediction-2027'
  | 'pass-the-phone'
  | 'stop-at-zero'
  | 'voice-jump'
  | 'truth-or-dare'
  | 'forehead-guess'
  | 'whisper-challenge'
  | 'lie-detector'
  | 'word-bomb'
  | 'two-truths-one-lie';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type PlayerMode = 'solo' | 'multi';

export interface GameSessionConfig {
  mode: PlayerMode;
  difficulty: Difficulty;
  questionCount: number;
  secondsPerQuestion: number;
  category?: string;
  players?: string[];
}

export type MemoryCategory =
  | 'game'
  | 'countdown'
  | 'friends'
  | 'couples'
  | 'farewell'
  | 'hopes'
  | 'photo'
  | 'capsule'
  | 'movie';

export type MemoryPromptCategoryId = 'farewell' | 'hopes' | 'friends' | 'couples';

export interface StoredMemory {
  id: string;
  title: string;
  subtitle?: string;
  category: MemoryCategory;
  mediaType: 'video' | 'image';
  mimeType: string;
  blob: Blob;
  thumbnailDataUrl?: string;
  durationSec?: number;
  createdAt: number;
  favorite: boolean;
  gameId?: GameId;
  // Time capsule fields
  unlockAt?: number;
  recipient?: string;
  unlockedEarly?: boolean;
}

export type PhotoFilterId = 'analog' | 'bw' | 'nostalgic' | 'golden';
export type StripFrameId = 'obsidian' | 'gold2027' | 'film' | 'minimal';

export interface RecordingResult {
  blob: Blob;
  mimeType: string;
  durationSec: number;
  thumbnailDataUrl?: string;
}
