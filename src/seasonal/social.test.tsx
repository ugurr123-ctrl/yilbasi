import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SocialGames, socialClueScale, socialPoolSizes, socialScore, socialSeconds, socialShuffle, socialTally } from './social';

test('social game pools are substantial and deterministic shuffle keeps every item uniquely', () => {
  assert.deepEqual(Object.values(socialPoolSizes), [16,16,16,24,16,24,32]);
  const deck = Array.from({length: 20},(_,i)=>i);
  const run = socialShuffle(deck, 37);
  assert.equal(new Set(run).size, 20);
  assert.deepEqual(run, socialShuffle(deck, 37));
  assert.notDeepEqual(run, socialShuffle(deck, 38));
  assert.notDeepEqual(run, deck);
  assert.deepEqual([...run].sort((a,b)=>a-b), deck);
});

test('secret votes count only eligible options and never expose skips', () => {
  assert.deepEqual(socialTally([0, 1, 1, null, 3, -1, 1.2], 2), [1, 2]);
  assert.deepEqual(socialTally([null, null], 3), [0,0,0]);
});

test('scoring applies only to the designated player and does not go below zero', () => {
  const scores = [0,2,1];
  assert.deepEqual(socialScore(scores, 0, -1), [0,2,1]);
  assert.deepEqual(socialScore(scores, 1, -1), [0,1,1]);
  assert.deepEqual(socialScore(scores, 2, 1), [0,2,2]);
  assert.deepEqual(scores, [0,2,1]);
});

test('timer rounds up to display seconds and clamps after expiration', () => {
  assert.equal(socialSeconds(6000, 1000), 5);
  assert.equal(socialSeconds(6000, 5999), 1);
  assert.equal(socialSeconds(6000, 6000), 0);
  assert.equal(socialSeconds(6000, 11000), 0);
  assert.equal(socialSeconds(null, 900), 0);
});

test('all seven social panels render in EN and TR with expected interaction and hidden decks', () => {
  const expected: [keyof typeof socialPoolSizes,string,string][] = [
    ['would-you-rather','Show my choices','Seçeneklerimi göster'],
    ['most-likely-to','Show my choices','Seçeneklerimi göster'],
    ['never-have-i-ever','Show my choices','Seçeneklerimi göster'],
    ['truth-or-dare-party','Pass without explaining','Açıklama yapmadan pas geç'],
    ['five-second-challenge','Reveal and start 5 seconds','Kartı aç ve beş saniyeyi başlat'],
    ['christmas-taboo','Start 45 seconds','45 saniyeyi başlat'],
    ['heads-up','Helper: start 30 seconds','Yardımcı: 30 saniyeyi başlat'],
  ];
  const base = { players:['Deniz','Ekin'], seed:12, onFinish: () => { assert.fail('finished on initial render'); } };
  for (const [id,en,tr] of expected) {
    const htmlEn = renderToStaticMarkup(<SocialGames {...base} id={id} lang="en"/>);
    const htmlTr = renderToStaticMarkup(<SocialGames {...base} id={id} lang="tr"/>);
    assert.ok(htmlEn.includes(en), id+' EN');
    assert.ok(htmlTr.includes(tr), id+' TR');
    assert.doesNotMatch(htmlEn, /role="timer"|class="season-choice"/);
    assert.ok(htmlEn.includes('Deniz'));
  }
});


test('word stage sizes compact, long compound, and wide-script clues separately', () => {
  assert.equal(socialClueScale('Snowman'), 'big');
  assert.equal(socialClueScale('A sleeping bear in snow'), 'regular');
  assert.equal(socialClueScale('Überraschungsgeschenkverpackung'), 'long');
  assert.equal(socialClueScale('雪だるまと贈り物'), 'regular');
  assert.equal(socialClueScale('雪だるまが踊っている'), 'long');
  assert.equal(socialClueScale('초콜릿을만드는크리스마스다람쥐'), 'long');
  assert.equal(socialClueScale('سنجاب يعد الشوكولاتة الساخنة'), 'regular');
});

test('Heads Up decks have 32 unique one-word clues in each language, interleaved by theme', async () => {
  const { headsLanguageCodes, headsInstructions, makeHeadsDeck } = await import('./heads-words');
  const en = makeHeadsDeck('en', 91, socialShuffle);
  assert.equal(en.length, 32);
  assert.equal(new Set(en.map(row => row.id)).size, 32);
  for (let offset=0; offset<en.length; offset+=4) {
    assert.equal(new Set(en.slice(offset,offset+4).map(entry=>entry.group)).size,4);
  }
  assert.notDeepEqual(en, makeHeadsDeck('en', 92, socialShuffle));
  for (const lang of headsLanguageCodes) {
    const deck = makeHeadsDeck(lang, 91, socialShuffle);
    assert.deepEqual(deck.map(entry => entry.id), en.map(entry => entry.id));
    assert.ok(deck.every(entry=>/^\S+$/u.test(entry.word)), lang);
    assert.equal(new Set(deck.map(entry=>entry.word)).size, 32, lang);
    assert.ok(headsInstructions(lang).length>20, lang);
  }
  assert.equal(new Set(headsLanguageCodes.map(headsInstructions)).size, 12);
});
