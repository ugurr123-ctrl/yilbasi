// Engine/content regression tests: run from app root with node --import tsx --test src/seasonal/year.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PREDICTIONS, RESOLUTIONS, YEAR_STORIES, DRAW_WORDS, agreementScore, nextHeat, reindeerCode, seasonalShuffle } from './year.tsx';

test('prediction awards one point per match without scoring a prediction as a historical fact', () => {
  assert.deepEqual(agreementScore([0, 1, 0, 0, 1]), [2, 1, 2, 2, 1]);
  assert.deepEqual(agreementScore([0, 0]), [1, 1]);
  assert.deepEqual(agreementScore([0, 1]), [0, 0]);
});

test('shade removes two points of heat down to zero; collecting adds the shown heat', () => {
  assert.equal(nextHeat(0, 'shade', 3), 0);
  assert.equal(nextHeat(1, 'shade', 1), 0);
  assert.equal(nextHeat(6, 'shade', 4), 4);
  assert.equal(nextHeat(5, 'gather', 2), 7);
});

test('seeded 12-tile board is reproducible, complete, and not sorted', () => {
  const tiles = Array.from({ length: 12 }, (_, i) => i + 1);
  const deck = seasonalShuffle(tiles, 2027);
  assert.deepEqual(deck, seasonalShuffle(tiles, 2027));
  assert.notDeepEqual(deck, tiles);
  assert.deepEqual([...deck].sort((a, b) => a - b), tiles);
  assert.notDeepEqual(deck, seasonalShuffle(tiles, 2026));
});

test('reindeer codes grow from 3 to 5 and only use valid motions', () => {
  for (let leg = 0; leg < 3; leg++) {
    const sequence = reindeerCode(720, leg);
    assert.equal(sequence.length, 3 + leg);
    assert.ok(sequence.every((n) => Number.isInteger(n) && n >= 0 && n < 4));
    assert.deepEqual(sequence, reindeerCode(720, leg));
  }
  assert.notDeepEqual(reindeerCode(720, 2), reindeerCode(721, 2));
});

test('all 88 authored prompts have nonempty English and Turkish, without per-deck duplicates', () => {
  const nested = (set, isNested) => set.flatMap(row => isNested ? row : [row]);
  for (const [pool, isNested, count] of [[PREDICTIONS, true, 16], [RESOLUTIONS, false, 16], [YEAR_STORIES, true, 16], [DRAW_WORDS, false, 40]]) {
    assert.equal(pool.length, count);
    assert.equal(new Set(pool.map((row) => JSON.stringify(isNested ? row[0] : row))).size, count);
    assert.ok(nested(pool, isNested).every(row => row.length === 2 && row.every(s => typeof s === 'string' && s.trim().length)));
  }
});
