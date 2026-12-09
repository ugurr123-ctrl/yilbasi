import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {build,stop} from 'esbuild';
if (!process.env.CHRISTMAS_DOM_MODULE) throw Error('Set CHRISTMAS_DOM_MODULE to the happy-dom entry point');
const {Window}=await import(pathToFileURL(process.env.CHRISTMAS_DOM_MODULE).href);
const dir=mkdtempSync('/tmp/christmas-app-dom-');
const target=join(dir,'app.mjs');
await build({bundle:true,platform:'node',format:'esm',outfile:target,jsx:'automatic',loader:{'.css':'empty'},stdin:{resolveDir:process.cwd(),loader:'jsx',contents:`
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import App from './src/App.tsx';
export {act};
export function mount(){const root=createRoot(document.getElementById('root'));root.render(<App/>);return root;}`}});
const browser=new Window({url:'https://offline.test'});
for (const name of ['document','HTMLElement','HTMLInputElement','Node','Event','MouseEvent','localStorage'])globalThis[name]=browser[name];
globalThis.window=browser;
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
// React uses setImmediate instead of keeping Node MessagePorts alive in test process.
globalThis.MessageChannel=class { port1={onmessage:null}; port2={postMessage:(data)=>setImmediate(()=>this.port1.onmessage?.({data}))}; };
Object.defineProperty(globalThis,'navigator',{configurable:true,value:browser.navigator});
Object.defineProperty(browser.navigator,'onLine',{value:false});
globalThis.fetch=()=>{throw Error('Unexpected network call during offline gameplay')};
document.body.innerHTML='<div id="root"></div>';
localStorage.setItem('midnight_0000_lang','en');
const oldNow=Date.now; let now=new Date(2026,11,31,23,59,55).getTime(); Date.now=()=>now;
const {act,mount}=await import(pathToFileURL(target).href);
let view;
const text=()=>document.body.textContent;
const button=(name,scope=document)=>Array.from(scope.querySelectorAll('button')).find(el=>typeof name==='string'?el.textContent.trim()===name:name.test(el.textContent.trim()));
async function press(name,scope=document){const el=button(name,scope);assert.ok(el,`Missing ${name}: ${text().slice(0,900)}`);assert.ok(!el.disabled);await act(async()=>el.click());}
const tick=async n=>{now+=n;await act(async()=>document.dispatchEvent(new window.Event('visibilitychange')));};
try{
 await act(async()=>{view=mount();});
 assert.equal(document.querySelectorAll('.season-category-grid .season-tile').length,6);
 await press(/THE ORIGINAL COLLECTION/);
 const gameTiles=[...document.querySelectorAll('main div.grid button')].filter(e=>e.querySelector('h3'));
 assert.equal(gameTiles.length,32);
 await press(/Flag Guess/i);
 assert.match(text(), /Flag Guess/i); // Original setup screen, not a replacement.
 await press("Party Games");
 assert.equal([...document.querySelectorAll('main div.grid button')].filter(e=>e.querySelector('h3')).length,32);
 await press('All categories');
 const gamesScope=document.querySelector('.season-page');
 await press(/Team Battle/,gamesScope);
 assert.match(text(),/Name two teams/);
 await press(/Christmas Trivia/,document.querySelector('.season-page'));
 assert.equal(document.querySelectorAll('.season-inputs input').length,2);
 assert.match(text(),/Team A.*Team B/);
 await press('Back');

 await press('All categories');
 await press(/Christmas Games/,document.querySelector('.season-page'));
 await press(/Secret Santa Imposter/,document.querySelector('.season-page'));
 assert.equal(document.querySelectorAll('.season-inputs input').length,3);
 await press('Start game');
 assert.ok(button(/ready/i));
 await press('Back');
 assert.ok(document.querySelector('[role=dialog][aria-label="Confirm exit"]'));
 await press('Keep playing');
 assert.ok(!document.querySelector('[role=dialog]'));
 await press('Back');
 await press('End');
 await press('All categories');

 await press(/MAKE A NIGHT OF IT/,document.querySelector('.season-page'));
 await press('Start party');
 const queue=()=>[...document.querySelectorAll('.season-queue li')].map(c=>c.textContent);
 assert.equal(queue().length,4);
 assert.equal(new Set(queue()).size,4);
 await press('Play this game');
 await press('Skip this game');
 assert.equal(document.querySelector('.season-current').textContent,queue()[1]);
 await press('Play this game');
 await tick(5000);
 assert.match(document.querySelector('[aria-label="Midnight celebration"]').textContent,/Happy New Year/);
 await press('Close',document.querySelector('[aria-label="Midnight celebration"]'));
 await tick(1);
 assert.equal(document.querySelector('[aria-label="Midnight celebration"]'),null);
 await tick(1_200_000);
 assert.match(text(),/Party time is up/);
 assert.equal(button('Skip this game'),undefined);
 await press('Back to games');
 assert.ok(document.querySelector('.season-page'));
 console.log('PASS original 32 catalog, original game setup, two teams, minimum players, leave/cancel, party queue/skip, one-time midnight celebration, duration cutoff and return');
}finally{ if(view)await act(async()=>view.unmount()); Date.now=oldNow;stop();rmSync(dir,{recursive:true,force:true});}
