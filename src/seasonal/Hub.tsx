import { GamePremiumBadge } from '../components/GamePremiumBadge';
import { isFreeSeasonalGame } from '../lib/gameAccess';
import { seasonText } from './l10n';
import { useState } from 'react';
import { ArrowRight, ArrowLeft, Search } from 'lucide-react';
import { Category, CATEGORIES, categoryName, GAMES, gamesFor, ruleFor, SeasonalGame, titleFor } from './catalog';
import { SeasonArt } from './Art';
import './season.css';

const theme:Record<Category,string>={video:'pine',christmas:'red','new-year':'midnight',family:'cream',friends:'red',quick:'cream',team:'pine'};
type Props={lang:string;count:number;onCategory:(key:Category)=>void;onParty:()=>void};
function CategoryTile({id,lang,onClick,count}:{id:Category;lang:string;onClick:()=>void;count:number}){
  return <button type="button" data-category={id} className={'season-tile tone-'+theme[id]} onClick={onClick}>
    <SeasonArt kind={id}/><span><strong>{categoryName(id,lang)}</strong><small>{seasonText(lang, "{0} games", "{0} oyun", count)}</small></span>
    <ArrowRight size={16} className="season-arrow"/>
  </button>;
}
function VideoFeature({lang,count,onClick}:{lang:string;count:number;onClick:()=>void}){
  return <button type="button" className="season-feature tone-pine" onClick={onClick}>
    <span><small>{seasonText(lang, "THE ORIGINAL COLLECTION", "ORİJİNAL KOLEKSİYON")}</small>
      <strong>{categoryName('video',lang)}</strong>
      <span>{seasonText(lang, "{0} games · Record the moment", "{0} oyun · Kamera ile anı kaydı", count)}</span>
      <span className="season-cta">{seasonText(lang, "Open collection", "Koleksiyonu aç")} <ArrowRight size={16}/></span>
    </span><SeasonArt kind="video"/>
  </button>;
}
function PartyFeature({lang,onClick}:{lang:string;onClick:()=>void}){
 return <button type="button" className="season-feature tone-midnight" onClick={onClick}>
   <span><small>{seasonText(lang, "MAKE A NIGHT OF IT", "GECEYİ PLANLA")}</small><strong>{seasonText(lang,"Midnight Party Mode","Gece Yarısı Partisi")}</strong>
    <span>{seasonText(lang, "Add your players and set the time. We’ll queue the games and keep score.", "Oyuncuları ekle, süreyi seç. Oyunları ve puanları biz sıralayalım.")}</span>
    <span className="season-cta">{seasonText(lang, "Set up a party", "Parti kur")} <ArrowRight size={16}/></span>
   </span><SeasonArt kind="midnight"/>
 </button>;
}
export function VideoShelf({lang,count,onCategory}:Omit<Props,'onParty'>){
 return <section className="season-shelf"><VideoFeature lang={lang} count={count} onClick={()=>onCategory('video')}/></section>;
}
export function SeasonalHome({lang,onCategory,onParty}:Omit<Props,'count'>){
 return <section className="season-shelf" aria-label={seasonText(lang, "Holiday party games", "Noel ve yılbaşı oyunları")}>
  <div className="season-heading"><div><p className="season-kicker">{seasonText(lang, "ONE PHONE · OFFLINE", "BİR TELEFON · ÇEVRİMDIŞI")}</p>
     <h2>{seasonText(lang, "What are we playing tonight?", "Bu gece ne oynuyoruz?")}</h2></div></div>
  <div className="season-category-grid">
    {CATEGORIES.filter(x=>x[0]!=='video').map(([id])=><CategoryTile key={id} id={id} lang={lang} count={gamesFor(id).length} onClick={()=>onCategory(id)}/>)}
  </div>
  <PartyFeature lang={lang} onClick={onParty}/>
 </section>;
}
export function SeasonalHub({lang,count,category,onCategory,onParty,onPick,onBack,premiumTiers=false}:Props&{category:Category|null;onPick:(game:SeasonalGame,team:boolean)=>void;onBack:()=>void;premiumTiers?:boolean}){
 const [query,setQuery]=useState('');
 const fold=(str:string)=>str.toLocaleLowerCase(lang).normalize('NFD').replace(/\p{Diacritic}/gu,'');
 const q=fold(query.trim());
 const games=(category?gamesFor(category):q?GAMES:[]).filter(g=>fold(titleFor(g,lang)+' '+g[2]+' '+g[3]).includes(q));
 return <section className="season-page">
   {category&&<button type="button" className="season-secondary season-back" onClick={onBack}><ArrowLeft size={16}/> {seasonText(lang, "All categories", "Tüm kategoriler")}</button>}
   <div className="season-heading"><div><p className="season-kicker">CHRISTMAS BOX</p><h1>{category?categoryName(category,lang):seasonText(lang, "Games", "Oyunlar")}</h1></div></div>
   {!category&&<VideoFeature lang={lang} count={count} onClick={()=>onCategory('video')}/>}
   <label className="season-search"><Search size={19}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={seasonText(lang, "Search new games", "Yeni oyunlarda ara")}/></label>
   {category==='team'&&<p className="season-muted">{seasonText(lang, "Name two teams. One representative from each team takes a turn with the same phone.", "İki takım birer isim seçer. Telefonu dönüşümlü olarak takım temsilcileri kullanır.")}</p>}
   {(!category&&!q)?<><div className="season-category-grid">
     {CATEGORIES.filter(x=>x[0]!=='video').map(([id])=><CategoryTile key={id} id={id} lang={lang} count={gamesFor(id).length} onClick={()=>onCategory(id)}/>)}
   </div><PartyFeature lang={lang} onClick={onParty}/></>:games.length?<div className="season-category-grid">
    {games.map(game=><button type="button" key={game[0]} data-game={game[0]} className={'season-tile season-game tone-'+(game[1]==='christmas'?'red':game[1]==='year'?'midnight':'pine')} onClick={()=>onPick(game,category==='team')}>
      <SeasonArt kind={game[0]}/><span><strong>{titleFor(game,lang)}</strong>{premiumTiers && !isFreeSeasonalGame(game[0]) && <GamePremiumBadge/>}<small>{seasonText(lang, "{0}+ players", "{0}+ oyuncu", game[4])}</small></span><p>{ruleFor(game,lang)}</p><ArrowRight size={16} className="season-arrow"/>
    </button>)}
   </div>:<p className="season-card">{seasonText(lang, "No matching games.", "Eşleşen oyun yok.")}</p>}
 </section>;
}
