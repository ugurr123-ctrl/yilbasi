import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { mkdtempSync,rmSync } from 'node:fs';
import { join } from 'node:path';
import { build,stop } from 'esbuild';
if (!process.env.CHRISTMAS_DOM_MODULE) throw Error('Set CHRISTMAS_DOM_MODULE to the happy-dom entry point');
const {Window}=await import(pathToFileURL(process.env.CHRISTMAS_DOM_MODULE).href);
const dir=mkdtempSync('/tmp/christmas-premium-');
const target=join(dir,'test.mjs');
const browser = new Window({url:'https://offline.test'});
globalThis.window=browser;
globalThis.document=browser.document;
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
globalThis.MessageChannel=class { port1={onmessage:null}; port2={postMessage:(data)=>setImmediate(()=>this.port1.onmessage?.({data}))}; };
Object.defineProperty(globalThis,'navigator',{configurable:true,value:browser.navigator});
document.body.innerHTML='<div id="root"></div>';
let mounted;
try {
  await build({bundle:true,platform:'node',format:'esm',outfile:target,jsx:'automatic',loader:{'.css':'empty'},stdin:{resolveDir:process.cwd(),loader:'jsx',contents:`
  import { act } from 'react';
  import { createRoot } from 'react-dom/client';
  import { PremiumView } from './src/components/PremiumView';
  import { packs } from './src/components/premiumPacks';
  export {act,packs};
  export function mount(bridge,onBack){const root=createRoot(document.getElementById('root')); root.render(<PremiumView lang="en" bridge={bridge} onBack={onBack}/>); return root; }
  `}});
  const {act,mount,packs}=await import(pathToFileURL(target).href);
  let isActive=false, outcome='cancelled', storeError=false, fail=false, purchases=[], restored=0, managed=0, backed=0;
  const listeners=new Map();
  const bridge={
    getStatus:async()=>({active:isActive,configured:true}),
    getProducts:async()=>{if(storeError)throw Error();return {annualBetterValue:true,plans:[{kind:'annual',displayPrice:'$24.99'},{kind:'monthly',displayPrice:'$4.99'}]};},
    purchase:async({kind})=>{purchases.push(kind);if(fail)throw Error();isActive=outcome==='purchased';return {result:outcome,active:isActive};},
    restore:async()=>{restored++;return {active:isActive};},
    manage:async()=>{managed++;return {active:isActive};},
    addListener:async(name,fn)=>{listeners.set(name,fn);return {remove: async()=>listeners.delete(name)};}
  };
  const text=()=>document.body.textContent;
  const b=(name)=>[...document.querySelectorAll('button')].find(el=>el.textContent.trim()===name);
  const press=(name)=>{assert.ok(b(name), `Expected ${name}`);return act(async()=>b(name).click());};
  const emit=(name,payload)=>act(async()=>listeners.get(name)(payload));
  await act(async()=>{mounted=mount(bridge,()=>backed++);});
  assert.match(text(), /Yearly.*\$24.99/);
  assert.match(text(), /Monthly\s*\$4.99/);
  assert.equal(b('Play'),undefined);
  await press('Subscribe for $24.99 / year');
  assert.deepEqual(purchases,['annual']);
  assert.match(text(),/Purchase cancelled/);
  outcome='pending';
  await press('Subscribe for $24.99 / year');
  assert.match(text(),/Apple approval is pending/);
  fail=true;
  await press('Subscribe for $24.99 / year');
  assert.match(text(),/could not be completed/);
  fail=false;
  await press('Restore purchases');
  assert.equal(restored,1);
  assert.match(text(), /No active subscription/);
  storeError=true;
  await emit('storefrontChanged');
  assert.match(text(),/plans are unavailable/);
  assert.equal(b('Subscribe for $24.99 / year'),undefined);
  storeError=false;
  await press('Try again');
  assert.ok(b('Subscribe for $24.99 / year'));
  outcome='purchased';
  await press('Subscribe for $24.99 / year');
  assert.match(text(), /Premium is active/);
  assert.equal(b('Subscribe for $24.99 / year'),undefined);
  await press('Play');
  assert.match(text(),/1 \/ 12/);
  for (let n=0;n<12;n++) await press(n===0?'Pass':'Next card');
  assert.match(text(),/That’s a wrap!/);
  await press('Back to bonus games');
  await press('Manage subscription');
  assert.equal(managed,1);
  await press('Play');
  isActive=false;
  await emit('statusChanged',{active:false});
  assert.equal(b('Play'),undefined);
  assert.ok(b('Subscribe for $24.99 / year'));
  isActive=true;
  await press('Restore purchases');
  assert.match(text(), /Premium is active/);
  assert.equal(restored,2);
  await press('Continue with free games');
  assert.equal(backed,1);
  assert.equal(packs.length,2);
  for(const p of packs) for(const l of ['tr','en']) {
    assert.equal(p[l].cards.length,12);
    assert.equal(new Set(p[l].cards).size,12);
  }
  await act(async()=>mounted.unmount());
  mounted=undefined;
  assert.equal(listeners.size,0);
  console.log('Premium DOM: prices, cancel, pending, error, restore, retry, verified unlock, full round, manage, revoke, and cleanup passed.');
} finally {
  if(mounted)mounted.unmount();
  browser.close();stop();rmSync(dir,{recursive:true,force:true});
}
