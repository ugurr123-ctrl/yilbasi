import {pathToFileURL} from 'node:url';
if (!process.env.CHRISTMAS_DOM_MODULE) throw Error('Set CHRISTMAS_DOM_MODULE to the happy-dom entry point');
const {Window}=await import(pathToFileURL(process.env.CHRISTMAS_DOM_MODULE).href);
import {createRequire} from 'node:module';
import {mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const requireLocal=createRequire(process.cwd()+'/package.json');
const path=mkdtempSync('/tmp/christmas-year-dom-bundle-');
await requireLocal('esbuild').build({bundle:true,platform:'node',format:'esm',outfile:join(path,'runner.mjs'),jsx:'automatic',stdin:{resolveDir:process.cwd(),loader:'jsx',contents:`
import React, {act} from 'react';
import {createRoot} from 'react-dom/client';
import { YearGames } from './src/seasonal/year.tsx';
export { act }; export const mount=(id,lang,onFinish,teamMode=false)=>{const root=createRoot(document.getElementById('root')); root.render(<YearGames id={id} players={teamMode?['Ayla','Bora']:['Ayla','Bora','Cem']} lang={lang} seed={13} teamMode={teamMode} onFinish={onFinish}/>);return root;};
`}});
const window = new Window({url:'https://christmas.game/'});
for(const x of ['document','HTMLElement','Node','Event','MouseEvent','PointerEvent']) globalThis[x]=window[x];
globalThis.window=window;globalThis.IS_REACT_ACT_ENVIRONMENT=true;
// React uses setImmediate instead of keeping Node MessagePorts alive in test process.
globalThis.MessageChannel=class { port1={onmessage:null}; port2={postMessage:(data)=>setImmediate(()=>this.port1.onmessage?.({data}))}; };
document.body.innerHTML='<div id="root"></div>';
const {mount,act}=await import(join(path,'runner.mjs'));
let root, output;
const txt = e => e.textContent.trim();
const buttons=()=>Array.from(document.querySelectorAll('button'));
const button = name=>buttons().find(e=>name instanceof RegExp?name.test(txt(e)):txt(e)===name);
const press=async(t)=>{const e=typeof t==='string'|| t instanceof RegExp?button(t):t; assert.ok(e, 'Missing button: '+String(t)+' '+document.body.textContent);assert.ok(!e.disabled,'Disabled: '+String(t)); await act(async()=>e.click());};
const open=async(id,lang='en',team=false)=>{if(root)await act(async()=>root.unmount());output=undefined; await act(async()=>{root=mount(id,lang,s=>{assert.equal(output,undefined);output=s;},team);});};
const finish=async scores=>{await press('Finish game');assert.deepEqual(output,scores)};
await open('midnight-rush');
for(let i=0;i<3;i++){await press('I’m ready');for(let j=1;j<=12;j++) await press(String(j));await press('Continue');}
await finish([12,12,12]);console.log('PASS midnight-rush complete with all-player scores');
await open('predict-2027');
for(let i=0;i<3;i++){for(let j=0;j<3;j++){await press('I’m ready');await press(document.querySelector('.season-actions button'));}await press('Continue');}
await finish([6,6,6]);console.log('PASS predict-2027 all hands and private results');
await open('resolution-guess');
for(const s of ['Ayla','Bora','Cem']){
  await press('I’m ready');
  const input=document.querySelector('input');
  await act(async()=>{
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(input,s+' learn cooking');
    input.dispatchEvent(new window.Event('input',{bubbles:true}));
  });
  await press('Seal answer');}
for(let i=0;i<3;i++){await press('I’m ready');const author=txt(document.querySelector('.season-card')).split(' ')[0];await press(author);await press('Next');}
await finish([1,1,1]);console.log('PASS resolution-guess sealing and author score');
await open('year-in-review');
for(let i=0;i<3;i++){await press('I’m ready');await press('Story told');await press(i===1?'Missed or not told':'Remembered · +1');}
await finish([1,1,0]);console.log('PASS year-in-review scored audience recall');
await open('dont-melt');
for(let player=0;player<3;player++){
  await press('I’m ready');
  if(player===0){for(let i=0;i<10;i++) await press(/^Cool in shade/);}
  else if(player===1){while(button(/^Gather snow/)) await press(/^Gather snow/);assert.match(document.body.textContent,/Melted!/);}
  else {await press(/^Gather snow/); for(let i=1;i<10;i++) await press(/^Cool in shade/);}
  await press('Continue');
}
await finish([0,0,1]);console.log('PASS dont-melt safe, bust, and scoring paths');
await open('christmas-pictionary');
for(const winner of ['Bora','Cem','Ayla']){
  await press('I’m ready');await press('Hide word and draw');
  const board=document.querySelector('svg');
  board.getBoundingClientRect=()=>({left:0,top:0,width:360,height:230});
  board.setPointerCapture=()=>{};
  const stroke=async()=>await act(async()=>{
    for(const [event,x,y] of [['pointerdown',12,12],['pointermove',56,35],['pointerup',56,35]]){
      board.dispatchEvent(new window.PointerEvent(event,{bubbles:true,pointerId:1,button:0,clientX:x,clientY:y}));
    }
  });
  await stroke(); assert.equal(document.querySelectorAll('polyline').length,1);
  await press('Undo stroke'); assert.equal(document.querySelectorAll('polyline').length,0);
  await stroke();await press('Someone guessed it');await press(winner+' · +1');
}
await finish([2,2,2]);console.log('PASS christmas-pictionary simulated pointer, undo, scoring');
await open('christmas-pictionary','en',true);
await press('I’m ready');await press('Hide word and draw');
const board=document.querySelector('svg');
board.getBoundingClientRect=()=>({left:0,top:0,width:360,height:230});
board.setPointerCapture=()=>{};
await act(async()=>{for(const [event,x,y] of [['pointerdown',12,12],['pointermove',56,35],['pointerup',56,35]]) board.dispatchEvent(new window.PointerEvent(event,{bubbles:true,pointerId:1,button:0,clientX:x,clientY:y}));});
await press('Someone guessed it');await press('Active team guessed · +1');
await press('I’m ready');await press('Hide word and draw');await press('Pass · no points');
await finish([1,0]);console.log('PASS team drawing credits only the active team');
await open('reindeer-challenge');
const oldTimeout=window.setTimeout;
window.setTimeout=(action,ms)=>oldTimeout.call(window,action,ms<=3000 && ms>=2950?5:ms);
for(let i=0;i<3;i++){
  await press('I’m ready');
  for(let j=0;j<3;j++){
    const code=Array.from(document.querySelectorAll('ol li')).map(txt);
    assert.equal(code.length,3+j);
    await act(async()=>await new Promise(r=>setTimeout(r,15)));
    for(const c of code)await press(c);
    await press('Continue');
  }
}
await finish([3,3,3]);console.log('PASS reindeer-challenge nine coded stages, hidden and replayed');
await open('christmas-pictionary','tr');await press('Hazırım');await press('Kelimeyi gizle ve çiz');assert.ok(document.querySelector('svg[aria-label="Çiz Bakalım çizim tahtası"]'));
await act(async()=>root.unmount());console.log('PASS Turkish Pictionary play state');

window.setTimeout=oldTimeout;
