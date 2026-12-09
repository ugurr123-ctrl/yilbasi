import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock3, Minus, Plus, Trophy, X } from 'lucide-react';
import { ChristmasGames } from './christmas';
import { YearGames } from './year';
import { SocialGames } from './social';
import { SeasonArt } from './Art';
import { buildPartyQueue, gameById, nextLocalMidnight, partyAward, ruleFor, SeasonalGame, SeasonalId, secondsLeft, timeText, titleFor } from './catalog';

const autoName=(i:number,tr:boolean,team:boolean)=>team?(tr?'Takım ':'Team ')+String.fromCharCode(65+i):(tr?'Oyuncu ':'Player ')+(i+1);
export function resolvePlayerNames(input:string[],tr:boolean,team:boolean): string[] | null {
  const result=input.map((name,i)=>name.trim()||autoName(i,tr,team));
  return new Set(result.map(x=>x.toLocaleLowerCase(tr?'tr':'en'))).size===result.length?result:null;
}
type Launch = {players:string[]; seed:number; schedule:SeasonalId[]; deadline:number|null; midnight:number|null};
type Props = { game?:SeasonalGame; lang:string; team?:boolean; onClose:()=>void };
export function SeasonalSession({game,lang,team=false,onClose}:Props){
 const tr=lang==='tr', isParty=!game;
 const min=game?.[4]??2;
 const [names,setNames]=useState<string[]>(Array.from({length:team?2:min},()=>''));
 const [minutes,setMinutes]=useState(20);
 const [launch,setLaunch]=useState<Launch|null>(null);
 const [now,setNow]=useState(Date.now);
 const [round,setRound]=useState(0);
 const [results,setResults]=useState<Record<number,number[]>>({});
 const accepted=useRef(new Set<number>());
 const [closedMidnight,setClosedMidnight]=useState(false);
 const [confirmExit,setConfirmExit]=useState(false);
 const [nameError,setNameError]=useState(false);
 const [started,setStarted]=useState(false);
 const [ended,setEnded]=useState(false);
 const current=launch?gameById(launch.schedule[round]):undefined;
 const expired=!!launch?.deadline&&now>=launch.deadline;
 const done=ended||expired||!!launch&&!current;
 const finalRound = !!launch&&round===launch.schedule.length-1;
 const revealMidnight=launch?.midnight!=null&&!closedMidnight&&now>=launch.midnight;

 useEffect(()=>{
   if(!launch||!isParty||closedMidnight&&done) return;
   const tick=()=>setNow(Date.now());
   const timer=window.setInterval(tick,250);
   document.addEventListener('visibilitychange',tick);
   return ()=>{window.clearInterval(timer);document.removeEventListener('visibilitychange',tick);};
 },[launch,isParty,done,closedMidnight]);

 const label=game?titleFor(game,lang):'Midnight Party Mode';
 const start=()=>{
   const players=resolvePlayerNames(names,tr,team);
   if(!players){setNameError(true);return;}
   const realNow=Date.now();
   const seed=realNow>>>0;
   const midnight=nextLocalMidnight(realNow);
   const deadline=realNow+minutes*60_000;
   const schedule=game?[game[0]]:buildPartyQueue(players.length,minutes,seed);
   setNow(realNow);
   setLaunch({ players, seed, schedule, deadline:isParty?deadline:null, midnight:isParty?midnight:null });
   setStarted(!isParty);
 };
 const onFinish=(scores:number[])=>{
   if(!launch||done||accepted.current.has(round)||launch.deadline!==null&&Date.now()>=launch.deadline) return;
   accepted.current.add(round);
   const points=Array.from({length:launch.players.length},(_,i)=>Number.isFinite(scores[i])?Math.max(0,scores[i]):0);
   setResults(old=>({...old,[round]:isParty?partyAward(points,launch.players.length):points}));
 };
 const scores=launch?.players.map((_,i)=>Object.values(results).reduce((total,entry)=>total+entry[i],0))??[];
 const leaders=scores.length?Math.max(...scores):0;

 return <main className="season-session">
  <div className="season-session-top">
    <button type="button" className="season-secondary" onClick={()=>launch&&!done&&!(!isParty&&round in results)?setConfirmExit(true):onClose()}><ArrowLeft size={17}/>{tr?'Geri':'Back'}</button>
    {launch?.deadline!=null&&<span className="season-clock"><Clock3 size={16}/>{timeText(secondsLeft(launch.deadline,now))}</span>}
  </div>
  <div className="season-session-head">
    <SeasonArt kind={game?.[0]??'midnight'}/>
    <p className="season-kicker">{team?(tr?'TAKIM KAPIŞMASI':'TEAM BATTLE'):(tr?'TEK TELEFON · ÇEVRİMDIŞI':'ONE PHONE · OFFLINE')}</p>
    <h1>{label}</h1>
    {!launch&&<p>{game?ruleFor(game,lang):tr?'Kaç kişi olduğunuzu ve ne kadar oynayacağınızı seçin. Oyun sırasını hazırlayalım.':'Pick your players and a duration. We’ll build your game queue.'}</p>}
  </div>
  {!launch&&<form className="season-panel season-card" onSubmit={e=>{e.preventDefault();start();}}>
    <div className="season-section-title"><h2>{team?(tr?'Takımlar':'Teams'):(tr?'Oyuncular':'Players')}</h2><span>{names.length}</span></div>
    <div className="season-inputs">{names.map((value,i)=><label key={i}><span>{autoName(i,tr,team)}</span>
     <input autoComplete="off" value={value} maxLength={24} placeholder={autoName(i,tr,team)} onChange={e=>{setNameError(false);setNames(old=>old.map((n,j)=>i===j?e.target.value:n));}}/></label>)}</div>
    {!team&&<div className="season-actions">
      <button className="season-secondary" type="button" disabled={names.length<=min} onClick={()=>{setNameError(false);setNames(old=>old.slice(0,-1));}}><Minus size={17}/>{tr?'Çıkar':'Remove'}</button>
      <button className="season-secondary" type="button" disabled={names.length>=8} onClick={()=>{setNameError(false);setNames(old=>[...old,'']);}}><Plus size={17}/>{tr?'Ekle':'Add'}</button>
    </div>}
    {nameError&&<p role="alert" className="season-error">{tr?'Herkes için farklı bir isim kullan.':'Use a different name for each player.'}</p>}
    {isParty&&<label className="season-duration">{tr?'Parti süresi':'Party duration'} <select value={minutes} onChange={e=>setMinutes(Number(e.target.value))}>
      {[5,10,15,20,30,45,60,90,120].map(n=><option key={n} value={n}>{n} {tr?'dakika':'minutes'}</option>)}
    </select></label>}
    {isParty&&<p className="season-muted">{tr?'Yerel saatle gece yarısı kutlaması için bu ekranı açık tut. Puanlı oyunlarda ilk üç sıraya 3, 2 ve 1 parti puanı verilir; beraberlikte aynı puan yazılır.':'Keep this screen open at local midnight for the celebration. Scored games earn 3, 2, and 1 party points for the top ranks; ties earn equal points.'}</p>}
    <button className="season-primary" type="submit">{isParty?(tr?'Partiyi başlat':'Start party'):(tr?'Oyuna başla':'Start game')} <ArrowRight size={17}/></button>
  </form>}
  {launch&&!done&&current&&isParty&&<details className="season-card season-queue" open={!started||undefined}>
    <summary>{tr?'Oyun sırası':'Game queue'} · {Math.min(round+1,launch.schedule.length)} / {launch.schedule.length}</summary>
    <ol>{launch.schedule.map((id,i)=><li key={id} className={i===round?'season-current':''}>{titleFor(gameById(id)!,lang)} {i<round?(results[i]?'✓':tr?'(pas)':'(skipped)'):''}</li>)}</ol>
  </details>}
  {launch&&!done&&current&&!(round in results)&&started&&<div key={round} className="season-play">
    {isParty&&<div className="season-section-title"><h2>{titleFor(current,lang)}</h2><span>{round+1} / {launch.schedule.length}</span></div>}
    {current[1]==='christmas'?<ChristmasGames id={current[0]} players={launch.players} lang={lang} seed={launch.seed+round} teamMode={team} onFinish={onFinish}/>:
      current[1]==='year'?<YearGames id={current[0]} players={launch.players} lang={lang} seed={launch.seed+round} teamMode={team} onFinish={onFinish}/>:
      <SocialGames id={current[0]} players={launch.players} lang={lang} seed={launch.seed+round} teamMode={team} onFinish={onFinish}/>}
  </div>}
  {launch&&!done&&current&&isParty&&!started&&<div className="season-card season-panel">
    <h2>{titleFor(current,lang)}</h2><p>{ruleFor(current,lang)}</p>
    <button type="button" className="season-primary" onClick={()=>setStarted(true)}>{tr?'Bu oyuna başla':'Play this game'} <ArrowRight size={17}/></button>
  </div>}
  {launch&&isParty&&!done&&started&&!(round in results)&&<div className="season-actions season-queue-actions">
    <button type="button" className="season-secondary" onClick={()=>{accepted.current.add(round);setStarted(false);setRound(i=>i===round?i+1:i);}}>{tr?'Bu oyunu pas geç':'Skip this game'}</button>
    <button type="button" className="season-secondary" onClick={()=>setConfirmExit(true)}>{tr?'Partiyi bitir':'End party'}</button>
  </div>}
  {launch&&(done||round in results)&&<section className="season-card season-panel" aria-label={tr?'Skor tablosu':'Scoreboard'}>
    <h2 className="season-trophy"><Trophy size={19}/>{expired?(tr?'Parti süresi doldu':'Party time is up'):isParty?(tr?'Parti puanları':'Party scoreboard'):(tr?'Oyun tamamlandı':'Game complete')}</h2>
    {scores.some(Boolean)?<ol className="season-score">
      {launch.players.map((name,i)=>({name,value:scores[i],i})).sort((a,b)=>b.value-a.value||a.i-b.i).map(({name,value,i})=><li key={i} className={value===leaders?'season-leader':''}><span>{name}</span><strong>{value}</strong></li>)}
    </ol>:<p className="season-muted">{tr?'Bu turda puan yazılmadı.':'No points were awarded this round.'}</p>}
    {isParty&&launch.midnight!==null&&!closedMidnight&&now<launch.midnight&&<p className="season-muted">{tr?'Gece yarısına ':'Until local midnight: '}{timeText(secondsLeft(launch.midnight,now))}. {tr?'Kutlama için bu ekranı açık bırakabilirsin.':'Leave this screen open to see the celebration.'}</p>}
    {isParty&&!done&&!finalRound?<button className="season-primary" type="button" onClick={()=>{setStarted(false);setRound(i=>i===round?i+1:i);}}>{tr?'Sıradaki oyun':'Next game'} <ArrowRight size={16}/></button>:
      <button className="season-primary" type="button" onClick={isParty&&!done?()=>setEnded(true):onClose}>{isParty&&!done?(tr?'Partiyi bitir':'Finish party'):(tr?'Oyunlara dön':'Back to games')}</button>}
  </section>}
  {confirmExit&&<div className="season-overlay" role="dialog" aria-modal="true" aria-label={tr?'Çıkış onayı':'Confirm exit'}>
    <div className="season-card season-panel"><h2>{isParty?(tr?'Partiyi bitirelim mi?':'End this party?'):(tr?'Oyundan çıkılsın mı?':'Leave this game?')}</h2><p>{tr?'Açık turdaki ilerleme kaybolur.':'Progress in the current round will be lost.'}</p>
      <div className="season-actions"><button type="button" autoFocus className="season-secondary" onClick={()=>setConfirmExit(false)}>{tr?'Devam et':'Keep playing'}</button><button type="button" className="season-primary" onClick={()=>{setConfirmExit(false);if(isParty)setEnded(true);else onClose();}}>{tr?'Bitir':'End'}</button></div>
    </div>
  </div>}
  {revealMidnight&&<div className="season-overlay season-celebrate" role="dialog" aria-modal="true" aria-label={tr?'Gece yarısı kutlaması':'Midnight celebration'}>
    <div aria-hidden="true" className="season-confetti">{Array.from({length:32},(_,i)=><i key={i} style={{left:`${(i*17)%100}%`,animationDelay:`${(i%9)/9}s`}}/>)}</div>
    <div className="season-card season-panel"><SeasonArt kind="new-year"/><p className="season-kicker">00:00</p><h2>{new Date(launch!.midnight!).getDate()===1&&new Date(launch!.midnight!).getMonth()===0?(tr?'Mutlu yıllar!':'Happy New Year!'):(tr?'Gece yarısı!':'It’s midnight!')}</h2><button className="season-primary" type="button" autoFocus onClick={()=>setClosedMidnight(true)}><X size={17}/>{tr?'Kapat':'Close'}</button></div>
  </div>}
 </main>;
}
