import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const root=process.cwd();
const req=createRequire(root+'/package.json');
const React=req('react');
if (!process.env.CHRISTMAS_DOM_MODULE) throw Error('Set CHRISTMAS_DOM_MODULE to the happy-dom entry point');
const {Window}=await import(pathToFileURL(process.env.CHRISTMAS_DOM_MODULE).href);
const dom={window:new Window({url:'http://localhost/'})};
dom.window.document.body.innerHTML='<div id="root"></div>';
global.window=dom.window;
global.document=window.document;
global.IS_REACT_ACT_ENVIRONMENT=true;
const {createRoot}=req('react-dom/client');
const {SocialGames}=await import(root+'/src/seasonal/social.tsx');
const {act,createElement}=React;
const holder=document.querySelector('#root');
const ids=['would-you-rather','most-likely-to','never-have-i-ever','truth-or-dare-party','five-second-challenge','christmas-taboo','heads-up'];
let now=1e14;
const realNow=Date.now;
Date.now=()=>now;
const text=()=>holder.textContent;
const clickLabel=label=>{const b=[...holder.querySelectorAll('button')].find(e=>e.textContent===label); assert.ok(b,'Missing '+label+': '+text()); act(()=>b.click());};
const clickChoice=index=>{const b=holder.querySelectorAll('.season-choice')[index]; assert.ok(b); act(()=>b.click());};
const expire=secs=>{now+=1000*secs; act(()=>document.dispatchEvent(new window.Event('visibilitychange')));};
for(const id of ids){
 const view=createRoot(holder);
 const endings=[];
 const mount=()=>createElement(SocialGames,{id,players:['Ada','Ege'],lang:'en',seed:3,onFinish:s=>endings.push(s)});
 act(()=>view.render(mount()));
 if(ids.indexOf(id)<3) for(let r=0;r<5;r++){
   assert.match(text(),/Pass the phone to Ada/);
   assert.equal(holder.querySelectorAll('.season-choice').length,0);
   clickLabel('Show my choices'); clickChoice(0);
   assert.match(text(),/Pass the phone to Ege/);
   assert.equal(holder.querySelectorAll('.season-choice').length,0);
   clickLabel('Show my choices'); clickLabel('Pass privately');
   clickLabel('Reveal group result'); assert.equal(holder.querySelector('ol strong').textContent,'1');
   clickLabel(r===4?'Finish':'Next round');
 }
 if(id==='truth-or-dare-party'){
   clickLabel('Truth'); assert.match(text(),/Switch to dare/);
   clickLabel('Switch to dare'); assert.match(text(),/Switch to truth/);
   clickLabel('Pass without explaining');
   clickLabel('Dare'); clickLabel('Done');
   clickLabel('Pass without explaining'); clickLabel('Pass without explaining');
 }
 if(id==='five-second-challenge') for(let r=0;r<4;r++){
   clickLabel('Reveal and start 5 seconds'); assert.match(text(),/5s/);
   assert.ok(!text().includes('All three in time'));
   expire(5); assert.match(text(),/0s/);
   clickLabel(r%2===0?'All three in time':'Not this time');
 }
 if(id==='christmas-taboo'||id==='heads-up') for(let r=0;r<2;r++){
   const tab=id==='christmas-taboo'; clickLabel(tab?'Start 45 seconds':'Helper: start 30 seconds');
   clickLabel('Guessed'); clickLabel('Guessed'); clickLabel('Skip card');
   if(tab) clickLabel('Forbidden word −1');
   expire(tab?45:30);
   assert.ok(!text().includes('Guessed'));
   clickLabel(r===0?'Pass to next player':'See scores');
 }
 assert.deepEqual(endings,[id==='five-second-challenge'?[2,0]:id==='christmas-taboo'?[1,1]:id==='heads-up'?[2,2]:[0,0]],id);
 act(()=>view.unmount());
 console.log('Completed full DOM session: '+id);
}
Date.now=realNow;
await window.close();
