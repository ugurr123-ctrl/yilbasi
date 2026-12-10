import type { GameId } from '../types';
import type { SeasonalId } from '../seasonal/catalog';

export const FREE_VIDEO_IDS = ['logo-guess','flag-guess','try-not-to-laugh'] as const satisfies readonly GameId[];
export const FREE_SEASONAL_IDS = ['santa-imposter','christmas-trivia','christmas-bingo'] as const satisfies readonly SeasonalId[];
const freeVideo = new Set<string>(FREE_VIDEO_IDS);
const freeSeasonal = new Set<string>(FREE_SEASONAL_IDS);
export const isFreeVideoGame = (id:string) => freeVideo.has(id);
export const isFreeSeasonalGame = (id:string) => freeSeasonal.has(id);

export function canPlayGame(collection:'video'|'seasonal', id:string, native:boolean, verifiedEntitlement:boolean):boolean {
  return !native || verifiedEntitlement || (collection==='video' ? isFreeVideoGame(id) : isFreeSeasonalGame(id));
}
