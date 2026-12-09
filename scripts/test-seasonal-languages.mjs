import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const overrides = ['es', 'fr', 'de', 'it', 'pt', 'ru', 'ar', 'ja', 'ko', 'zh'];
const languages = ['en', 'tr', ...overrides];
const catalogs = new Map();
const loadCatalog = (lang) => {
  const url = new URL('../src/seasonal/locales/' + lang + '.json', import.meta.url);
  try {
    return JSON.parse(readFileSync(url, 'utf8'));
  } catch (error) {
    throw new Error(lang + ': could not load a seasonal translation array at ' + fileURLToPath(url), { cause: error });
  }
};
const normalize = (value) => value.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}]/gu, '');
const slots = (value) => [...value.matchAll(/\{(\d+)\}/g)].map((match) => Number(match[1])).sort((a, b) => a - b);
const substantive = (value) => (value.match(/\p{L}+/gu) ?? []).length >= 5;
const isUntranslated = (source, actual) => substantive(source) && normalize(source) === normalize(actual);
const nativeScripts = {
  ru: /\p{Script=Cyrillic}/u,
  ar: /\p{Script=Arabic}/u,
  ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u,
  ko: /\p{Script=Hangul}/u,
  zh: /\p{Script=Han}/u,
};
const en = loadCatalog('en');

test('seasonal en catalog is a unique indexed reference with valid placeholders', () => {
  assert.ok(Array.isArray(en) && en.length > 0, 'en must have at least one indexed message');
  for (const [index, value] of en.entries()) {
    assert.ok(typeof value === 'string' && value.trim(), 'en[' + index + '] is blank or not a string');
    assert.doesNotMatch(value.replace(/\{\d+\}/g, ''), /[{}]/, 'Malformed en placeholder at ' + index);
  }
  assert.equal(new Set(en).size, en.length, 'Duplicate English keys would make indexed lookup ambiguous');
});

for (const lang of overrides) {
  test(lang + ' seasonal catalog has all ' + en.length + ' strings with matching placeholders', () => {
    const translated = loadCatalog(lang);
    assert.ok(Array.isArray(translated), lang + ' catalog must be an array');
    assert.equal(translated.length, en.length, lang + ' count does not match en');
    const unchanged = [];
    const wrongScript = [];
    let prose = 0;
    for (const [index, source] of en.entries()) {
      const actual = translated[index];
      const context = lang + '[' + index + '] (' + JSON.stringify(source) + ')';
      assert.ok(typeof actual === 'string' && actual.trim() && !/^[\p{P}\p{Z}\p{Cf}]+$/u.test(actual), context + ': blank or not a string');
      assert.deepEqual(slots(actual), slots(source), context + ': numbered placeholders differ');
      assert.doesNotMatch(actual.replace(/\{\d+\}/g, ''), /[{}]/, context + ': malformed placeholder');
      assert.doesNotMatch(actual, /(?:\[object Object\]|^undefined$|^TODO$|^TBD$)/i, context + ': sentinel text');
      if (substantive(source)) {
        prose++;
        if (isUntranslated(source, actual)) unchanged.push(index);
        if (nativeScripts[lang] && !nativeScripts[lang].test(actual)) wrongScript.push(index);
      }
    }
    // Titles, names and short cognates may legitimately be identical. Detect copied prose rather than claiming linguistic review.
    assert.ok(unchanged.length <= Math.max(2, Math.floor(prose * 0.01)), lang + ': too much English prose copied verbatim; indexes ' + unchanged.join(', '));
    assert.ok(wrongScript.length <= Math.max(2, Math.floor(prose * 0.01)), lang + ': missing expected writing system in prose; indexes ' + wrongScript.join(', '));
    catalogs.set(lang, translated);
  });
}

