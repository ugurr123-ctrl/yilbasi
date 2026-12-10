import { seasonText } from './l10n';
export const CATEGORIES = [
  ['video','Video Party Games','Videolu Parti Oyunları'],
  ['christmas','Christmas Games','Noel Oyunları'],
  ['new-year','New Year’s Eve','Yılbaşı Gecesi'],
  ['family','Family Party','Aile Partisi'],
  ['friends','Friends Party','Arkadaş Partisi'],
  ['quick','Quick Games','Hızlı Oyunlar'],
  ['team','Team Battle','Takım Kapışması'],
] as const;
export type Category = typeof CATEGORIES[number][0];
type Detail = readonly [id:string, group:'christmas'|'year'|'social', en:string, tr:string, min:number, flags:readonly Category[], enRule:string, trRule:string];
export const GAMES = [
  ['santa-imposter','christmas','Secret Santa Imposter','Gizli Noel Sahtekârı',3,['christmas','friends'],'Pass the phone to see your secret role. Trade clues, then vote for the player who is bluffing.','Telefonu sırayla alıp gizli rolüne bak. İpucu ver, sonra blöf yaptığını düşündüğün kişiye oy ver.'],
  ['christmas-charades','christmas','Christmas Charades','Noel Sessiz Sinema',2,['christmas','family','team'],'Act out a holiday prompt without speaking. Mark it solved when the table guesses before time runs out.','Noel kartını konuşmadan canlandır. Süre bitmeden bilinirse doğru olarak işaretle.'],
  ['christmas-trivia','christmas','Christmas Trivia','Noel Bilgi Yarışı',2,['christmas','family','team'],'Take turns answering holiday questions, then compare correct answers on the scoreboard.','Yılbaşı sorularını sırayla cevapla. Doğru yanıtlar skor tablosunda sayılır.'],
  ['christmas-bingo','christmas','Christmas Bingo','Noel Bingosu',2,['christmas','family'],'Each player gets a board. Follow the random calls and try to complete a row, column, or diagonal first.','Herkese bir kart verilir. Çekilen sembolleri takip et; ilk satırı, sütunu veya çaprazı tamamla.'],
  ['gift-thief','christmas','Gift Thief','Hediye Hırsızı',2,['christmas','friends'],'Open a gift or steal one. Read the current restrictions before deciding how to build your haul.','Hediye aç veya başkasından çal. Hamleni seçmeden önce turdaki kısıtlamalara bak.'],
  ['naughty-nice','christmas','Naughty or Nice','Yaramaz mı Uslu mu?',2,['christmas','family','quick'],'Judge festive dilemmas and see how your verdict compares with the rest of the table.','Noel ikilemlerini oylayıp kararını masanın geri kalanıyla karşılaştır.'],
  ['midnight-rush','year','Midnight Rush','Gece Yarısı Telaşı',2,['new-year','quick'],'Beat the clock in a rapid sequence challenge and pass the phone to the next player.','Hızlı sıralama görevini süre dolmadan tamamla, telefonu sıradaki oyuncuya ver.'],
  ['predict-2027','year','Predict 2027','2027 Tahminleri',2,['new-year','friends'],'Make predictions in private, then see where the group agrees. The app does not claim to predict the future.','Tahminleri gizlice yap, sonra masanın hangi konularda hemfikir olduğunu gör. Uygulama geleceği tahmin etmez.'],
  ['resolution-guess','year','Resolution Guess','Hedef Kimin?',3,['new-year','friends'],'Match New Year’s resolutions to their owners, then reveal who wrote each one.','Yeni yıl hedeflerini sahipleriyle eşleştir, sonra kimin ne yazdığını aç.'],
  ['year-in-review','year','Year in Review','Yılın Ardından',2,['new-year','family'],'Tell a story about your year, listen to others, and discover the moments everyone remembers.','Yılından bir anı anlat, diğerlerini dinle ve masanın aklında kalanları keşfet.'],
  ['dont-melt','year','Don’t Melt','Erimeden Yetiş',2,['christmas','quick'],'Collect snow for points, or cool off in the shade. Reach seven heat and you lose the turn.','Puan için kar topla ya da gölgede serinle. Sıcaklık yediye ulaşırsa tur puanın silinir.'],
  ['christmas-pictionary','year','Christmas Pictionary','Noel Çiz ve Bil',2,['christmas','family','team'],'Draw the secret holiday prompt on the phone and let the table guess before time runs out.','Gizli Noel kelimesini telefonda çiz. Masadakiler süre dolmadan tahmin etsin.'],
  ['would-you-rather','social','Would You Rather','Hangisini Seçerdin?',2,['family','friends','quick'],'Pass the phone, choose privately, and reveal how the room voted.','Telefonu sırayla al, gizli seçimini yap ve masanın oylarını birlikte aç.'],
  ['most-likely-to','social','Most Likely To','En Çok Kim Yapar?',2,['family','friends'],'Vote privately for a player, then reveal the table’s pick together.','Bir oyuncuya gizli oy ver, ardından masanın tercihini birlikte aç.'],
  ['never-have-i-ever','social','Never Have I Ever','Hiç Yapmadım',2,['friends','quick'],'Answer or pass. The group can see the result without seeing who answered what.','Yanıtla ya da pas geç. Sonuçlar gösterilir, kimin ne dediği gösterilmez.'],
  ['truth-or-dare-party','social','Truth or Dare','Doğruluk mu Cesaret mi?',2,['friends','family'],'Choose a question or a light challenge. Anyone can pass without a penalty.','Bir soru veya hafif bir görev seç. İsteyen ceza almadan pas geçebilir.'],
  ['five-second-challenge','social','5 Second Challenge','5 Saniye Yarışı',2,['friends','quick','team'],'Give three answers before the automatic five-second timer ends. The table judges the round.','Otomatik beş saniye dolmadan üç cevap ver. Turu masa değerlendirir.'],
  ['reindeer-challenge','year','Reindeer Challenge','Ren Geyiği Yarışı',2,['christmas','family','quick'],'Watch closely, then race to repeat the reindeer sequence in order.','Diziyi dikkatle izle, sonra ren geyiklerini aynı sırayla seç.'],
  ['christmas-taboo','social','Christmas Taboo','Noel Tabusu',2,['christmas','team','friends'],'Describe the holiday word without saying the banned clues while the table races to guess.','Yasak ipuçlarını söylemeden Noel kelimesini anlat. Masa süre dolmadan bulmaya çalışsın.'],
  ['heads-up','social','Heads Up','Alnımdaki Ne?',2,['family','friends','quick'],'Hold the phone facing away and guess from the table’s clues in a series of timed cards.','Ekranı masaya çevir ve süreli kartları arkadaşlarının ipuçlarıyla bil.'],
] as const satisfies readonly Detail[];
export type SeasonalGame = typeof GAMES[number];
export type SeasonalId = SeasonalGame[0];
export const gameById = (id:string) => GAMES.find(game => game[0]===id);
export const titleFor = (game:SeasonalGame, lang:string) => seasonText(lang,game[2],game[3]);
export const ruleFor = (game:SeasonalGame, lang:string) => seasonText(lang,game[6],game[7]);
export const categoryName = (key:Category, lang:string) => {const item=CATEGORIES.find(x=>x[0]===key)!;return seasonText(lang,item[1],item[2]);};
const flags = (g:SeasonalGame):readonly Category[] => g[5];
export const gamesFor = (key:Category) => GAMES.filter(g=>flags(g).includes(key));
export function shuffled<T>(items:readonly T[],seed:number) {
  const a=[...items]; let n=seed>>>0;
  for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
const PARTY_POOLS:readonly Category[]=['quick','christmas','new-year','team','family','friends'];
export function buildPartyQueue(playerCount:number,minutes:number,seed:number,allowed:(id:SeasonalId)=>boolean=()=>true):SeasonalId[] {
  const limit=Math.min(12,Math.max(3,Math.ceil(minutes/5)));
  const eligible=GAMES.filter(x=>x[4]<=playerCount&&allowed(x[0]));
  const remaining=shuffled(eligible,seed);
  const picked:SeasonalId[]=[];
  for(let i=0;picked.length<limit&&remaining.length;i++){
    let j=remaining.findIndex(g=>flags(g).includes(PARTY_POOLS[i%PARTY_POOLS.length]));
    if(j<0) j=0;
    picked.push(remaining.splice(j,1)[0][0]);
  }
  return picked;
}
export function nextLocalMidnight(now:number){
  const d=new Date(now);
  d.setHours(24,0,0,0);
  return d.getTime();
}
export const secondsLeft=(target:number,now:number)=>Math.max(0,Math.ceil((target-now)/1000));
export const timeText=(seconds:number)=>[...(seconds>=3600?[Math.floor(seconds/3600)]:[]),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
export function partyAward(raw:number[],count:number):number[] {
  const vals=Array.from({length:count},(_,i)=>Number.isFinite(raw[i])?Math.max(0,raw[i]):0);
  const ranks=[...new Set(vals.filter(n=>n>0))].sort((a,b)=>b-a);
  return vals.map(n=>n>0?Math.max(0,3-ranks.indexOf(n)):0);
}
export const legacyOverlap: Record<string,SeasonalId> = {
  'act-it-out':'christmas-charades','ny-trivia':'christmas-trivia','poison-gift':'gift-thief',
  'prediction-2027':'predict-2027','this-or-that':'would-you-rather','most-likely':'most-likely-to',
  'truth-or-dare':'truth-or-dare-party','five-seconds':'five-second-challenge','forehead-guess':'heads-up',
  'forbidden-word':'christmas-taboo','memory-test':'reindeer-challenge','stop-at-zero':'midnight-rush',
};
