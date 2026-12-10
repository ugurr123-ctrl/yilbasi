import { isFreeSeasonalGame } from '../lib/gameAccess';
import { seasonText } from './l10n';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock3, Minus, Plus, Trophy, X } from 'lucide-react';
import { ChristmasGames } from './christmas';
import { YearGames } from './year';
import { SocialGames } from './social';
import { SeasonArt } from './Art';
import { buildPartyQueue, gameById, nextLocalMidnight, partyAward, ruleFor, SeasonalGame, SeasonalId, secondsLeft, timeText, titleFor } from './catalog';

const autoName=(i:number,lang:string,team:boolean)=>team?seasonText(lang,'Team','Takım')+' '+String.fromCharCode(65+i):seasonText(lang,'Player','Oyuncu')+' '+(i+1);
export function resolvePlayerNames(input:string[],language:string|boolean,team:boolean): string[] | null {
  const lang=typeof language==="boolean"?(language?"tr":"en"):language;
  const result=input.map((name,i)=>name.trim()||autoName(i,lang,team));
  return new Set(result.map(x=>x.toLocaleLowerCase(lang))).size===result.length?result:null;
}
type Launch = {players:string[]; seed:number; schedule:SeasonalId[]; deadline:number|null; midnight:number|null};
type Props = { game?:SeasonalGame; lang:string; team?:boolean; premiumGamesAllowed?:boolean; onClose:()=>void };
export function SeasonalSession({game,lang,team=false,premiumGamesAllowed=true,onClose}:Props){
 const isParty=!game;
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
 const candidate=launch?gameById(launch.schedule[round]):undefined;
 // If a subscription lapses during a party, skip paid rounds and keep scores already earned.
 const withheld=!!candidate&&!premiumGamesAllowed&&!isFreeSeasonalGame(candidate[0]);
 const current=withheld?undefined:candidate;
 const visibleQueue=launch?.schedule.map((id,index)=>({id,index})).filter(({id,index})=>index<round||premiumGamesAllowed||isFreeSeasonalGame(id))??[];
 const queuePosition=visibleQueue.findIndex(item=>item.index===round)+1;
 useEffect(()=>{
   if(!launch||!isParty||!withheld)return;
   const next=launch.schedule.findIndex((id,index)=>index>round&&isFreeSeasonalGame(id));
   setStarted(false);
   setRound(next===-1?launch.schedule.length:next);
 },[launch,isParty,withheld,round]);
 const expired=!!launch?.deadline&&now>=launch.deadline;
 const done=ended||expired||!!launch&&!current;
 const finalRound = !!launch&&queuePosition===visibleQueue.length;
 const revealMidnight=launch?.midnight!=null&&!closedMidnight&&now>=launch.midnight;

 useEffect(()=>{
   if(!launch||!isParty||closedMidnight&&done) return;
   const tick=()=>setNow(Date.now());
   const timer=window.setInterval(tick,250);
   document.addEventListener('visibilitychange',tick);
   return ()=>{window.clearInterval(timer);document.removeEventListener('visibilitychange',tick);};
 },[launch,isParty,done,closedMidnight]);

 const label=game?titleFor(game,lang):seasonText(lang,'Midnight Party Mode','Gece Yarısı Partisi');
 const start=()=>{
   const players=resolvePlayerNames(names,lang,team);
   if(!players){setNameError(true);return;}
   const realNow=Date.now();
   const seed=realNow>>>0;
   const midnight=nextLocalMidnight(realNow);
   const deadline=realNow+minutes*60_000;
   const allowed=(id:SeasonalId)=>premiumGamesAllowed||isFreeSeasonalGame(id);
   if(game&&!allowed(game[0]))return;
   const schedule=game?[game[0]]:buildPartyQueue(players.length,minutes,seed,allowed);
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

 return <main className="season-session" data-family={current?.[1]??game?.[1]??'party'} data-game={current?.[0]??game?.[0]??'party'} data-stage={launch&&started&&!done&&!(round in results)&&!isParty?'playing':'overview'}>
  <div className="season-session-top">
    <button type="button" className="season-secondary" onClick={()=>launch&&!done&&!(!isParty&&round in results)?setConfirmExit(true):onClose()}><ArrowLeft size={17} className="season-direction"/>{seasonText(lang, "Back", "Geri")}</button>
    {launch?.deadline!=null&&<span className="season-clock"><Clock3 size={16}/>{timeText(secondsLeft(launch.deadline,now))}</span>}
  </div>
  <div className="season-session-head">
    <SeasonArt kind={game?.[0]??'midnight'}/>
    <p className="season-kicker">{team?(seasonText(lang, "TEAM BATTLE", "TAKIM KAPIŞMASI")):(seasonText(lang, "ONE PHONE · OFFLINE", "TEK TELEFON · ÇEVRİMDIŞI"))}</p>
    <h1>{label}</h1>
    {!launch&&<p>{game?ruleFor(game,lang):seasonText(lang, "Pick your players and a duration. We’ll build your game queue.", "Kaç kişi olduğunuzu ve ne kadar oynayacağınızı seçin. Oyun sırasını hazırlayalım.")}</p>}
  </div>
  {!launch&&<form className="season-panel season-card" onSubmit={e=>{e.preventDefault();start();}}>
    <div className="season-section-title"><h2>{team?(seasonText(lang, "Teams", "Takımlar")):(seasonText(lang, "Players", "Oyuncular"))}</h2><span>{names.length}</span></div>
    <div className="season-inputs">{names.map((value,i)=><label key={i}><span>{autoName(i,lang,team)}</span>
     <input autoComplete="off" value={value} maxLength={24} placeholder={autoName(i,lang,team)} onChange={e=>{setNameError(false);setNames(old=>old.map((n,j)=>i===j?e.target.value:n));}}/></label>)}</div>
    {!team&&<div className="season-actions">
      <button className="season-secondary" type="button" disabled={names.length<=min} onClick={()=>{setNameError(false);setNames(old=>old.slice(0,-1));}}><Minus size={17}/>{seasonText(lang, "Remove", "Çıkar")}</button>
      <button className="season-secondary" type="button" disabled={names.length>=8} onClick={()=>{setNameError(false);setNames(old=>[...old,'']);}}><Plus size={17}/>{seasonText(lang, "Add", "Ekle")}</button>
    </div>}
    {nameError&&<p role="alert" className="season-error">{seasonText(lang, "Use a different name for each player.", "Herkes için farklı bir isim kullan.")}</p>}
    {isParty&&<label className="season-duration">{seasonText(lang, "Party duration", "Parti süresi")} <select value={minutes} onChange={e=>setMinutes(Number(e.target.value))}>
      {[5,10,15,20,30,45,60,90,120].map(n=><option key={n} value={n}>{seasonText(lang, "{0} minutes", "{0} dakika", n)}</option>)}
    </select></label>}
    {isParty&&<p className="season-muted">{seasonText(lang, "Keep this screen open at local midnight for the celebration. Scored games earn 3, 2, and 1 party points for the top ranks; ties earn equal points.", "Yerel saatle gece yarısı kutlaması için bu ekranı açık tut. Puanlı oyunlarda ilk üç sıraya 3, 2 ve 1 parti puanı verilir; beraberlikte aynı puan yazılır.")}</p>}
    <button className="season-primary" type="submit">{isParty?(seasonText(lang, "Start party", "Partiyi başlat")):(seasonText(lang, "Start game", "Oyuna başla"))} <ArrowRight size={17}/></button>
  </form>}
  {launch&&!done&&current&&isParty&&<details className="season-card season-queue" open={!started||undefined}>
    <summary>{seasonText(lang, "Game queue", "Oyun sırası")} · {queuePosition} / {visibleQueue.length}</summary>
    <ol>{visibleQueue.map(({id,index:i})=><li key={id} className={i===round?'season-current':''}>{titleFor(gameById(id)!,lang)} {i<round?(results[i]?'✓':seasonText(lang, "(skipped)", "(pas)")):''}</li>)}</ol>
  </details>}
  {launch&&!done&&current&&!(round in results)&&started&&<div key={round} className="season-play">
    {isParty&&<div className="season-section-title"><h2>{titleFor(current,lang)}</h2><span>{queuePosition} / {visibleQueue.length}</span></div>}
    {current[1]==='christmas'?<ChristmasGames id={current[0]} players={launch.players} lang={lang} seed={launch.seed+round} teamMode={team} onFinish={onFinish}/>:
      current[1]==='year'?<YearGames id={current[0]} players={launch.players} lang={lang} seed={launch.seed+round} teamMode={team} onFinish={onFinish}/>:
      <SocialGames id={current[0]} players={launch.players} lang={lang} seed={launch.seed+round} teamMode={team} onFinish={onFinish}/>}
  </div>}
  {launch&&!done&&current&&isParty&&!started&&<div className="season-card season-panel">
    <h2>{titleFor(current,lang)}</h2><p>{ruleFor(current,lang)}</p>
    <button type="button" className="season-primary" onClick={()=>setStarted(true)}>{seasonText(lang, "Play this game", "Bu oyuna başla")} <ArrowRight size={17}/></button>
  </div>}
  {launch&&isParty&&!done&&started&&!(round in results)&&<div className="season-actions season-queue-actions">
    <button type="button" className="season-secondary" onClick={()=>{accepted.current.add(round);setStarted(false);setRound(i=>i===round?i+1:i);}}>{seasonText(lang, "Skip this game", "Bu oyunu pas geç")}</button>
    <button type="button" className="season-secondary" onClick={()=>setConfirmExit(true)}>{seasonText(lang, "End party", "Partiyi bitir")}</button>
  </div>}
  {launch&&(done||round in results)&&<section className="season-card season-panel" aria-label={seasonText(lang, "Scoreboard", "Skor tablosu")}>
    <h2 className="season-trophy"><Trophy size={19}/>{expired?(seasonText(lang, "Party time is up", "Parti süresi doldu")):isParty?(seasonText(lang, "Party scoreboard", "Parti puanları")):(seasonText(lang, "Game complete", "Oyun tamamlandı"))}</h2>
    {scores.some(Boolean)?<ol className="season-score">
      {launch.players.map((name,i)=>({name,value:scores[i],i})).sort((a,b)=>b.value-a.value||a.i-b.i).map(({name,value,i})=><li key={i} className={value===leaders?'season-leader':''}><span>{name}</span><strong>{value}</strong></li>)}
    </ol>:<p className="season-muted">{seasonText(lang, "No points were awarded this round.", "Bu turda puan yazılmadı.")}</p>}
    {isParty&&launch.midnight!==null&&!closedMidnight&&now<launch.midnight&&<p className="season-muted">{seasonText(lang, "Until local midnight: ", "Gece yarısına ")}{timeText(secondsLeft(launch.midnight,now))}. {seasonText(lang, "Leave this screen open to see the celebration.", "Kutlama için bu ekranı açık bırakabilirsin.")}</p>}
    {isParty&&!done&&!finalRound?<button className="season-primary" type="button" onClick={()=>{setStarted(false);setRound(i=>i===round?i+1:i);}}>{seasonText(lang, "Next game", "Sıradaki oyun")} <ArrowRight size={16}/></button>:
      <button className="season-primary" type="button" onClick={isParty&&!done?()=>setEnded(true):onClose}>{isParty&&!done?(seasonText(lang, "Finish party", "Partiyi bitir")):(seasonText(lang, "Back to games", "Oyunlara dön"))}</button>}
  </section>}
  {confirmExit&&<div className="season-overlay" role="dialog" aria-modal="true" aria-label={seasonText(lang, "Confirm exit", "Çıkış onayı")}>
    <div className="season-card season-panel"><h2>{isParty?(seasonText(lang, "End this party?", "Partiyi bitirelim mi?")):(seasonText(lang, "Leave this game?", "Oyundan çıkılsın mı?"))}</h2><p>{seasonText(lang, "Progress in the current round will be lost.", "Açık turdaki ilerleme kaybolur.")}</p>
      <div className="season-actions"><button type="button" autoFocus className="season-secondary" onClick={()=>setConfirmExit(false)}>{seasonText(lang, "Keep playing", "Devam et")}</button><button type="button" className="season-primary" onClick={()=>{setConfirmExit(false);if(isParty)setEnded(true);else onClose();}}>{seasonText(lang, "End", "Bitir")}</button></div>
    </div>
  </div>}
  {revealMidnight&&<div className="season-overlay season-celebrate" role="dialog" aria-modal="true" aria-label={seasonText(lang, "Midnight celebration", "Gece yarısı kutlaması")}>
    <div aria-hidden="true" className="season-confetti">{Array.from({length:32},(_,i)=><i key={i} style={{left:`${(i*17)%100}%`,animationDelay:`${(i%9)/9}s`}}/>)}</div>
    <div className="season-card season-panel"><SeasonArt kind="new-year"/><p className="season-kicker">00:00</p><h2>{new Date(launch!.midnight!).getDate()===1&&new Date(launch!.midnight!).getMonth()===0?(seasonText(lang, "Happy New Year!", "Mutlu yıllar!")):(seasonText(lang, "It’s midnight!", "Gece yarısı!"))}</h2><button className="season-primary" type="button" autoFocus onClick={()=>setClosedMidnight(true)}><X size={17}/>{seasonText(lang, "Close", "Kapat")}</button></div>
  </div>}
 </main>;
}
