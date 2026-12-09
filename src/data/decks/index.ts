import { Language } from '../../types';
import { LocalizedGameDeck } from '../gameDeckTypes';
import { DECK_ES } from './deckEs';
import { DECK_FR } from './deckFr';
import { DECK_DE } from './deckDe';
import { DECK_IT } from './deckIt';
import { DECK_PT } from './deckPt';
import { DECK_RU } from './deckRu';
import { DECK_AR } from './deckAr';
import { DECK_JA } from './deckJa';
import { DECK_KO } from './deckKo';
import { DECK_ZH } from './deckZh';

export type ExtendedLanguage = Exclude<Language, 'tr' | 'en'>;

export const GLOBAL_GAME_DECKS: Record<ExtendedLanguage, LocalizedGameDeck> = {
  es: DECK_ES,
  fr: DECK_FR,
  de: DECK_DE,
  it: DECK_IT,
  pt: DECK_PT,
  ru: DECK_RU,
  ar: DECK_AR,
  ja: DECK_JA,
  ko: DECK_KO,
  zh: DECK_ZH,
};
