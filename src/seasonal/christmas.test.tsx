import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  CHRISTMAS_GAME_IDS, ChristmasGames, BINGO_LINES, christmasPoolSizes, completedBingoLines,
  imposterTally, makeChristmasBingoBoards, niceMajority, seasonalShuffle, takeOrStealGift,
} from './christmas';

test('seasonal decks are deterministic, sufficiently large and reshuffled', () => {
  assert.deepEqual(christmasPoolSizes, {wordBank:32,charades:30,trivia:24,gifts:32,dilemmas:24});
  const words=Array.from({length:32},(_,i)=>i);
  const first=seasonalShuffle(words,42);
  assert.deepEqual(first,seasonalShuffle(words,42));
  assert.notDeepEqual(first,seasonalShuffle(words,43));
  assert.equal(new Set(first).size,32);
  assert.deepEqual(seasonalShuffle([],0),[]);
});

test('imposter tally requires an untied plurality', () => {
  assert.equal(imposterTally([1,1,2],3),1);
  assert.equal(imposterTally([1,2,0],3),null);
  assert.equal(imposterTally([1,1,2,2],3),null);
  assert.equal(imposterTally([],3),null);
});

test('bingo cards have nine unique symbols and detect every row, column and diagonal', () => {
  const cards=makeChristmasBingoBoards(12,81);
  assert.equal(cards.length,12);
  assert.equal(new Set(cards.map(b=>b.join(','))).size,12);
  for(const board of cards) assert.equal(new Set(board).size,9);
  for(const line of BINGO_LINES) assert.equal(completedBingoLines(line),1);
  assert.equal(completedBingoLines([0,1,5,7]),0);
  assert.equal(completedBingoLines([0,1,2,3,4,5,6,7,8]),8);
  assert.equal(completedBingoLines([0,0,0]),0);
});

test('gift theft moves gifts, replaces the robbed gift, and locks repeated steals', () => {
  const deck=[10,7,3,2,8];
  const starting={held:[null,null,null,null],cursor:0};
  const opened=takeOrStealGift(starting,deck,0,null);
  assert.deepEqual(opened,{held:[{gift:10,steals:0},null,null,null],cursor:1});
  const first=takeOrStealGift(opened,deck,1,0);
  assert.deepEqual(first,{held:[{gift:7,steals:0},{gift:10,steals:1},null,null],cursor:2});
  const second=takeOrStealGift(first,deck,2,1);
  assert.deepEqual(second,{held:[{gift:7,steals:0},{gift:3,steals:0},{gift:10,steals:2},null],cursor:3});
  assert.equal(second,takeOrStealGift(second,deck,3,2));
  assert.equal(second,takeOrStealGift(second,deck,3,3));
  assert.equal(second,takeOrStealGift(second,deck,2,null));
  assert.equal(new Set(takeOrStealGift(second,deck,3,null).held.map(g=>g?.gift)).size,4);
});

test('naughty or nice returns a true majority, not a tie', () => {
  assert.equal(niceMajority([true,false,true]),true);
  assert.equal(niceMajority([false,false,true]),false);
  assert.equal(niceMajority([false,true]),null);
  assert.equal(niceMajority([]),null);
});

test('all six Christmas games render working launch screens in both languages', () => {
  assert.equal(CHRISTMAS_GAME_IDS.length,6);
  const props={seed:23,players:['Deniz','Ekin','Aylin'],onFinish:()=>assert.fail('finished before playing')};
  for(const id of CHRISTMAS_GAME_IDS) {
    const en=renderToStaticMarkup(<ChristmasGames id={id} {...props} lang="en"/>);
    const tr=renderToStaticMarkup(<ChristmasGames id={id} {...props} lang="tr"/>);
    assert.match(en,/<button/);
    assert.match(tr,/<button/);
    if(id==='christmas-bingo'){
      assert.match(en,/Start marking/);assert.match(tr,/İşaretlemeye başla/);
    } else {
      assert.match(en,/Pass the phone/);assert.match(tr,/Telefonu ver/);
      assert.match(en,/Deniz/);
      assert.doesNotMatch(en,/secret word|role="timer"/i);
    }
  }
});
