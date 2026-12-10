// Optional full React DOM playthrough: use the same happy-dom installation as christmas.dom.test.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import React, { act } from 'react';
import { YearGames } from './year.tsx';

const domPath = process.env.CHRISTMAS_DOM_MODULE;
const dom = domPath ? await import(pathToFileURL(domPath).href) : null;
const people = ['Ayla', 'Bora', 'Cem'];
const verify = (name, fn) => test(name, { skip: !dom && 'Set CHRISTMAS_DOM_MODULE to the happy-dom ESM entry point' }, fn);

function bindWindow(window) {
  const overrides = Object.entries({ window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true })
    .map(([key,value])=>[key,value,Object.getOwnPropertyDescriptor(globalThis,key)]);
  for (const [key, value] of overrides)
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  return () => { for (const [key,,descriptor] of overrides) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete globalThis[key];
  } };
}

let createRoot;
if (dom) {
  // React detects input-event support the first time react-dom/client is evaluated.
  const browserProbe = new dom.Window();
  const release = bindWindow(browserProbe);
  ({ createRoot } = await import('react-dom/client'));
  release();
  await browserProbe.close();
}

function open(t, id, lang = 'en', teamMode = false) {
  const window = new dom.Window({ url: 'https://christmas.test/' });
  const release = bindWindow(window);
  const div = window.document.createElement('div');
  window.document.body.append(div);
  const root = createRoot(div);
  const results = [];
  const players = teamMode ? people.slice(0,2) : people;
  act(() => root.render(React.createElement(YearGames, { id, lang, seed: 13, players, teamMode, onFinish: s => results.push(s) })));
  t.after(async () => { try { act(() => root.unmount()); await window.close(); } finally { release(); } });
  const button = (select) => Array.from(div.querySelectorAll('button')).find(x => select instanceof RegExp ? select.test(x.textContent.trim()) : select === x.textContent.trim());
  const press = (select) => {
    const item = typeof select === 'string' || select instanceof RegExp ? button(select) : select;
    assert.ok(item, 'Missing control: ' + select + ' / ' + div.textContent);
    assert.ok(!item.disabled, 'Disabled control: ' + item.textContent);
    act(() => item.click());
  };
  assert.ok(div.querySelector(`[data-year-game="${id}"]`));
  const close = (expected) => {
    press('Finish game');
    // Award results only once, even when the outer parent does not unmount.
    press('Finish game');
    assert.deepEqual(results, [expected]);
  };
  return { div, window, button, press, close, players };
}

verify('Midnight Rush keeps its 12 playable keys, time, and per-turn scores', t => {
  const g = open(t, 'midnight-rush');
  for (let turn = 0; turn < 3; turn++) {
    g.press('I’m ready');
    assert.equal(g.div.querySelectorAll('.year-rush-grid button').length, 12);
    assert.ok(g.div.querySelector('[role=timer]'));
    for (let i = 1; i <= 12; i++) g.press(String(i));
    g.press('Continue');
  }
  g.close([12,12,12]);
});

verify('Predict 2027 keeps picks private and sums vote bars and agreement points', t => {
  const g = open(t, 'predict-2027');
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < 3; i++) {
      assert.equal(g.div.querySelector('.year-tally'), null);
      g.press('I’m ready');
      g.press(g.div.querySelector('.year-forecast-options button'));
    }
    const tallies = Array.from(g.div.querySelectorAll('.year-tally strong'), el => Number(el.textContent));
    assert.deepEqual(tallies, [3,0]);
    assert.equal(g.div.querySelector('.year-tally-track i').style.inlineSize, '100%');
    g.press('Continue');
  }
  g.close([6,6,6]);
});

verify('Resolution Guess hides sealed notes during each handoff and scores correct authors', t => {
  const g = open(t, 'resolution-guess');
  for (const name of g.players) {
    g.press('I’m ready');
    const field = g.div.querySelector('input');
    assert.equal(field.dir, 'auto');
    act(() => {
      Object.getOwnPropertyDescriptor(g.window.HTMLInputElement.prototype, 'value').set.call(field, `${name} painting`);
      field.dispatchEvent(new g.window.Event('input', { bubbles:true }));
    });
    g.press('Seal answer');
    assert.ok(!g.div.textContent.includes(`${name} painting`));
  }
  for (const _ of g.players) {
    g.press('I’m ready');
    const author = g.div.querySelector('blockquote').textContent.split(' ')[0];
    g.press(author);
    assert.match(g.div.querySelector('[role=status]').textContent,/\+1/);
    g.press('Next');
  }
  g.close([1,1,1]);
});

