// CHRISTMAS_SOCIAL_JSDOM=/path/to/jsdom/lib/api.js node --import tsx --test src/seasonal/social.dom.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { SocialGames } from './social';
import { headsInstructions } from './heads-words';

const domPath = process.env.CHRISTMAS_SOCIAL_JSDOM;
const localeFixtures = {
  en: ['Helper: start 30 seconds', 'Guessed', 'Skip card', 'Pass to next player', 'See scores'],
  tr: ['Yardımcı: 30 saniyeyi başlat', 'Bilindi', 'Kartı atla', 'Telefonu sıradaki oyuncuya ver', 'Skorları göster'],
};

test('Heads Up reveals one word in a landscape portal and invisible controls preserve skips, scores and time', {
  skip: !domPath && 'Set CHRISTMAS_SOCIAL_JSDOM to an installed jsdom API file',
}, async () => {
  const { JSDOM } = await import(pathToFileURL(domPath).href);
  const win = new JSDOM('<div id="root"></div>', { url: 'http://localhost' }).window;
  const env = { window: win, document: win.document, IS_REACT_ACT_ENVIRONMENT: true };
  const old = Object.entries(env).map(([key, value]) => [key, Object.getOwnPropertyDescriptor(globalThis, key), value]);
  const originalNow = Date.now;
  let now = 1e14;
  Date.now = () => now;
  for (const [key,,value] of old) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  const rootEl = win.document.querySelector('#root');
  const button = label => {
    const control = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === label || x.getAttribute('aria-label') === label);
    assert.ok(control, 'Missing button ' + label);
    act(() => control.click());
  };
  const expire = seconds => {
    now += seconds * 1000;
    act(() => document.dispatchEvent(new window.Event('visibilitychange')));
  };
  const overlay = () => document.querySelector('.season-heads-overlay');
  const word = () => document.querySelector('.season-heads-word')?.textContent;
  try {
    for (const [lang, [start, guessed, skip, next, scores]] of Object.entries(localeFixtures)) {
      const root = createRoot(rootEl);
      const finishes = [];
      try {
        act(() => root.render(React.createElement(SocialGames, {
          id: 'heads-up', players: ['Ada', 'Deniz'], seed: 91, lang, onFinish: result => finishes.push(result),
        })));
        assert.equal(overlay(), null);
        assert.ok(rootEl.textContent.includes(headsInstructions(lang)));
        button(start);
        assert.equal(document.activeElement, overlay());
        assert.equal(overlay().textContent, word());
        assert.match(word(), /^\S+$/u);
        assert.equal(overlay().querySelectorAll('button').length, 2);
        assert.equal(overlay().querySelector('.season-heads-skip').getAttribute('aria-label'), skip);
        assert.equal(overlay().querySelector('.season-heads-correct').getAttribute('aria-label'), guessed);
        assert.equal(overlay().querySelector('[role=timer]'), null);
        const first = word();
        button(guessed);
        assert.notEqual(word(), first);
        const second = word();
        button(skip);
        assert.notEqual(word(), second);
        assert.notEqual(word(), first);
        expire(29);
        assert.ok(overlay());
        expire(1);
        assert.equal(overlay(), null);
        assert.equal(document.body.style.overflow, '');
        button(next);
        button(start);
        assert.ok(![first,second].includes(word()), 'Cards do not reset between turns');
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
