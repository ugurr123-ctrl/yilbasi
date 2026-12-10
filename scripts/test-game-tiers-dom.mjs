import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { mkdtempSync,rmSync } from 'node:fs';
import { join } from 'node:path';
import { build,stop } from 'esbuild';
if (!process.env.CHRISTMAS_DOM_MODULE) throw Error('Set CHRISTMAS_DOM_MODULE to the happy-dom entry point');
const {Window}=await import(pathToFileURL(process.env.CHRISTMAS_DOM_MODULE).href);
const dir=mkdtempSync('/tmp/christmas-game-tier-');
const target=join(dir,'test.mjs');
const browser=new Window({url:'https://offline.test'});
for (const name of ['document','HTMLElement','HTMLInputElement','Node','Event','MouseEvent','localStorage']) globalThis[name]=browser[name];
globalThis.window=browser;
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
globalThis.MessageChannel=class {port1={onmessage:null};port2={postMessage:(data)=>setImmediate(()=>this.port1.onmessage?.({data}))};};
Object.defineProperty(globalThis,'navigator',{configurable:true,value:browser.navigator});
Object.defineProperty(browser.navigator,'onLine',{value:false});
globalThis.fetch=()=>{throw Error('Unexpected network call during offline gameplay');};
browser.document.body.innerHTML='<div id="root"></div>';
localStorage.setItem('midnight_0000_lang','en');
localStorage.setItem('premium','true'); // Must never unlock native iOS.
let mounted;
try {
 await build({bundle:true,platform:'node',format:'esm',outfile:target,jsx:'automatic',loader:{'.css':'empty'},stdin:{resolveDir:process.cwd(),loader:'jsx',contents:`
 import { act } from 'react';
 import { createRoot } from 'react-dom/client';
 import App from './src/App.tsx';
 import { FREE_VIDEO_IDS,FREE_SEASONAL_IDS,canPlayGame,isFreeSeasonalGame } from './src/lib/gameAccess';
 import { buildPartyQueue,GAMES } from './src/seasonal/catalog';
 import { GAMES_CATALOG } from './src/data/games';
 export {act,FREE_VIDEO_IDS,FREE_SEASONAL_IDS,canPlayGame,isFreeSeasonalGame,buildPartyQueue,GAMES,GAMES_CATALOG};
 export function mount(payments){const root=createRoot(document.getElementById('root'));root.render(<App payments={payments}/>);return root;}
 `}});
 const {act,mount,FREE_VIDEO_IDS,FREE_SEASONAL_IDS,canPlayGame,isFreeSeasonalGame,buildPartyQueue,GAMES,GAMES_CATALOG}=await import(pathToFileURL(target).href);
 assert.equal(GAMES_CATALOG.filter(g=>canPlayGame('video',g.id,true,false)).length,3);
 assert.equal(GAMES.filter(g=>canPlayGame('seasonal',g[0],true,false)).length,3);
 assert.equal(GAMES_CATALOG.filter(g=>canPlayGame('video',g.id,true,true)).length,32);
 assert.equal(GAMES.filter(g=>canPlayGame('seasonal',g[0],false,false)).length,20);
 assert.equal(buildPartyQueue(2,20,1,isFreeSeasonalGame).length,2);
 assert.deepEqual(new Set(buildPartyQueue(3,120,3,isFreeSeasonalGame)),new Set(FREE_SEASONAL_IDS));
 const listeners=new Map();
 let rejectStatus=true, isActive=false;
 const bridge={
   getStatus:async()=>{if(rejectStatus)throw Error('Offline');return {active:isActive,configured:true};},
   getProducts:async()=>({plans:[]}),
   restore:async()=>({active:isActive}),
   addListener:async(name,fn)=>{
     if(!listeners.has(name))listeners.set(name,new Set());
     listeners.get(name).add(fn);
     return {remove:async()=>listeners.get(name).delete(fn)};
   }
 };
 const btn=(name,sel='button')=>[...document.querySelectorAll(sel)].find(el=>typeof name==='string'?el.textContent.trim()===name:name.test(el.textContent.trim()));
 const pressEl=el=>{assert.ok(el,'button missing');return act(async()=>el.click());};
 const press=(name)=>pressEl(btn(name));
 const select=(s)=>pressEl(document.querySelector(s));
 const isPaywall=()=>!!document.querySelector('.cb-premium');
 const confirmStatus=()=>act(async()=>{for(const fn of listeners.get('statusChanged')??[])fn({active:isActive});});
 await act(async()=>{mounted=mount({native:true,bridge});});
 await press('Camera'); await press(/Surprise Game/);
 assert.ok(!isPaywall(),'offline camera shortcut should choose a free game');
 assert.ok(!document.querySelector('.season-page'));
 await press('Party Games'); await press('Christmas Box');
 assert.equal(document.querySelectorAll('[data-video-game] .cb-game-premium-badge').length,3);
 await select('[data-video-game="word-bomb"]'); // Direct from Home.
 assert.ok(isPaywall());
 await press('Continue with free games');
 await press(/THE ORIGINAL COLLECTION/);
 assert.equal(document.querySelectorAll('[data-video-game]').length,32);
 assert.equal(document.querySelectorAll('[data-video-game] .cb-game-premium-badge').length,29);
 for (const id of FREE_VIDEO_IDS) assert.equal(document.querySelector(`[data-video-game="${id}"] .cb-game-premium-badge`),null);
 await select('[data-video-game="flag-guess"]'); // Offline, no price wall.
 assert.ok(!isPaywall());
 await press('Party Games');
 await select('[data-video-game="emoji-guess"]');
 assert.ok(isPaywall());
 await press('Continue with free games');
 await press('All categories');
 await select('[data-category="christmas"]');
 for (const id of FREE_SEASONAL_IDS) assert.equal(document.querySelector(`[data-game="${id}"] .cb-game-premium-badge`),null);
 await select('button[data-game="christmas-charades"]');
 assert.ok(isPaywall());
 await press('Continue with free games');
 await select('button[data-game="christmas-bingo"]');
 await press('Start game');
 assert.ok(!isPaywall());
 await press('Back'); await press('End');
 await press('All categories');
 await press(/MAKE A NIGHT OF IT/);
 await press('Start party');
 let queue=[...document.querySelectorAll('.season-queue li')].map(e=>e.textContent.trim());
 assert.equal(queue.length,2);
 assert.ok(queue.every(s=>/Christmas (Trivia|Bingo)/.test(s)));
 await press('Back'); await press('End'); await press('Back to games');
 // A verified restore unlocks real setup from the same path.
 await select('[data-category="christmas"]');
 await select('button[data-game="christmas-charades"]');
 rejectStatus=false;isActive=true;
 await press('Restore purchases');
 await confirmStatus();
 await press('Continue with free games');
 await select('button[data-game="christmas-charades"]');
 await press('Start game');
 assert.ok(!isPaywall());
 // A revoked active entitlement unmounts paid gameplay rather than showing content.
 isActive=false; await confirmStatus();
 assert.ok(isPaywall());
 await press('Continue with free games');
 await select('button[data-game="christmas-bingo"]');
 assert.ok(!isPaywall());
 await act(async()=>mounted.unmount());mounted=null;
 await act(async()=>{mounted=mount({native:false,bridge});});
 await press(/THE ORIGINAL COLLECTION/);
 await select('[data-video-game="emoji-guess"]');
 assert.ok(!isPaywall(),'Web preview remains available');
 await act(async()=>mounted.unmount());mounted=null;
 console.log('iOS game-tier DOM passes: 3+3, offline fail closed, bypass paths, restore, revoke, playable web preview.');
} finally {
 if(mounted)mounted.unmount();
 browser.close();stop();rmSync(dir,{recursive:true,force:true});
}
