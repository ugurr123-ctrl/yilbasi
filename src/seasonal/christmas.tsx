import { seasonText } from './l10n';
import { useEffect, useId, useState } from 'react';
import type { GamePanelProps } from './types';

type Word = readonly [en: string, tr: string];
export const WORDS: readonly Word[] = [
  ['Gingerbread house','Zencefilli kurabiye evi'],['Advent calendar','Noel geri sayım takvimi'],
  ['Paper snowflake','Kâğıttan kar tanesi'],['Christmas stocking','Noel çorabı'],
  ['Candy cane','Baston şeker'],['Reindeer sleigh','Ren geyikli kızak'],
  ['Tree topper','Ağaç tepe süsü'],['Fairy lights','Işık zinciri'],
  ['Hot cocoa','Sıcak kakao'],['Christmas wreath','Noel çelengi'],
  ['Nutcracker','Fındıkkıran'],['Snow globe','Kar küresi'],
  ['Gift ribbon','Hediye kurdelesi'],['Fireplace','Şömine'],
  ['Snow shovel','Kar küreği'],['Pine cone','Çam kozalağı'],
  ['Sleigh bell','Kızak çıngırağı'],['Wrapping paper','Hediye kâğıdı'],
  ['Ice skates','Buz patenleri'],['Festive sweater','Noel kazağı'],
  ['Red mittens','Kırmızı eldivenler'],['Snow boots','Kar botları'],
  ['Toy train','Oyuncak tren'],['Holiday card','Kutlama kartı'],
  ['Winter lantern','Kış feneri'],['Cookie tin','Kurabiye kutusu'],
  ['Wooden star','Ahşap yıldız'],['Velvet bow','Kadife fiyonk'],
  ['Carrot nose','Havuç burun'],['Frosted window','Buz tutmuş pencere'],
  ['Toy drum','Oyuncak davul'],['Holly sprig','Çobanpüskülü dalı'],
];
const CHARADES: Word[] = [
  ['A reindeer trying to ice-skate','Buz pateni yapmaya çalışan ren geyiği'],
  ['Wrapping a gift without enough paper','Kâğıt yetmeden hediye paketlemek'],
  ['A snowman slowly melting','Yavaş yavaş eriyen kardan adam'],
  ['Untangling a rope of fairy lights','Düğümlenmiş ışık zincirini açmak'],
  ['Testing whether cocoa is too hot','Kakaonun fazla sıcak olup olmadığını denemek'],
  ['Pulling a stuck sled out of the snow','Kara saplanan kızağı çıkarmak'],
  ['Walking quietly past a sleeping dog with a present','Uyuyan köpeğin yanından hediyeyle sessizce geçmek'],
  ['Catching a snowflake on your tongue','Dilinle kar tanesi yakalamak'],
  ['Hanging a wreath that keeps falling','Sürekli düşen bir çelengi asmak'],
  ['Taking a group photo with a ten-second timer','On saniye zamanlayıcıyla grup fotoğrafı çekmek'],
  ['Sneaking a peek under a gift ribbon','Hediye kurdelesinin altına gizlice bakmak'],
  ['A gingerbread person escaping the oven','Fırından kaçan kurabiye adam'],
  ['Digging a car out of deep snow','Arabayı derin kardan çıkarmak'],
  ['Trying on mittens that are much too small','Çok küçük eldivenleri giymeye çalışmak'],
  ['Making a snow angel then trying to stand up','Karda melek yapıp ayağa kalkmaya çalışmak'],
  ['Putting a star on a tree that is too tall','Çok uzun bir ağacın tepesine yıldız takmak'],
  ['A toy soldier coming to life','Canlanan oyuncak asker'],
  ['Pushing a huge snowball uphill','Kocaman kartopunu yokuş yukarı itmek'],
  ['Sampling a cookie, then hiding the missing piece','Bir kurabiyeden parça alıp izini gizlemek'],
  ['Getting your scarf caught in a doorway','Atkını kapıya sıkıştırmak'],
  ['Trying to catch a rolling ornament','Yuvarlanan ağaç süsünü yakalamaya çalışmak'],
  ['Decorating a cake on a bumpy sleigh ride','Sarsılan kızakta pasta süslemek'],
  ['An elf carrying a wobbly stack of presents','Devrilecek hediye yığınını taşıyan elf'],
  ['Shaking a snow globe you cannot put down','Elinden bırakamadığın kar küresini sallamak'],
  ['Trying to shovel while wearing huge boots','Kocaman botlarla kar küremeye çalışmak'],
  ['A penguin crossing a slippery floor','Kaygan zeminden geçen penguen'],
  ['Opening a gift with three layers of tape','Üç kat bantlı hediyeyi açmak'],
  ['Putting cookies on a tray that keeps tipping','Eğilip duran tepsiye kurabiye dizmek'],
  ['A reindeer hiding behind a tiny tree','Küçücük bir ağacın arkasına saklanan ren geyiği'],
  ['Walking into a room full of surprise guests','Sürpriz misafirlerle dolu odaya girmek'],
];
type TriviaEntry = [Word, Word, Word, Word, Word];
export const TRIVIA: readonly TriviaEntry[] = [
  [['On which date is Boxing Day observed in the UK?','Birleşik Krallık’ta Boxing Day hangi tarihtedir?'],['26 December','26 Aralık'],['24 December','24 Aralık'],['31 December','31 Aralık'],['6 January','6 Ocak']],
  [['How many reindeer pull the sleigh in the 1823 poem before Rudolph was created?','Rudolph yaratılmadan önce 1823 tarihli şiirde Noel Baba’nın kızağını kaç ren geyiği çeker?'],['Eight','Sekiz'],['Six','Altı'],['Seven','Yedi'],['Nine','Dokuz']],
  [['Who composed the ballet The Nutcracker?','Fındıkkıran balesinin bestecisi kimdir?'],['Pyotr Ilyich Tchaikovsky','Pyotr İlyiç Çaykovski'],['Johann Strauss II','Johann Strauss II'],['Antonio Vivaldi','Antonio Vivaldi'],['Camille Saint-Saëns','Camille Saint-Saëns']],
  [['What are the pointed red parts of a poinsettia that surround the flowers?','Atatürk çiçeğinde çiçekleri çevreleyen sivri kırmızı yapılar nelerdir?'],['Modified leaves','Değişime uğramış yapraklar'],['Petals','Taç yapraklar'],['Seed pods','Tohum kapsülleri'],['Roots','Kökler']],
  [['In “The Twelve Days of Christmas,” what arrives on the fifth day?','“The Twelve Days of Christmas” şarkısında beşinci gün hangi hediye gelir?'],['Gold rings','Altın yüzükler'],['French hens','Fransız tavukları'],['Calling birds','Öten kuşlar'],['Swimming swans','Yüzen kuğular']],
  [['What is the surname of the main character in A Christmas Carol?','Bir Noel Şarkısı’nın ana karakterinin soyadı nedir?'],['Scrooge','Scrooge'],['Cratchit','Cratchit'],['Marley','Marley'],['Fezziwig','Fezziwig']],
  [['Which shape is used to make the traditional Swedish julbock decoration?','İsveç’in geleneksel julbock süsü hangi hayvan biçimindedir?'],['Goat','Keçi'],['Owl','Baykuş'],['Fox','Tilki'],['Rabbit','Tavşan']],
  [['What is the name of the Italian domed sweet bread associated with Christmas?','Noel ile özdeşleşen, kubbe biçimli İtalyan tatlı ekmeğinin adı nedir?'],['Panettone','Panettone'],['Focaccia','Focaccia'],['Ciabatta','Ciabatta'],['Grissini','Grissini']],
  [['In German, what was the original title of “Silent Night”?','“Silent Night” şarkısının Almanca özgün adı nedir?'],['Stille Nacht','Stille Nacht'],['O Tannenbaum','O Tannenbaum'],['Leise rieselt der Schnee','Leise rieselt der Schnee'],['Kling, Glöckchen','Kling, Glöckchen']],
  [['Which fruit is traditionally studded with cloves to make a festive pomander?','Geleneksel kokulu Noel süsü yapmak için hangi meyveye karanfil batırılır?'],['Orange','Portakal'],['Banana','Muz'],['Watermelon','Karpuz'],['Pear','Armut']],
  [['In the song, what made Frosty the Snowman come to life?','Şarkıya göre kardan adam Frosty’yi ne canlandırdı?'],['An old silk hat','Eski bir ipek şapka'],['A warm scarf','Sıcak bir atkı'],['A broom','Bir süpürge'],['A carrot','Bir havuç']],
  [['Which Southern Hemisphere season contains Christmas Day?','Güney Yarımküre’de Noel hangi mevsime denk gelir?'],['Summer','Yaz'],['Spring','İlkbahar'],['Autumn','Sonbahar'],['Winter','Kış']],
  [['In “Jingle Bells,” how many horses pull the open sleigh?','“Jingle Bells” şarkısında üstü açık kızağı kaç at çeker?'],['One','Bir'],['Two','İki'],['Four','Dört'],['Eight','Sekiz']],
  [['What does “Feliz Navidad” mean?','“Feliz Navidad” ne anlama gelir?'],['Merry Christmas','Mutlu Noeller'],['Good morning','Günaydın'],['See you next year','Gelecek yıl görüşürüz'],['Happy birthday','Doğum günün kutlu olsun']],
  [['What color is Rudolph’s nose?','Rudolph’un burnu ne renktir?'],['Red','Kırmızı'],['Blue','Mavi'],['Gold','Altın sarısı'],['Green','Yeşil']],
  [['Which bird is named in the first line of “The Twelve Days of Christmas”?','“The Twelve Days of Christmas” şarkısının ilk dizesinde hangi kuş geçer?'],['Partridge','Keklik'],['Swan','Kuğu'],['Goose','Kaz'],['Robin','Kızılgerdan']],
  [['A traditional Yule log cake resembles what?','Geleneksel Noel kütüğü pastası neye benzer?'],['A wooden log','Bir odun kütüğüne'],['A bell','Bir çana'],['A paper crown','Bir kâğıt taca'],['A snowflake','Bir kar tanesine']],
  [['Who wrote A Christmas Carol?','Bir Noel Şarkısı’nı kim yazdı?'],['Charles Dickens','Charles Dickens'],['Jane Austen','Jane Austen'],['Oscar Wilde','Oscar Wilde'],['Mary Shelley','Mary Shelley']],
  [['Which country is usually associated with the modern decorated indoor Christmas tree tradition?','Modern süslü Noel ağacı geleneği genellikle hangi ülkeyle ilişkilendirilir?'],['Germany','Almanya'],['Spain','İspanya'],['Greece','Yunanistan'],['Ireland','İrlanda']],
  [['How many sides does a typical snow crystal’s underlying symmetry have?','Tipik bir kar kristalinin simetrisi kaç kenarlıdır?'],['Six','Altı'],['Four','Dört'],['Eight','Sekiz'],['Ten','On']],
  [['What color are the berries of English holly typically?','İngiliz çobanpüskülünün meyveleri tipik olarak ne renktir?'],['Red','Kırmızı'],['Orange','Turuncu'],['Blue','Mavi'],['Purple','Mor']],
  [['What kind of object is a nutcracker normally?','Fındıkkıran normalde nasıl bir nesnedir?'],['A tool used to crack nuts','Yemiş kabuklarını kıran bir alet'],['A sweet almond cake','Tatlı bademli bir kek'],['A game with walnuts','Cevizle oynanan bir oyun'],['A town called Nuttingham','Nuttingham adlı bir şehir']],
  [['What is the name of the reindeer whose name comes just after Dasher in the famous 1823 poem?','1823 tarihli ünlü şiirde Dasher’dan hemen sonra adı geçen ren geyiği hangisidir?'],['Dancer','Dancer'],['Blitzen','Blitzen'],['Cupid','Cupid'],['Comet','Comet']],
  [['What does “Noël” mean in French in the phrase “Joyeux Noël”?','Fransızca “Joyeux Noël” ifadesindeki “Noël” ne anlama gelir?'],['Christmas','Noel'],['New Year','Yılbaşı'],['Snow','Kar'],['Winter','Kış']],
];
const GIFTS: [Word, number][] = [
  [['Invisible mittens','Görünmez eldivenler'],1], [['Broken candy cane','Kırık baston şeker'],2],
  [['Emergency cookie crumbs','Acil durum kurabiye kırıntıları'],2], [['Pocket paper crown','Cep boy kâğıt taç'],3],
  [['Mini mallard ornament','Ördek biçimli minik süs'],4], [['Mystery pine cone','Gizemli çam kozalağı'],4],
  [['Cozy socks','Sıcak tutan çoraplar'],5], [['Gingerbread toolbox','Zencefilli kurabiye takım kutusu'],5],
  [['Twin snow globes','İkiz kar küreleri'],6], [['Frosted cookie tin','Glazürlü kurabiye kutusu'],6],
  [['Midnight cocoa kit','Gece yarısı kakao seti'],7], [['Glow-in-the-dark star','Karanlıkta parlayan yıldız'],7],
  [['Marshmallow mountain','Marşmelov dağı'],8], [['Festive movie pass','Noel filmi bileti'],8],
  [['Aurora lantern','Kutup ışığı feneri'],9], [['North Pole golden ticket','Kuzey Kutbu altın bileti'],10],
  [['Tiny evergreen garden','Minik çam bahçesi'],5], [['Velvet scarf','Kadife atkı'],6],
  [['Snowy railway set','Karlı tren seti'],8], [['Midnight wish box','Gece yarısı dilek kutusu'],9],
  [['Single button in a big box','Kocaman kutuda tek düğme'],1], [['Reindeer repair kit','Ren geyiği tamir seti'],3],
  [['Festive puzzle','Noel yapbozu'],4], [['Golden cookie mold','Altın renkli kurabiye kalıbı'],6],
  [['Handmade ice palace','El yapımı buz sarayı'],10], [['Cocoa picnic basket','Kakao piknik sepeti'],9],
  [['Fluffy house slippers','Yumuşacık ev terlikleri'],7], [['Secret recipe book','Gizli tarif defteri'],8],
  [['A doorbell that carols','Noel şarkısı söyleyen kapı zili'],5], [['A box inside a box','Kutunun içinde başka bir kutu'],2],
  [['Holiday puppet theater','Noel kukla tiyatrosu'],9], [['Portable snowstorm','Taşınabilir kar fırtınası'],3],
];
const DILEMMAS: Word[] = [
  ['You secretly eat the cookies meant for Santa, then leave your own favorite snack instead.','Noel Baba’ya ayrılan kurabiyeleri gizlice yiyip yerine kendi en sevdiğin atıştırmalığı bırakıyorsun.'],
  ['You tidy the room by hiding every loose thing in one giant gift box.','Odadaki bütün dağınıklığı dev bir hediye kutusuna saklayarak odayı topluyorsun.'],
  ['You rewrap a gift so nicely that nobody wants to open it.','Bir hediyeyi o kadar güzel paketliyorsun ki kimse açmaya kıyamıyor.'],
  ['You win the last cookie but split it with the person who came second.','Son kurabiyeyi kazanıp ikinci gelen kişiyle bölüşüyorsun.'],
  ['You put a tiny hat on every family photo for the holidays.','Kutlama için bütün aile fotoğraflarına minik şapkalar takıyorsun.'],
  ['You hand out warm cocoa, but name each cup after an embarrassing dance.','Sıcak kakaoları dağıtıyorsun ama her bardağa komik bir dansın adını veriyorsun.'],
  ['You swap the usual music for a silent five-minute snow-watching break.','Her zamanki müzik yerine beş dakikalık sessizce kar izleme molası koyuyorsun.'],
  ['You use the good wrapping paper for your pet’s present first.','En güzel hediye kâğıdını önce evcil hayvanının hediyesine kullanıyorsun.'],
  ['You bring paper crowns and declare everyone the host for one minute.','Kâğıt taçlar getirip herkesi bir dakikalığına ev sahibi ilan ediyorsun.'],
  ['You draw a map to the gifts, but the first stop is a plate of snacks.','Hediyelere ulaşmak için harita çiziyorsun ama ilk durak atıştırmalık tabağı.'],
  ['You wear the loudest sweater and let the shyest guest pick the music.','En gösterişli kazağı giyip müziği en çekingen misafire seçtiriyorsun.'],
  ['You start opening gifts early because a handwritten note says “open now.”','El yazısıyla “hemen aç” yazan not yüzünden hediyeleri erken açmaya başlıyorsun.'],
  ['You suggest a no-phone meal, then use your phone to play the group countdown.','Telefonsuz yemek önerip sonra grup geri sayımını telefondan açıyorsun.'],
  ['You put the decorative star at the bottom so younger guests can reach it.','Küçük misafirler yetişebilsin diye yıldız süsünü ağacın altına takıyorsun.'],
  ['You quietly fix a crooked ribbon, then say an elf must have done it.','Eğri kurdeleyi sessizce düzeltip bir elfin yaptığını söylüyorsun.'],
  ['You add extra marshmallows to the smallest cup.','En küçük bardağa fazladan marşmelov koyuyorsun.'],
  ['You pack the prettiest leftover cookie for someone who couldn’t come.','Kalan en güzel kurabiyeyi gelemeyen biri için paketliyorsun.'],
  ['You make gift labels with riddles instead of names.','Hediye etiketlerine isim yerine bilmece yazıyorsun.'],
  ['You replace the tree topper with a handmade one nobody recognizes at first.','Ağacın tepesine, başta kimsenin ne olduğunu anlayamadığı el yapımı bir süs koyuyorsun.'],
  ['You invent an award for the person who quietly refilled the snack tray all night.','Gece boyunca atıştırmalık tepsisini sessizce dolduran kişiye bir ödül uyduruyorsun.'],
  ['You move the empty gift box first so you can present it with a dramatic speech.','Boş hediye kutusunu önce kaldırıp onu dramatik bir konuşmayla sunuyorsun.'],
  ['You hide tiny notes of encouragement under the dinner plates.','Yemek tabaklarının altına minik moral notları saklıyorsun.'],
  ['You wear a scarf indoors because it matches the wrapping paper.','Hediye kâğıdına uyuyor diye evin içinde atkıyla oturuyorsun.'],
  ['You make each guest a paper snowflake that matches their favorite hobby.','Her misafire en sevdiği hobiyi anlatan kâğıttan bir kar tanesi yapıyorsun.'],
];