verify('Year in Review keeps the follow-up hidden until story judgement', t => {
  const g = open(t, 'year-in-review');
  for (let i=0;i<3;i++) {
    g.press('I’m ready');
    assert.ok(g.div.querySelector('[role=timer]'));
    const story = g.div.querySelector('h2').textContent;
    g.press('Story told');
    assert.notEqual(g.div.querySelector('h2').textContent,story);
    g.press(i===1?'Missed or not told':'Remembered · +1');
  }
  g.close([1,1,0]);
});

verify('Don’t Melt displays heat from play and keeps safe, bust, and scoring paths', t => {
  const g = open(t, 'dont-melt');
  for (let i=0;i<3;i++) {
    g.press('I’m ready');
    assert.equal(g.div.querySelectorAll('.year-heat-segments i').length,7);
    if (i===1) {
      while(g.button(/^Gather snow/)) g.press(/^Gather snow/);
      assert.equal(g.div.querySelector('progress').value,7);
      assert.match(g.div.querySelector('[role=status]').textContent,/Melted!/);
    } else {
      if (i===2) {
        g.press(/^Gather snow/);
        const filled = g.div.querySelectorAll('.year-heat-segments [data-filled="true"]').length;
        assert.equal(g.div.querySelector('progress').value,filled);
      }
      for (let step=i===2?1:0;step<10;step++) g.press(/^Cool in shade/);
    }
    g.press('Continue');
  }
  g.close([0,0,1]);
});

verify('Pictionary hides the target, allows pointer strokes and undo, and scores both players', t => {
  const g = open(t, 'christmas-pictionary');
  for (const winner of ['Bora', 'Cem', 'Ayla']) {
    g.press('I’m ready');
    const prompt = g.div.querySelector('.year-drawing-target').textContent;
    g.press('Hide word and draw');
    assert.ok(!g.div.textContent.includes(prompt));
    const board = g.div.querySelector('.year-board-canvas[role=img]');
    assert.ok(board);
    board.getBoundingClientRect = () => ({ left:0, top:0, width:360, height:230 });
    board.setPointerCapture = () => {};
    const draw = () => act(() => {
      for (const [name, x, y] of [['pointerdown',12,12],['pointermove',52,35],['pointerup',52,35]])
        board.dispatchEvent(new g.window.PointerEvent(name,{ bubbles:true, pointerId:1, button:0, clientX:x,clientY:y }));
    });
    draw();
    assert.equal(board.querySelectorAll('polyline').length,1);
    g.press('Undo stroke');
    assert.equal(board.querySelectorAll('polyline').length,0);
    draw();
    g.press('Someone guessed it');
    g.press(new RegExp('^'+winner+'\\s*·\\s*\\+1$'));
  }
  g.close([2,2,2]);
});

verify('Reindeer Challenge reveals, hides and accepts the nine real command sequences', async t => {
  const g = open(t, 'reindeer-challenge');
  const timeout = g.window.setTimeout;
  g.window.setTimeout = (fn, ms) => timeout.call(g.window, fn, ms >= 2900 && ms <= 3000 ? 5 : ms);
  for (let i=0;i<3;i++) {
    g.press('I’m ready');
    for (let step=0;step<3;step++) {
      const code = Array.from(g.div.querySelectorAll('.year-sleigh-strip li'), el=>el.textContent);
      assert.equal(code.length, 3+step);
      await act(async()=>{await new Promise(r=>setTimeout(r,19));});
      assert.equal(g.div.querySelector('.year-sleigh-strip'), null);
      assert.equal(g.div.querySelectorAll('.year-sleigh-buttons button').length,4);
      for (const word of code) g.press(word);
      assert.match(g.div.querySelector('[role=status]').textContent,/Perfect flight/);
      g.press('Continue');
    }
  }
  g.close([3,3,3]);
});
