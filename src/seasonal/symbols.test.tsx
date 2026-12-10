import test from 'node:test';
import assert from 'node:assert/strict';
import { LOGO_PUZZLES, getLogoAnswer, getLogoHint } from '../data/gameLogos';
import { buildGameDeck, GAMES_CATALOG } from '../data/games';
import { GAME_CATALOG_TEXT } from '../data/gameCatalogLocales';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';

test('symbol game has 30 unique original cards, with 20 easy and 12 fully translated decks', () => {
  assert.equal(LOGO_PUZZLES.length,30);
  assert.equal(LOGO_PUZZLES.filter(q=>q.difficulty==='easy').length,20);
  assert.equal(GAMES_CATALOG.length,32);
  for(const { code } of SUPPORTED_LANGUAGES){
    const answers=LOGO_PUZZLES.map(q=>getLogoAnswer(q,code).trim().normalize('NFC'));
    assert.equal(new Set(answers).size,LOGO_PUZZLES.length,code);
    assert.ok(answers.every(Boolean),code);
    assert.ok(LOGO_PUZZLES.every(q=>getLogoHint(q,code)),code);
    assert.doesNotMatch(answers.join(' '),/\b(?:Nike|Adidas|Olympics|McDonald|YouTube|Mastercard|Rolex)\b/iu);
    assert.doesNotMatch(JSON.stringify(GAME_CATALOG_TEXT['logo-guess'][code]),/\bbrand\b|marka|бренд/u);
    for(const difficulty of ['easy','medium','hard'] as const){
      for(const mode of ['solo','multi'] as const){
        const deck=buildGameDeck('logo-guess',{mode,difficulty,questionCount:20,secondsPerQuestion:5},code);
        assert.equal(deck.length,20);
        assert.equal(new Set(deck.map(c=>c.id)).size,20);
        assert.ok(deck.every(c=>c.logoItem&&c.answer&&c.kicker&&c.subline&&c.headline===''));
        assert.ok(deck.every(c=>difficulty==='hard'||c.logoItem?.difficulty!=='hard'));
        assert.ok(deck.every(c=>difficulty!=='easy'||c.logoItem?.difficulty==='easy'));
      }
    }
  }
});