export function seasonalShuffle<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  let s = (seed >>> 0) || 0x6a09e667;
  for (let i = copy.length - 1; i > 0; i--) {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    const j = (s >>> 0) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const ids = (n: number) => Array.from({length:n}, (_, i) => i);
const emptyScores = (n: number) => new Array<number>(n).fill(0);
const addScore = (scores: number[], i: number, by = 1) => scores.map((score, index) => score + (index === i ? by : 0));
const L = seasonText;
const read = (lang: string, word: Word) => L(lang, word[0], word[1]);

function SealedEnvelope() {
  const id = useId();
  const ref = (key: string) => `url(#${id}-${key})`;
  return <svg className="xmas-envelope" viewBox="0 0 350 188" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-paper`} x1="72" y1="25" x2="255" y2="164" gradientUnits="userSpaceOnUse">
        <stop stopColor="#a43f48"/><stop offset=".5" stopColor="#671e2c"/><stop offset="1" stopColor="#3e0c17"/>
      </linearGradient>
      <linearGradient id={`${id}-flap`} x1="175" y1="32" x2="175" y2="123" gradientUnits="userSpaceOnUse">
        <stop stopColor="#b95557"/><stop offset="1" stopColor="#691e2f"/>
      </linearGradient>
      <radialGradient id={`${id}-seal`} cx=".3" cy=".2" r=".9">
        <stop stopColor="#ffe3a7"/><stop offset=".5" stopColor="#d9a15d"/><stop offset="1" stopColor="#9d652f"/>
      </radialGradient>
      <pattern id={`${id}-grain`} width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0 2h1m2 3h1" stroke="#ffe2ab" opacity=".28" strokeWidth=".7"/>
        <path d="M4 2h1M2 0h1" stroke="#240810" opacity=".42" strokeWidth=".8"/>
      </pattern>
    </defs>
    <g stroke="#c4995e" strokeLinecap="round" opacity=".68">
      <path d="M24 154c11-26 29-46 51-58M22 145l-5-9m11 .4-3-16m9 7v-17m8 8 3-20m4 12 7-16m-34 54 20-1m-15-8 24-4m-16-5 25-11m-17 3 22-13m-12 3 15-13"/>
      <path d="M326 154c-11-26-29-46-51-58m53 49 5-9m-11 .4 3-16m-9 7v-17m-8 8-3-20m-4 12-7-16m34 54-20-1m15-8-24-4m16-5-25-11m17 3-22-13m12 3-15-13"/>
    </g>
    <g fill="#efc281">
      <path d="M28 45l2.3 6.7 6.7 2.3-6.7 2.3L28 63l-2.3-6.7-6.7-2.3 6.7-2.3L28 45ZM320 35l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5ZM310 73l1.4 3.6 3.6 1.4-3.6 1.4L310 83l-1.4-3.6-3.6-1.4 3.6-1.4 1.4-3.6Z"/>
      <circle cx="47" cy="27" r="1.3"/><circle cx="36" cy="81" r="1.1"/><circle cx="316" cy="105" r="1.5"/><circle cx="306" cy="54" r="1"/>
    </g>
    <ellipse cx="175" cy="163" rx="109" ry="12" fill="#1c1012" opacity=".44"/>
    <g transform="rotate(-5 175 92)">
      <rect x="65" y="34" width="220" height="124" rx="9" fill={ref('paper')} stroke="#d19465" strokeWidth="1.2"/>
      <rect x="65.6" y="34.6" width="218.8" height="122.8" rx="8.4" fill={ref('grain')} opacity=".62"/>
      <path d="m69 151 84-66m128 66-84-66" stroke="#e09270" strokeOpacity=".56" strokeWidth="1.2"/>
      <path d="M68 43c0-4 3-7 7-7h200c4 0 7 3 7 7l-93 71c-8 6-20 6-28 0L68 43Z" fill={ref('flap')} stroke="#d19465" strokeWidth="1.15"/>
      <path d="m75 46 90 67c6 4 13 4 19 0l90-67M77 144h30m136 0h29" stroke="#e5a475" opacity=".62" strokeWidth=".8"/>
      <path d="M83 56h26m-26 4h17m141-4h26m-17 4h17" stroke="#ffd59b" strokeOpacity=".38" strokeWidth=".8"/>
      <path d="M172 94q7-2 12 3 8 1 11 8 4 6 0 13-2 7-10 10-9 4-16-1-8-3-10-10-4-6 0-13 3-7 13-10Z" fill={ref('seal')} stroke="#f3c988" strokeWidth=".85"/>
      <circle cx="177.5" cy="111.5" r="13" stroke="#764122" strokeWidth="1"/>
      <path d="M177.5 101.5v20m-8.7-15 17.4 10m0-10-17.4 10m5.7-12 3 2.5 3-2.5m-6 14 3-2.5 3 2.5m-10-9 3 1.2-1 3m14-4-3 1.2 1 3" stroke="#744021" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
  </svg>;
}

function Pass({lang, name, next, vote = false, envelope = false, progress}: {lang:string;name:string;next:()=>void;vote?:boolean;envelope?:boolean;progress?:readonly [number,number]}) {
  return <div className={`season-card xmas-pass${envelope?' xmas-pass--envelope':''}`}>
    <div className="xmas-pass__header">
      <h2>{L(lang,'Pass the phone','Telefonu ver')}</h2>
      {progress && <span className="xmas-pass__step" dir="ltr">{progress[0]} <span>/</span> {progress[1]}</span>}
    </div>
    {envelope ? <div className="xmas-pass__scene">{vote ? <SealedEnvelope/> :
      <img className="xmas-pass__hero" src="./assets/christmas-imposter-hero.webp" alt="" width={900} height={600} decoding="async" />
    }</div> : <div className="xmas-pass__ornament" aria-hidden="true">
      <svg viewBox="0 0 42 42" fill="none"><path d="M21 8 23.6 18.4 34 21l-10.4 2.6L21 34l-2.6-10.4L8 21l10.4-2.6L21 8Z" stroke="currentColor" strokeWidth="1.25"/><circle cx="21" cy="21" r="17" stroke="currentColor" strokeDasharray="1 4" opacity=".53"/></svg>
    </div>}
    <p className="xmas-pass__recipient"><strong><bdi>{name}</bdi></strong> {vote ? L(lang,'votes in private.','gizlice oy verir.') : L(lang,'looks at the screen next.','şimdi ekrana bakar.')}</p>
    <button type="button" className="season-primary xmas-pass__button" onClick={next}>{L(lang,'Ready','Hazırım')}</button>
  </div>;
}
function ScoreButton({lang,finish}:{lang:string;finish:()=>void}) {
  return <button type="button" className="season-primary" onClick={finish}>{L(lang,'See final scores','Son puanları gör')}</button>;
}
function useWallTime(expires: number | null) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (expires === null) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 160);
    return () => clearInterval(timer);
  }, [expires]);
  return expires === null ? 0 : Math.max(0,Math.ceil((expires-Math.max(now,Date.now()))/1000));
}

export function imposterTally(votes: number[], total: number): number | null {
  if (!votes.length) return null;
  const counts = emptyScores(total);
  votes.forEach(v => { if (v >= 0 && v < total) counts[v]++; });
  const highest = Math.max(...counts);
  const top = counts.flatMap((v, i) => v === highest && v > 0 ? [i] : []);
  return top.length === 1 ? top[0] : null;
}
function Imposter({players,lang,seed,onFinish}: GamePanelProps) {
  const [phase, setPhase] = useState<'pass'|'role'|'clues'|'votepass'|'vote'|'guesspass'|'guess'|'result'>('pass');
  const [turn,setTurn] = useState(0);
  const [votes,setVotes] = useState<number[]>([]);
  const [guess,setGuess] = useState<number|null>(null);
  const spy = seasonalShuffle(ids(players.length), seed ^ 8563)[0];
  const words = seasonalShuffle(WORDS, seed).slice(0,4);
  const options = seasonalShuffle(ids(words.length),seed ^ 1214);
  const accused = imposterTally(votes,players.length);
  const caught = accused === spy;
  const wins = !caught || guess === 0;
  const scores = players.map((_,i)=> i===spy ? Number(wins) : Number(!wins));
  const move = (v: number) => {
    const nv = [...votes,v]; setVotes(nv);
    if (turn + 1 === players.length) {
      setPhase(imposterTally(nv, players.length) === spy ? 'guesspass' : 'result');
    } else {setTurn(turn+1); setPhase('votepass');}
  };
  return <div className="season-panel xmas-game xmas-game--imposter" data-phase={phase}>
    {phase==='pass' && <Pass lang={lang} name={players[turn]} envelope progress={[turn+1,players.length]} next={()=>setPhase('role')}/>}
    {phase==='role' && <div className="season-card xmas-role">
      <h2>{turn === spy ? L(lang,'You are the imposter','Sahte Noel Baba sensin') : read(lang,words[0])}</h2>
      <p>{turn===spy ? L(lang,'You don’t know the secret word. Blend in with a winter-themed clue.','Gizli kelimeyi bilmiyorsun. Kış temalı bir ipucuyla araya kaynaş.') : L(lang,'Remember the secret word. Don’t say it out loud.','Gizli kelimeyi aklında tut. Yüksek sesle söyleme.')}</p>
      <button type="button" className="season-primary" onClick={()=>{if(turn+1===players.length){setTurn(0);setPhase('clues');}else{setTurn(turn+1);setPhase('pass');}}}>{L(lang,'Hide and pass','Gizle ve telefonu ver')}</button>
    </div>}
    {phase==='clues' && <div className="season-card"><h2>{L(lang,'Clue circle','İpucu çemberi')}</h2><p>{L(lang,'Go in order. Say one clue each; never say the secret word. Then discuss who seemed to be guessing.','Sırayla birer ipucu söyleyin; gizli kelimeyi söylemeyin. Ardından kimin tahmin yürüttüğünü konuşun.')}</p><p>{players.join(' → ')}</p><button type="button" className="season-primary" onClick={()=>setPhase('votepass')}>{L(lang,'Start secret vote','Gizli oylamayı başlat')}</button></div>}
    {phase==='votepass' && <Pass lang={lang} name={players[turn]} vote envelope progress={[turn+1,players.length]} next={()=>setPhase('vote')}/>}
    {phase==='vote' && <><h2>{L(lang,'Who is the imposter?','Sahte Noel Baba kim?')}</h2><div className="season-actions">{players.map((name,i)=>i===turn ? null : <button key={i} type="button" className="season-choice" onClick={()=>move(i)}>{name}</button>)}</div></>}
    {phase==='guesspass' && <div className="season-card"><h2>{L(lang,'The group caught the imposter!','Grup sahte Noel Baba’yı yakaladı!')}</h2><p>{players[spy]} {L(lang,'gets one last guess at the word.','kelimeyi son bir kez tahmin edebilir.')}</p><button type="button" className="season-primary" onClick={()=>setPhase('guess')}>{L(lang,'Show possible words','Seçenekleri aç')}</button></div>}
    {phase==='guess' && <><h2>{L(lang,'Choose the secret word','Gizli kelimeyi seç')}</h2><div className="season-actions">{options.map(i=><button type="button" key={i} className="season-choice" onClick={()=>{setGuess(i);setPhase('result');}}>{read(lang,words[i])}</button>)}</div></>}
    {phase==='result' && <div className="season-card"><h2>{wins ? L(lang,'The imposter wins','Sahte Noel Baba kazandı') : L(lang,'The group wins','Grup kazandı')}</h2><p>{players[spy]} · {read(lang,words[0])}</p><p>{!caught ? accused===null?L(lang,'The vote was tied.','Oylama berabere bitti.'):L(lang,'The group accused the wrong person.','Grup yanlış kişiyi seçti.'):guess===0?L(lang,'The last guess was correct.','Son tahmin doğruydu.'):L(lang,'The final guess missed the word.','Son tahmin gizli kelimeyi bulamadı.')}</p><ScoreButton lang={lang} finish={()=>onFinish(scores)}/></div>}
  </div>;
}
function Charades({players,lang,seed,onFinish,teamMode}:GamePanelProps) {
  const [stage,setStage]=useState<'pass'|'preview'|'play'|'decision'|'end'>('pass');
  const [round,setRound]=useState(0);
  const [score,setScore]=useState(()=>emptyScores(players.length));
  const [expires,setExpires]=useState<number|null>(null);
  const remaining=useWallTime(expires);
  const rounds=players.length * 2;
  const deck=seasonalShuffle(CHARADES,seed);
  const actor=round % players.length;
  const prompt=deck[round % deck.length];
  const timeOut=stage==='play' && remaining===0;
  const next=(win:boolean)=>{
    if(win)setScore(addScore(score,actor));
    setExpires(null);
    if(round+1===rounds) setStage('end');
    else {setRound(round+1); setStage('pass');}
  };
  return <div className="season-panel xmas-game xmas-game--charades" data-phase={stage}>
    <p className="season-muted xmas-round" dir="ltr">{Math.min(round+1,rounds)} / {rounds}</p>
    {stage==='pass' && <Pass lang={lang} name={players[actor]} next={()=>setStage('preview')}/>}
    {stage==='preview' && <div className="season-card"><h2>{read(lang,prompt)}</h2><p>{L(lang,'Act it out without talking, mouthing, or making sound effects. After starting, hand the now-hidden clue screen to a designated timekeeper.','Konuşmadan, dudak oynatmadan ve ses çıkarmadan canlandır. Başlattıktan sonra telefonun ipucu artık görünmeyen ekranını süreyi tutacak kişiye ver.')}</p><button type="button" className="season-primary" onClick={()=>{setExpires(Date.now()+35000);setStage('play');}}>{L(lang,'Hide clue and start · 35s','İpucunu gizle ve başlat · 35 sn')}</button></div>}
    {stage==='play' && <div className="season-card xmas-charades-clock"><h2 className={timeOut?'xmas-clock-ended':'xmas-clock-digits'}>{timeOut ? L(lang,'Time is up','Süre doldu') : String(remaining)}</h2><p>{timeOut ? L(lang,'No point after time runs out.','Süre dolunca puan verilmez.'):teamMode ? L(lang,'Only the acting team guesses; the other team judges.','Yalnızca canlandıran takım tahmin eder; diğer takım süreyi ve cevabı değerlendirir.') : L(lang,'Everyone except the actor may guess.','Canlandıran dışında herkes tahmin edebilir.')}</p><button type="button" className="season-primary" onClick={()=>{if(timeOut || (expires!==null&&Date.now()>=expires))next(false);else{setExpires(null);setStage('decision');}}}>{timeOut ? L(lang,'Next turn','Sonraki sıra') : L(lang,'Stop and judge','Durdur ve değerlendir')}</button></div>}
    {stage==='decision' && <div className="season-card"><h2>{read(lang,prompt)}</h2><div className="season-actions"><button type="button" className="season-primary" onClick={()=>next(true)}>{L(lang,'Guessed in time +1','Süresinde bilindi +1')}</button><button type="button" className="season-secondary" onClick={()=>next(false)}>{L(lang,'Not guessed','Bilinmedi')}</button></div></div>}
    {stage==='end' && <ScoreButton lang={lang} finish={()=>onFinish(score)}/>}
  </div>;
}
function Trivia({players,lang,seed,onFinish}:GamePanelProps) {
  const [round,setRound]=useState(0);
  const [scores,setScores]=useState(()=>emptyScores(players.length));
  const [pick,setPick]=useState<number|null>(null);
  const [phase,setPhase]=useState<'pass'|'question'|'end'>('pass');
  const questions=seasonalShuffle(TRIVIA,seed);
  const total=players.length*Math.max(1,Math.min(3,Math.floor(questions.length/players.length)));
  const question=questions[round%questions.length];
  const player=round%players.length;
  const order=seasonalShuffle([1,2,3,4],seed ^ ((round+1)*41051));
  return <div className="season-panel xmas-game xmas-game--trivia" data-phase={phase}>
    <p className="season-muted xmas-round" dir="ltr">{Math.min(round+1,total)} / {total}</p>
    {phase==='pass' && <Pass lang={lang} name={players[player]} next={()=>setPhase('question')}/>}
    {phase==='question' && <div className="season-card">
      <p className="season-muted">{players[player]}</p><h2>{read(lang,question[0])}</h2><div className="season-actions">
        {order.map(i=><button type="button" key={i} disabled={pick!==null} className="season-choice" data-result={pick===null?undefined:i===1?'correct':pick===i?'wrong':undefined} aria-pressed={pick===i} onClick={()=>{setPick(i);if(i===1)setScores(addScore(scores,player));}}>{read(lang,question[i])}{pick!==null&&(i===1?' ✓':pick===i?' ×':'')}</button>)}
      </div>{pick!==null && <><p aria-live="polite">{pick===1 ? L(lang,'Correct! +1','Doğru! +1') : L(lang,'Correct answer: ','Doğru cevap: ')+read(lang,question[1])}</p>
        <button type="button" className="season-primary" onClick={()=>{if(round+1===total)setPhase('end');else{setRound(round+1);setPick(null);setPhase('pass');}}}>{L(lang,'Continue','Devam et')}</button></>}
    </div>}
    {phase==='end' && <ScoreButton lang={lang} finish={()=>onFinish(scores)}/>}
  </div>;
}

export const BINGO_LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export function completedBingoLines(marks: readonly number[]) {
  return BINGO_LINES.filter(line=>line.every(cell=>marks.includes(cell))).length;
}
export function makeChristmasBingoBoards(n: number, seed: number) {
  const deck=seasonalShuffle(ids(WORDS.length),seed ^ 1027);
  return ids(n).map(i=>seasonalShuffle(deck,seed ^ ((i+1)*73931)).slice(0,9));
}
function Bingo({players,lang,seed,onFinish}: GamePanelProps) {
  const [stage,setStage]=useState<'draw'|'pass'|'board'|'check'|'end'>('draw');
  const [index,setIndex]=useState(0);
  const [player,setPlayer]=useState(0);
  const [marks,setMarks]=useState<number[][]>(()=>players.map(()=>[]));
  const [leaders,setLeaders]=useState<number[]>([]);
  const order=seasonalShuffle(ids(WORDS.length),seed ^ 7038);
  const boards=makeChristmasBingoBoards(players.length,seed);
  const board=boards[player];
  const item=order[index];
  const called=new Set(order.slice(0,index+1));
  const available=board.some((x,i)=>called.has(x)&&!marks[player].includes(i));
  const passed=()=>{
    const updated=index===order.length-1 ? marks.map((m,i)=>i===player ? ids(9) : m) : marks;
    if(updated!==marks)setMarks(updated);
    if(player+1<players.length) { setPlayer(player+1);setStage('pass'); return; }
    const winners=updated.flatMap((m,i)=>completedBingoLines(m)>0?[i]:[]);
    if(winners.length || index===order.length-1) { setLeaders(winners);setStage('end'); }
    else setStage('check');
  };
  return <div className="season-panel xmas-game xmas-game--bingo" data-phase={stage}>
      <p className="season-muted xmas-round">{L(lang,'Draw','Çekiliş')} <bdi dir="ltr">{index+1} / {order.length}</bdi></p>
      {stage==='draw' && <div className="season-card"><h2>{read(lang,WORDS[item])}</h2><p>{L(lang,'Read the call aloud, then pass the phone around so everyone can mark their board.','Çekilen kelimeyi sesli söyle. Herkes kartını işaretlesin diye telefonu sırayla ver.')}</p><button type="button" className="season-primary" onClick={()=>{setPlayer(0);setStage('pass');}}>{L(lang,'Start marking','İşaretlemeye başla')}</button></div>}
      {stage==='pass' && <Pass lang={lang} name={players[player]} next={()=>setStage('board')}/>}
      {stage==='board' && <div className="season-card"><p className="season-muted">{players[player]}</p><h2>{read(lang,WORDS[item])}</h2>
        <div className="xmas-bingo-grid">
          {board.map((i,cell)=>{
            const marked=marks[player].includes(cell);
            return <button type="button" key={cell} className="season-choice" aria-pressed={marked} disabled={!called.has(i)||marked} onClick={()=>setMarks(m=>m.map((list,j)=>j===player?[...list,cell]:list))}>{marked?'✓ ':''}{read(lang,WORDS[i])}</button>;
          })}
        </div>
        <p>{available ? L(lang,'Tap any matching called squares still unmarked.','Eşleşen, henüz işaretlenmemiş karelere dokun.') : L(lang,'You’re all caught up.','Tüm eşleşmeler işaretli.')}</p>
        <button type="button" className="season-primary" disabled={available} onClick={passed}>{L(lang,'Hide my board','Kartımı gizle')}</button>
      </div>}
      {stage==='check' && <div className="season-card"><h2>{L(lang,'No bingo yet','Henüz bingo yok')}</h2><button type="button" className="season-primary" onClick={()=>{setIndex(index+1);setStage('draw');}}>{L(lang,'Draw next word','Sonraki kelimeyi çek')}</button></div>}
      {stage==='end' && <div className="season-card"><h2>{L(lang,'Bingo!','Bingo!')}</h2><p>{leaders.map(i=>players[i]).join(' · ')}</p><ScoreButton lang={lang} finish={()=>onFinish(players.map((_,i)=>leaders.includes(i)?1:0))}/></div>}
    </div>;
}

type HeldGift = {gift: number; steals:number};
type GiftState = {held:(HeldGift|null)[]; cursor:number};
export function takeOrStealGift(state:GiftState,deck:number[],turn:number,target:number|null): GiftState {
  if (state.held[turn]!==null || state.cursor>=deck.length || !Number.isInteger(turn) || turn<0 || turn>=state.held.length) return state;
  const victim=target===null?null:state.held[target];
  if(target!==null && (!victim||target===turn||victim.steals>=2)) return state;
  const box={gift:deck[state.cursor],steals:0};
  const held=[...state.held];
  held[turn]=victim ? {...victim,steals:victim.steals+1} : box;
  if(victim && target!==null) held[target]=box;
  return {held,cursor:state.cursor+1};
}
function GiftThief({players,lang,seed,onFinish}:GamePanelProps) {
  const [state,setState]=useState<GiftState>(()=>({held:players.map(()=>null),cursor:0}));
  const [turn,setTurn]=useState(0);
  const [news,setNews]=useState<{target:number|null;incoming:number;replacement:number|null}|null>(null);
  const [phase,setPhase]=useState<'pass'|'choose'|'news'|'end'>('pass');
  const deck=seasonalShuffle(ids(GIFTS.length),seed);
  const go=(target:number|null)=>{
    const updated=takeOrStealGift(state,deck,turn,target);
    if (updated===state) return;
    const incoming=updated.held[turn];
    if(!incoming) return;
    setState(updated);setNews({target,incoming:incoming.gift,replacement:target===null?null:updated.held[target]?.gift??null});
    setPhase('news');
  };
  const points=(item:HeldGift|null)=>item===null?0:GIFTS[item.gift][1];
  return <div className="season-panel xmas-game xmas-game--gift" data-phase={phase}><p className="season-muted xmas-round" dir="ltr">{turn+1} / {players.length}</p>
    {phase==='pass' && <Pass lang={lang} name={players[turn]} next={()=>setPhase('choose')}/>}
    {phase==='choose' && <div className="season-card"><h2>{L(lang,'Open or steal?','Aç mı, çal mı?')}</h2><p>{L(lang,'Open a mystery box or steal an opened gift. The person you steal from automatically opens the next box. Two steals locks a gift.','Gizemli kutuyu aç veya açılmış bir hediyeyi çal. Hediyesini aldığın kişi sıradaki kutuyu otomatik açar. İki kez çalınan hediye kilitlenir.')}</p>
      <div className="season-actions"><button type="button" className="season-primary" onClick={()=>go(null)}>{L(lang,'Open the next box','Sıradaki kutuyu aç')}</button>
        {state.held.map((v,i)=>v&&i!==turn?<button key={i} type="button" className="season-choice" disabled={v.steals>=2} onClick={()=>go(i)}>{players[i]} · {read(lang,GIFTS[v.gift][0])} · {points(v)} {v.steals>=2? L(lang,'· Locked','· Kilitli') : ''}</button>:null)}
      </div></div>}
    {phase==='news' && news && <div className="season-card"><h2>{read(lang,GIFTS[news.incoming][0])} · {GIFTS[news.incoming][1]}</h2><p>{players[turn]} {L(lang,'holds this gift now.','artık bu hediyeye sahip.')}</p>
      {news.target!==null&&news.replacement!==null&&<p>{players[news.target]} → {read(lang,GIFTS[news.replacement][0])} · {GIFTS[news.replacement][1]}</p>}
      <button type="button" className="season-primary" onClick={()=>{if(turn+1===players.length)setPhase('end');else{setTurn(turn+1);setPhase('pass');}}}>{L(lang,'Continue','Devam et')}</button></div>}
    {phase==='end' && <div className="season-card"><h2>{L(lang,'The final gifts','Son hediyeler')}</h2><ul>{players.map((name,i)=>{const gift=state.held[i];return <li key={i}>{name} · {gift ? read(lang,GIFTS[gift.gift][0]) : '—'} · {points(gift)}</li>;})}</ul><ScoreButton lang={lang} finish={()=>onFinish(state.held.map(points))}/></div>}
  </div>;
}
export function niceMajority(votes: boolean[]): boolean | null {
  const total=votes.filter(Boolean).length;
  return total*2===votes.length ? null : total*2>votes.length;
}
function NaughtyNice({players,lang,seed,onFinish}:GamePanelProps) {
  const [round,setRound]=useState(0);
  const [voter,setVoter]=useState(0);
  const [prediction,setPrediction]=useState<boolean|null>(null);
  const [votes,setVotes]=useState<boolean[]>([]);
  const [scores,setScores]=useState(()=>emptyScores(players.length));
  const [phase,setPhase]=useState<'predictPass'|'predict'|'votePass'|'vote'|'result'|'end'>('predictPass');
  const dilemmas=seasonalShuffle(DILEMMAS,seed);
  const predictor=round % players.length;
  const voters=players.map((_,i)=>i).filter(i=>i!==predictor);
  const total=players.length*Math.max(1,Math.min(2,Math.floor(dilemmas.length/players.length)));
  const scenario=dilemmas[round % dilemmas.length];
  const choices=[
    {value:false,text:L(lang,'Naughty','Yaramaz')},
    {value:true,text:L(lang,'Nice','Uslu')},
  ];
  const predict=(val:boolean)=>{setPrediction(val);setPhase('votePass');};
  const vote=(val:boolean)=>{
    const updated=[...votes,val];setVotes(updated);
    if(voter+1===voters.length){
      const majority=niceMajority(updated);
      if(majority!==null&&majority===prediction)setScores(addScore(scores,predictor));
      setPhase('result');
    } else {setVoter(voter+1);setPhase('votePass');}
  };
  const majority=niceMajority(votes);
  return <div className="season-panel xmas-game xmas-game--verdict" data-phase={phase}><p className="season-muted xmas-round" dir="ltr">{Math.min(round+1,total)} / {total}</p>
    {phase==='predictPass' && <Pass lang={lang} name={players[predictor]} next={()=>setPhase('predict')}/>}
    {(phase==='predict'||phase==='vote') && <div className="season-card"><p className="season-muted">{phase==='predict'?L(lang,'Privately predict the group’s verdict.','Grubun kararını gizlice tahmin et.'):L(lang,'Give your verdict in private.','Kararını gizlice ver.')}</p><h2>{read(lang,scenario)}</h2>
      <div className="season-actions">{choices.map(c=><button type="button" key={c.text} className="season-choice" onClick={()=>phase==='predict'?predict(c.value):vote(c.value)}>{c.text}</button>)}</div></div>}
    {phase==='votePass' && <Pass lang={lang} name={players[voters[voter]]} vote next={()=>setPhase('vote')}/>}
    {phase==='result' && <div className="season-card"><h2>{majority===null ? L(lang,'Split vote','Oylar eşit') : choices.find(c=>c.value===majority)?.text}</h2><p>{L(lang,'Nice','Uslu')} {votes.filter(Boolean).length} · {L(lang,'Naughty','Yaramaz')} {votes.filter(x=>!x).length}</p><p>{players[predictor]}: {choices.find(c=>c.value===prediction)?.text} {majority!==null&&majority===prediction ? '+1' : '· 0'}</p><button type="button" className="season-primary" onClick={()=>{if(round+1===total)setPhase('end');else{setRound(round+1);setPrediction(null);setVoter(0);setVotes([]);setPhase('predictPass');}}}>{L(lang,'Continue','Devam et')}</button></div>}
    {phase==='end' && <ScoreButton lang={lang} finish={()=>onFinish(scores)}/>}
  </div>;
}

const components = {'santa-imposter': Imposter, 'christmas-charades':Charades, 'christmas-trivia':Trivia, 'christmas-bingo':Bingo, 'gift-thief':GiftThief, 'naughty-nice':NaughtyNice};
export const CHRISTMAS_GAME_IDS = Object.keys(components) as (keyof typeof components)[];
export const christmasPoolSizes = {wordBank:WORDS.length,charades:CHARADES.length,trivia:TRIVIA.length,gifts:GIFTS.length,dilemmas:DILEMMAS.length};
export function ChristmasGames(props:GamePanelProps) {
  const Play=components[props.id as keyof typeof components];
  return Play ? <Play key={props.id+':'+props.seed} {...props}/> : null;
}