if (!process.argv.includes('--catalog-only')) {
  test('integrated runtime and SSR coverage', async (t) => {
    assert.equal(catalogs.size, overrides.length, 'All translated catalogs must pass before testing the app');
    // Existing project dev tooling only; plain Node can run the catalog checks above without React or tsx.
    const { register } = await import('tsx/esm/api');
    register({ tsconfig: fileURLToPath(new URL('../tsconfig.json', import.meta.url)) });
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { GAMES } = await import('../src/seasonal/catalog.ts');
    const { SeasonalSession } = await import('../src/seasonal/Session.tsx');
    const { ChristmasGames } = await import('../src/seasonal/christmas.tsx');
    const { YearGames } = await import('../src/seasonal/year.tsx');
    const { SocialGames } = await import('../src/seasonal/social.tsx');
    const { seasonText } = await import('../src/seasonal/l10n.ts');

    const encode = (text) => text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' })[char]);
    const values = Array.from({ length: 20 }, (_, i) => 'CHECKARG' + i);
    const withSamples = (text) => text.replace(/\{(\d+)\}/g, (token, i) => values[Number(i)] ?? token);

    await t.test('runtime resolves all array entries and formats placeholders for ten override languages', () => {
      for (const lang of overrides) {
        const catalog = catalogs.get(lang);
        assert.ok(catalog, lang + ': catalog did not pass validation');
        for (const [index, source] of en.entries()) {
          assert.equal(seasonText(lang, source, 'TÜRKÇE DENEME', ...values), withSamples(catalog[index]), lang + '[' + index + '] runtime lookup for ' + JSON.stringify(source));
        }
      }
    });

    await t.test('20 games render playable setup and launch screens in 12 languages (240 cases)', () => {
      assert.equal(GAMES.length, 20);
      assert.equal(languages.length, 12);
      const modes = { christmas: ChristmasGames, year: YearGames, social: SocialGames };
      const noLaunch = () => assert.fail('game finished before interaction');
      const props = { players: ['QA Alpha', 'QA Beta', 'QA Gamma'], seed: 2027, teamMode: false, onFinish: noLaunch };
      const sourceStart = 'Start game';
      const sourceIndex = en.indexOf(sourceStart);
      assert.ok(sourceIndex !== -1, 'Start game must be a catalog key');
      for (const game of GAMES) {
        const [id, mode, enTitle, trTitle, , , enRule, trRule] = game;
        assert.ok(modes[mode], 'Unknown mode for ' + id);
        assert.ok(en.includes(enTitle) && en.includes(enRule), id + ': title or rule missing from reference catalog');
        const initialEn = renderToStaticMarkup(createElement(modes[mode], { ...props, id, lang: 'en' }));
        for (const lang of languages) {
          const caseName = id + ' / ' + lang;
          const setup = renderToStaticMarkup(createElement(SeasonalSession, { game, lang, onClose: noLaunch }));
          const launch = renderToStaticMarkup(createElement(modes[mode], { ...props, id, lang }));
          const expectedTitle = seasonText(lang, enTitle, trTitle);
          const expectedRule = seasonText(lang, enRule, trRule);
          const expectedStart = lang === 'en' ? sourceStart : lang === 'tr' ? 'Oyuna başla' : catalogs.get(lang)?.[sourceIndex];
          assert.ok(expectedTitle && setup.includes('<h1>' + encode(expectedTitle) + '</h1>'), caseName + ': translated title not rendered');
          assert.ok(expectedRule && setup.includes(encode(expectedRule)), caseName + ': translated player instructions not rendered');
          assert.ok(expectedStart && setup.includes(encode(expectedStart)), caseName + ': translated start action not rendered');
          assert.match(setup, /<button\b[^>]*\btype="submit"/, caseName + ': no setup submit action');
          assert.match(launch, /<button\b/, caseName + ': no launch action');
          assert.doesNotMatch(setup + launch, /\{\d+\}|\[object Object\]/, caseName + ': unresolved translation marker');
          if (lang !== 'en') assert.notEqual(launch, initialEn, caseName + ': launch view entirely matched the English version');
        }
      }
    });
  });
}
