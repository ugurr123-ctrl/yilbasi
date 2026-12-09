import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {GAMES, CATEGORIES, gamesFor, buildPartyQueue, gameById, legacyOverlap, partyAward, secondsLeft, nextLocalMidnight, timeText} from './catalog.ts';
import {GAMES_CATALOG, buildGameDeck} from '../data/games.ts';
import {SUPPORTED_LANGUAGES} from '../i18n/languages.ts';
import {resolvePlayerNames} from './Session.tsx';

test('original 32 identities and 20 distinct new identities do not collide',()=>{
 assert.equal(GAMES_CATALOG.length,32);
 assert.equal(GAMES.length,20);
 const original=new Set(GAMES_CATALOG.map(game=>game.id));
 assert.equal(original.size,32);
 assert.equal(new Set(GAMES.map(g=>g[0])).size,20);
 assert.ok(GAMES.every(g=>!original.has(g[0])));
 assert.ok(Object.entries(legacyOverlap).every(([old,newId])=>original.has(old)&&gameById(newId)));
});
test('all original catalog games can generate non-empty decks in all 12 existing languages',()=>{
 assert.equal(SUPPORTED_LANGUAGES.length,12);
 for(const original of GAMES_CATALOG){
  for(const {code:lang} of SUPPORTED_LANGUAGES){
   const cards=buildGameDeck(original.id,original.defaultConfig,lang);
   assert.ok(cards.length,`${original.id} ${lang}`);
   assert.ok(original.title[lang]?.trim(),`${original.id} ${lang} title`);
  }
 }
});
test('all six new categories have playable selections and every game is listed',()=>{
 assert.equal(CATEGORIES.length,7);
 for(const [cat] of CATEGORIES.filter(([cat])=>cat!=='video'))assert.ok(gamesFor(cat).length);
 for(const game of GAMES)assert.ok(CATEGORIES.some(([cat])=>gamesFor(cat).includes(game)));
});
test('party queue is seeded, varied, bounded and filters games requiring three players',()=>{
 for(const n of [2,3,8]){
  for(const time of [5,20,90,120]){
   for(let seed=1;seed<51;seed++){
    const q=buildPartyQueue(n,time,seed);
    assert.deepEqual(q,buildPartyQueue(n,time,seed));
    assert.equal(q.length,Math.min(12,Math.max(3,Math.ceil(time/5))));
    assert.equal(q.length,new Set(q).size);
    assert.ok(q.every(id=>gameById(id)[4]<=n));
   }
  }
 }
});
test('party ranks share points on tie, sanitize values and preserve zero-score rounds',()=>{
 assert.deepEqual(partyAward([11,8,8,4,2,0],6),[3,2,2,1,0,0]);
 assert.deepEqual(partyAward([0,-1,NaN,Infinity],5),[0,0,0,0,0]);
 assert.deepEqual(partyAward([1,1],2),[3,3]);
});
test('player slots have readable initials, trim whitespace and reject duplicates',()=>{
 assert.deepEqual(resolvePlayerNames(['',' Ada  '],true,false),['Oyuncu 1','Ada']);
 assert.deepEqual(resolvePlayerNames(['',''],false,true),['Team A','Team B']);
 assert.equal(resolvePlayerNames(['Ada','  ADA '],true,false),null);
 assert.equal(resolvePlayerNames(['Player 2',''],false,false),null);
});
test('countdown crosses local midnight exactly, never goes negative and formats hours',()=>{
 const t=new Date(2026,11,31,23,59,59,500).getTime();
 const midnight=new Date(2027,0,1,0,0,0).getTime();
 assert.equal(nextLocalMidnight(t),midnight);
 assert.equal(secondsLeft(midnight,t),1);
 assert.equal(secondsLeft(midnight,midnight),0);
 assert.equal(secondsLeft(midnight,midnight+10000),0);
 assert.equal(timeText(3661),'01:01:01');
 assert.equal(timeText(90),'01:30');
});
