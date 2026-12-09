// Optional interactive QA: npm i --prefix /tmp/christmas-dom-qa happy-dom@21.0.4
// CHRISTMAS_DOM_MODULE=/tmp/christmas-dom-qa/node_modules/happy-dom/lib/index.js node --import tsx --test src/seasonal/christmas.dom.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ChristmasGames, completedBingoLines, makeChristmasBingoBoards, seasonalShuffle,
} from './christmas.tsx';

const domPath=process.env.CHRISTMAS_DOM_MODULE;
const browser=domPath ? await import(pathToFileURL(domPath).href) : null;
const names=['Deniz','Ekin','Aylin','Ece'];
const seed=81;
const verify=(title,fn)=>test(title,{skip:!browser&&'Set CHRISTMAS_DOM_MODULE to the happy-dom ESM entry point'},fn);
function mount(t,id,players=names,lang='en',gameSeed=seed){
  const window=new browser.Window();
  const overrides={window,document:window.document,IS_REACT_ACT_ENVIRONMENT:true};
  const previous=Object.entries(overrides).map(([key,val])=>[key,Object.getOwnPropertyDescriptor(globalThis,key),val]);
  for(const [key,,value] of previous)Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});
  const el=document.createElement('div');document.body.append(el);
  const root=createRoot(el);
  const results=[];
  act(()=>{root.render(React.createElement(ChristmasGames,{id,players,lang,seed:gameSeed,onFinish:score=>results.push(score)}));});
  t.after(async()=>{
    act(()=>root.unmount());
    await window.close();
    for(const [key,descriptor] of previous)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
  });
  const buttons=()=>Array.from(el.querySelectorAll('button'));
  const press=selector=>{
    const button=typeof selector==='function' ? buttons().find(selector) : buttons().find(x=>x.textContent.trim()===selector);
    assert.ok(button,'Missing '+selector+'\n'+el.textContent);
    assert.equal(button.disabled,false,'Disabled: '+button.textContent);
    act(()=>button.click());
  };
  return {el,buttons,press,results};
}

verify('Secret Santa: private roles, no self votes, caught imposter loses a failed last guess', t=>{
  const g=mount(t,'santa-imposter');
  const spy=seasonalShuffle(names.map((_,i)=>i),seed^8563)[0];
  let word;
  for(let i=0;i<names.length;i++){
    assert.match(g.el.textContent,new RegExp(names[i]));
    if(word)assert.ok(!g.el.textContent.includes(word),'pass screen leaked clue');
    g.press('Ready');
    const heading=g.el.querySelector('h2').textContent;
    if(i===spy)assert.equal(heading,'You are the imposter');
    else { if(word)assert.equal(heading,word);word=heading; }
    g.press('Hide and pass');
  }
  g.press('Start secret vote');
  for(let i=0;i<names.length;i++){
    g.press('Ready');
    assert.equal(g.buttons().some(x=>x.textContent===names[i]),false);
    g.press(names[i===spy?(spy+1)%names.length:spy]);
  }
  assert.match(g.el.textContent,/caught the imposter/);
  g.press('Show possible words');
  assert.equal(g.buttons().length,4);
  g.press(b=>b.className.includes('season-choice')&&b.textContent!==word);
  assert.match(g.el.textContent,/The group wins/);
  g.press('See final scores');
  assert.deepEqual(g.results,[names.map((_,i)=>Number(i!==spy))]);
});

verify('Secret Santa tie gives the imposter a point without exposing an extra guess screen', t=>{
  const roster=names.slice(0,3);
  const g=mount(t,'santa-imposter',roster);
  const spy=seasonalShuffle([0,1,2],seed^8563)[0];
  for(let i=0;i<3;i++){g.press('Ready');g.press('Hide and pass');}
  g.press('Start secret vote');
  for(let i=0;i<3;i++){g.press('Ready');g.press(roster[(i+1)%3]);}
  assert.match(g.el.textContent,/vote was tied/);
  g.press('See final scores');
  assert.deepEqual(g.results,[roster.map((_,i)=>Number(i===spy))]);
});

verify('Christmas Charades: hidden clue, wall-clock expiry denies point, early adjudication awards actor', async t=>{
  const roster=names.slice(0,2);
  const g=mount(t,'christmas-charades',roster);
  const real=Date.now;
  let fake=real();
  Date.now=()=>fake;
  try{
    for(let round=0;round<4;round++){
      g.press('Ready');
      const prompt=g.el.querySelector('h2').textContent;
      g.press('Hide clue and start · 35s');
      assert.equal(g.el.querySelector('h2').textContent,'35');
      assert.equal(g.el.textContent.includes(prompt),false);
      if(round===0){
        fake+=35001;
        await act(async()=>{await new Promise(r=>setTimeout(r,190));});
        assert.match(g.el.textContent,/Time is up/);
        g.press('Next turn');
      } else {
        g.press('Stop and judge');
        assert.equal(g.el.querySelector('h2').textContent,prompt);
        g.press(round===1?'Guessed in time +1':'Not guessed');
      }
    }
    g.press('See final scores');
    assert.deepEqual(g.results,[[0,1]]);
  }finally{Date.now=real;}
});

