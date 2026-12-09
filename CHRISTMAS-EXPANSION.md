# Christmas Box seasonal expansion

This branch starts from the existing iOS preparation branch. It is for review; it does not replace the current TestFlight or App Store build. The original 32 live-camera games, their rules, translations, permission flow, recordings, memories, App Store identity, release workflow, and source assets remain unchanged. The original games are now the featured **Video Party Games** collection. The source does not contain 32 pre-recorded videos: gameplay clips are made using the phone’s camera.

## Delivery checklist

- [x] Home feature, seven shelves, searchable new catalogue, and local Countdown navigation.
- [x] Shared player setup, matching player minimums, private pass-the-phone handoffs, exit confirmation, and results.
- [x] Twenty new playable versions. Twelve have a related original game, documented in `src/seasonal/catalog.ts`; the camera versions are separate and were not replaced. The Team Battle shelf uses teams/representatives in the two player slots.
- [x] Menus, rules, cards, and scoring in all 12 existing languages: Turkish, English, Spanish, French, German, Italian, Brazilian Portuguese, Russian, Arabic, Japanese, Korean, and Simplified Chinese. The existing language selector controls the new games and the original 32. All translations are bundled locally.
- [x] Midnight Party Mode: a varied automatic queue, a wall-clock session deadline, per-game placement points, skips, totals, tied ranks, and a one-time local-midnight animation if the session screen stays open. Player names and private inputs live only within the session; there is no export or persistence of the new inputs.
- [x] Pine, cranberry, champagne, and cream palette; separate SVG artwork for each category and game; two-column layouts and reduced-motion fallback.
- [x] TypeScript/build, all 20 new games played through in simulated DOM tests, 32×12 original deck generation checks, and integrated Home→game/party routing tests.
- [ ] Physical iPhone QA of camera/microphone, reindeer timers and Pictionary touches, background/foreground after midnight, and Airplane Mode with the native web bundle. The web simulation did not use camera hardware.
- [ ] Premium and payment intentionally deferred per product decision. The checked source has no billing integration and this branch adds no mock checkout.

## Test

Run with Node 24 from the repository root:

```sh
npm ci
npm run lint
npm run build
npm run test:seasonal
node scripts/test-seasonal-languages.mjs
```

For full interactive simulation without adding an app dependency:

```sh
npm install --prefix /tmp/christmas-dom-qa happy-dom@21.0.4
export CHRISTMAS_DOM_MODULE=/tmp/christmas-dom-qa/node_modules/happy-dom/lib/index.js
npm run test:seasonal
node --import tsx scripts/test-seasonal-social-dom.mjs
node --import tsx scripts/test-seasonal-year-dom.mjs
node --import tsx scripts/test-seasonal-app-dom.mjs
```

Use `npm run dev` to preview on your development computer. The seasonal games make no network requests. For off-grid browser checking after an initial page load, use DevTools offline mode; the installed iOS bundle is the intended offline entry point. The existing web shell can try remote Google Fonts when it has connectivity; local fallback fonts remain available.

## Maintaining translations

`src/seasonal/locales/en.json` is the English key index. Each other locale array stores its text at the matching index; add new keys and values together, and preserve numbered placeholders. English and Turkish copy stays beside the game rules. The new locales combine locally generated draft translations with manual revisions, including the menus, rules, Trivia answer sets, and Taboo terms. The automated tests verify keys, placeholders, question/answer distinction, and the 20 × 12 setup/launch screens; they are not a substitute for native-speaker playtesting.
