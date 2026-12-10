// Optional real-event checks: set CHRISTMAS_SOCIAL_JSDOM to the installed jsdom entry point.
// CHRISTMAS_SOCIAL_JSDOM=/path/to/node_modules/jsdom/lib/api.js node --import tsx --test src/seasonal/social.dom.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { SocialGames } from './social';

const domPath = process.env.CHRISTMAS_SOCIAL_JSDOM;
const localeFixtures = {
  en: ['Helper: start 30 seconds', 'Guessed', 'Skip card', 'Pass to next player', 'See scores'],
  tr: ['Yardımcı: 30 saniyeyi başlat', 'Bilindi', 'Kartı atla', 'Telefonu sıradaki oyuncuya ver', 'Skorları göster'],
};

test('Heads Up keeps clues secret until Start, advances only through controls, and scores after time', {
  skip: !domPath && 'Set CHRISTMAS_SOCIAL_JSDOM to an installed jsdom API file',
}, async () => {
  const { JSDOM } = await import(pathToFileURL(domPath).href);
  const win = new JSDOM('<div id="root"></div>', { url: 'http://localhost' }).window;
  const env = { window: win, document: win.document, IS_REACT_ACT_ENVIRONMENT: true };
  const old = Object.entries(env).map(([key, value]) => [key, Object.getOwnPropertyDescriptor(globalThis, key), value]);
  const originalNow = Date.now;
  let now = 1e14;
  let scrolls = 0;
  Date.now = () => now;
  win.matchMedia = query => ({ matches: query.includes('landscape') });
  win.HTMLElement.prototype.scrollIntoView = () => scrolls++;
  for (const [key,,value] of old) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  const rootEl = win.document.querySelector('#root');
  const button = label => {
    const control = [...rootEl.querySelectorAll('button')].find(x => x.textContent.trim() === label);
    assert.ok(control, 'Missing button ' + label);
    act(() => control.click());
  };
  const expire = seconds => {
    now += seconds * 1000;
    act(() => document.dispatchEvent(new window.Event('visibilitychange')));
  };
  try {
    for (const [lang, [start, guessed, skip, next, scores]] of Object.entries(localeFixtures)) {
      const root = createRoot(rootEl);
      const finishes = [];
      const turn = () => rootEl.querySelector('.season-word-clue');
      const timer = () => rootEl.querySelector('[role=timer]');
      const before = scrolls;
      try {
        act(() => root.render(React.createElement(SocialGames, {
          id: 'heads-up', players: ['Ada', 'Deniz'], seed: 91, lang, onFinish: result => finishes.push(result),
        })));
        assert.equal(turn(), null);
        button(start);
        assert.equal(scrolls, before + 1);
        assert.match(timer().textContent, /30/u);
        assert.equal(timer().dataset.urgent, 'false');
        assert.ok(turn().textContent.length);
        assert.match(turn().dataset.scale, /^(regular|big|long)$/u);
        const first = turn().textContent;
        button(guessed);
        assert.notEqual(turn().textContent, first);
        button(skip);
        assert.equal(scrolls, before + 1);
        expire(25);
        assert.equal(timer().dataset.urgent, 'true');
        expire(5);
        assert.equal(turn(), null);
        assert.equal(timer(), null);
        button(next);
        assert.equal(turn(), null);
        button(start);
        expire(30);
        button(scores);
        assert.deepEqual(finishes, [[1, 0]]);
      } finally {
        act(() => root.unmount());
      }
    }
  } finally {
    Date.now = originalNow;
    win.close();
    for (const [key, descriptor] of old) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
