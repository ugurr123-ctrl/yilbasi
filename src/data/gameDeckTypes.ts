import { Difficulty } from '../types';

export interface EmojiPuzzleEntry {
  emoji: string;
  answer: string;
  hint: string;
  diff: Difficulty;
}

export interface TongueTwisterEntry {
  text: string;
  diff: Difficulty;
}

export interface ForbiddenWordEntry {
  q: string;
  w: string;
}

export interface CapitalEntry {
  country: string;
  cap: string;
  diff: Difficulty;
}

export interface ThisOrThatEntry {
  l: string;
  r: string;
}

export interface TriviaEntry {
  q: string;
  a: string;
}

export interface PredictionEntry {
  q: string;
  opts: string[];
}

export interface LocalizedGameDeck {
  singWords: string[];
  emojiPuzzles: EmojiPuzzleEntry[];
  fiveSeconds: string[];
  blindRanking: Record<'food' | 'movies' | 'cities' | 'songs' | 'vacations' | 'nye', string[]>;
  tongueTwisters: TongueTwisterEntry[];
  mostLikely: string[];
  forbidden: ForbiddenWordEntry[];
  capitals: CapitalEntry[];
  actPrompts: string[];
  dontLaugh: string[];
  sameThing: string[];
  thisOrThat: ThisOrThatEntry[];
  categoryClash: string[];
  nyTrivia: TriviaEntry[];
  rhythmCues: string[];
  memorySets: string[][];
  predictions2027: PredictionEntry[];
  passThePhone: string[];
  truths: string[];
  dares: string[];
  forehead: Record<'celebs' | 'movies' | 'animals' | 'nye', string[]>;
  whisperPhrases: string[];
  lieDetector: string[];
  wordBomb: string[];
  twoTruths: string[];
}