verify('Christmas Trivia: equal player rotation, no question repeats, only correct guesses score', t=>{
  const roster=names.slice(0,2);
  const g=mount(t,'christmas-trivia',roster);
  const seen=new Set();
  for(let round=0;round<6;round++){
    assert.match(g.el.textContent,new RegExp(roster[round%2]));
    g.press('Ready');
    seen.add(g.el.querySelector('h2').textContent);
    const expectedAnswerIndex=seasonalShuffle([1,2,3,4],seed^((round+1)*41051)).indexOf(1);
    const options=g.buttons().filter(b=>b.className.includes('season-choice'));
    assert.equal(options.length,4);
    const pick=round%2===0?expectedAnswerIndex:(expectedAnswerIndex+1)%4;
    g.press(b=>b===options[pick]);
    assert.equal(options.every(b=>b.disabled),true);
    assert.match(g.el.textContent,round%2===0?/Correct! \+1/:/Correct answer:/);
    g.press('Continue');
  }
  assert.equal(seen.size,6);
  g.press('See final scores');
  assert.deepEqual(g.results,[[3,0]]);
});

verify('Christmas Bingo: shared draws, per-player private cards, uncalled cells disabled, correct first winner(s)',t=>{
  const roster=names.slice(0,3);
  const g=mount(t,'christmas-bingo',roster);
  const boards=makeChristmasBingoBoards(roster.length,seed);
  const order=seasonalShuffle(Array.from({length:32},(_,i)=>i),seed^7038);
  const expectedIndex=order.findIndex((_,index)=>{
    const called=new Set(order.slice(0,index+1));
    return boards.some(board=>completedBingoLines(board.flatMap((item,i)=>called.has(item)?[i]:[]))>0);
  });
  assert.ok(expectedIndex>0);
  for(let index=0;index<=expectedIndex;index++){
    g.press('Start marking');
    for(const name of roster){
      assert.match(g.el.textContent,new RegExp(name));
      g.press('Ready');
      const cells=g.buttons().filter(b=>b.className.includes('season-choice'));
      assert.equal(cells.length,9);
      if(index===0) assert.ok(cells.filter(b=>b.disabled).length>=8);
      for(const cell of cells)if(!cell.disabled)g.press(b=>b===cell);
      g.press('Hide my board');
    }
    if(index!==expectedIndex)g.press('Draw next word');
  }
  assert.match(g.el.textContent,/Bingo!/);
  g.press('See final scores');
  const called=new Set(order.slice(0,expectedIndex+1));
  assert.deepEqual(g.results,[boards.map(board=>Number(completedBingoLines(board.flatMap((item,i)=>called.has(item)?[i]:[]))>0))]);
});

verify('Gift Thief: open, steal twice, locked gift becomes unavailable, gift scores reflect final holder', t=>{
  const g=mount(t,'gift-thief');
  const reported=[];
  for(let i=0;i<names.length;i++){
    g.press('Ready');
    if(i===1||i===2)g.press(b=>b.className.includes('season-choice')&&b.textContent.startsWith(names[i-1]+' · '));
    else {
      if(i===3)assert.equal(g.buttons().find(b=>b.textContent.startsWith(names[2]+' · ')).disabled,true);
      g.press('Open the next box');
    }
    const heading=g.el.querySelector('h2').textContent;
    if(i===0||i===1||i===2) reported.push(heading);
    g.press('Continue');
  }
  assert.equal(new Set(reported).size,1,'same gift should move to the thief each time');
  const points=Array.from(g.el.querySelectorAll('li')).map(li=>Number(li.textContent.trim().split(' · ').at(-1)));
  assert.equal(points.length,4);
  assert.equal(points[2],Number(reported[0].split(' · ').at(-1)));
  g.press('See final scores');
  assert.deepEqual(g.results,[points]);
});

verify('Naughty or Nice: private prediction, split votes award zero, successful predictors rotate',t=>{
  const g=mount(t,'naughty-nice',names.slice(0,3));
  for(let round=0;round<6;round++){
    g.press('Ready');
    g.press('Nice');
    assert.doesNotMatch(g.el.textContent,/Nice/);
    g.press('Ready');
    g.press('Nice');
    g.press('Ready');
    g.press(round%3===1?'Naughty':'Nice');
    assert.match(g.el.textContent,round%3===1?/Split vote/:/\+1/);
    g.press('Continue');
  }
  g.press('See final scores');
  assert.deepEqual(g.results,[[2,0,2]]);
});
