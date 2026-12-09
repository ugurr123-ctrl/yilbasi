import { useState } from 'react';
import { ArrowRight, ArrowLeft, Search } from 'lucide-react';
import { Category, CATEGORIES, categoryName, GAMES, gamesFor, ruleFor, SeasonalGame, titleFor } from './catalog';
import { SeasonArt } from './Art';
import './season.css';

const theme:Record<Category,string>={video:'pine',christmas:'red','new-year':'midnight',family:'cream',friends:'red',quick:'cream',team:'pine'};
type Props={lang:string;count:number;onCategory:(key:Category)=>void;onParty:()=>void};
function CategoryTile({id,lang,onClick,count}:{id:Category;lang:string;onClick:()=>void;count:number}){
  const tr=lang==='tr';
  return <button type="button" className={'season-tile tone-'+theme[id]} onClick={onClick}>
    <SeasonArt kind={id}/><span><strong>{categoryName(id,lang)}</strong><small>{count} {tr?'oyun':'games'}</small></span>
    <ArrowRight size={16} className="season-arrow"/>
  </button>;
}
function VideoFeature({lang,count,onClick}:{lang:string;count:number;onClick:()=>void}){
  return <button type="button" className="season-feature tone-pine" onClick={onClick}>
    <span><small>{lang==='tr'?'ORİJİNAL KOLEKSİYON':'THE ORIGINAL COLLECTION'}</small>
      <strong>{categoryName('video',lang)}</strong>
      <span>{lang==='tr'?`${count} oyun · Kamera ile anı kaydı`:`${count} games · Record the moment`}</span>
      <span className="season-cta">{lang==='tr'?'Koleksiyonu aç':'Open collection'} <ArrowRight size={16}/></span>
    </span><SeasonArt kind="video"/>
  </button>;
}
function PartyFeature({lang,onClick}:{lang:string;onClick:()=>void}){
 return <button type="button" className="season-feature tone-midnight" onClick={onClick}>
   <span><small>{lang==='tr'?'GECEYİ PLANLA':'MAKE A NIGHT OF IT'}</small><strong>Midnight Party Mode</strong>
    <span>{lang==='tr'?'Oyuncuları ekle, süreyi seç. Oyunları ve puanları biz sıralayalım.':'Add your players and set the time. We’ll queue the games and keep score.'}</span>
    <span className="season-cta">{lang==='tr'?'Parti kur':'Set up a party'} <ArrowRight size={16}/></span>
   </span><SeasonArt kind="midnight"/>
 </button>;
}
export function VideoShelf({lang,count,onCategory}:Omit<Props,'onParty'>){
 return <section className="season-shelf"><VideoFeature lang={lang} count={count} onClick={()=>onCategory('video')}/></section>;
}
export function SeasonalHome({lang,onCategory,onParty}:Omit<Props,'count'>){
 const tr=lang==='tr';
 return <section className="season-shelf" aria-label={tr?'Noel ve yılbaşı oyunları':'Holiday party games'}>
  <div className="season-heading"><div><p className="season-kicker">{tr?'BİR TELEFON · ÇEVRİMDIŞI':'ONE PHONE · OFFLINE'}</p>
     <h2>{tr?'Bu gece ne oynuyoruz?':'What are we playing tonight?'}</h2></div></div>
  <div className="season-category-grid">
    {CATEGORIES.filter(x=>x[0]!=='video').map(([id])=><CategoryTile key={id} id={id} lang={lang} count={gamesFor(id).length} onClick={()=>onCategory(id)}/>)}
  </div>
  <PartyFeature lang={lang} onClick={onParty}/>
 </section>;
}
export function SeasonalHub({lang,count,category,onCategory,onParty,onPick,onBack}:Props&{category:Category|null;onPick:(game:SeasonalGame,team:boolean)=>void;onBack:()=>void}){
 const tr=lang==='tr';const [query,setQuery]=useState('');
 const fold=(str:string)=>str.toLocaleLowerCase(tr?'tr':'en').normalize('NFD').replace(/\p{Diacritic}/gu,'');
 const q=fold(query.trim());
 const games=(category?gamesFor(category):q?GAMES:[]).filter(g=>fold(g[2]+' '+g[3]).includes(q));
 return <section className="season-page">
   {category&&<button type="button" className="season-secondary season-back" onClick={onBack}><ArrowLeft size={16}/> {tr?'Tüm kategoriler':'All categories'}</button>}
   <div className="season-heading"><div><p className="season-kicker">CHRISTMAS BOX</p><h1>{category?categoryName(category,lang):tr?'Oyunlar':'Games'}</h1></div></div>
   {!category&&<VideoFeature lang={lang} count={count} onClick={()=>onCategory('video')}/>}
   <label className="season-search"><Search size={19}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={tr?'Yeni oyunlarda ara':'Search new games'}/></label>
   {lang!=='en'&&lang!=='tr'&&<p className="season-muted">New seasonal games are available in English and Turkish. The original video games use your selected language.</p>}
   {category==='team'&&<p className="season-muted">{tr?'İki takım birer isim seçer. Telefonu dönüşümlü olarak takım temsilcileri kullanır.':'Name two teams. One representative from each team takes a turn with the same phone.'}</p>}
   {(!category&&!q)?<><div className="season-category-grid">
     {CATEGORIES.filter(x=>x[0]!=='video').map(([id])=><CategoryTile key={id} id={id} lang={lang} count={gamesFor(id).length} onClick={()=>onCategory(id)}/>)}
   </div><PartyFeature lang={lang} onClick={onParty}/></>:games.length?<div className="season-category-grid">
    {games.map(game=><button type="button" key={game[0]} className={'season-tile season-game tone-'+(game[1]==='christmas'?'red':game[1]==='year'?'pine':'cream')} onClick={()=>onPick(game,category==='team')}>
      <SeasonArt kind={game[0]}/><span><strong>{titleFor(game,lang)}</strong><small>{game[4]}+ {tr?'oyuncu':'players'}</small></span><p>{ruleFor(game,lang)}</p><ArrowRight size={16} className="season-arrow"/>
    </button>)}
   </div>:<p className="season-card">{tr?'Eşleşen oyun yok.':'No matching games.'}</p>}
 </section>;
}
