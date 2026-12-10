import { seasonSeconds, seasonText } from './l10n';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Clock3, Gift, LockKeyhole, Snowflake, Sparkles, X } from 'lucide-react';
import type { GamePanelProps } from './types';
import { createPortal } from 'react-dom';
import { headsInstructions, headsPoolSize, makeHeadsDeck } from './heads-words';

type Copy = readonly [string, string];
const L = (p: Copy, lang: string) => seasonText(lang,p[0],p[1]);

const choices: readonly [Copy, Copy][] = [
  [['Host a party in a snow globe','Kar küresinin içinde parti vermek'],['Host a party on the moon','Ay’da parti vermek']],
  [['All gifts come with a riddle','Her hediye bir bilmeceyle gelsin'],['All gifts come with a song','Her hediye bir şarkıyla gelsin']],
  [['Decorate a tree with photos','Ağacı fotoğraflarla süslemek'],['Decorate it with handwritten wishes','Ağacı el yazısı dileklerle süslemek']],
  [['A perfect snow day','Kusursuz bir kar günü'],['A perfect fireplace night','Kusursuz bir şömine gecesi']],
  [['Give everyone a handmade gift','Herkese el yapımı hediye vermek'],['Give everyone a shared outing','Herkese birlikte yapılacak bir gezi hediye etmek']],
  [['A room that always smells of cinnamon','Hep tarçın kokan bir oda'],['A window that always looks snowy','Her zaman karlı görünen bir pencere']],
  [['Keep your own surprise all night','Kendi sürprizini gece boyu saklamak'],['Guess everyone else’s surprise','Herkesin sürprizini tahmin etmek']],
  [['A silent midnight fireworks show','Gece yarısı sessiz havai fişek gösterisi'],['A midnight chorus by friends','Gece yarısı arkadaş korosu']],
  [['Run the music for the whole party','Gece boyunca müzikleri seçmek'],['Choose the menu for the whole party','Gece boyunca menüyü seçmek']],
  [['Open a note from your future self','Gelecekteki kendinden bir not açmak'],['Send a note to your past self','Geçmişteki kendine bir not göndermek']],
  [['Wear mismatched festive socks for a week','Bir hafta farklı desenlerde bayram çorabı giymek'],['Wear a tiny Santa hat for a day','Bir gün minicik Noel şapkası takmak']],
  [['A snowman that tells jokes','Fıkra anlatan bir kardan adam'],['A reindeer that gives directions','Yol tarifi veren bir ren geyiği']],
  [['Never untangle fairy lights again','Bir daha hiç ışık zinciri çözmemek'],['Always wrap gifts perfectly','Her hediyeyi kusursuz paketlemek']],
  [['Choose a new tradition with the group','Grupla yeni bir gelenek seçmek'],['Bring back a tradition everyone forgot','Herkesin unuttuğu bir geleneği geri getirmek']],
  [['Play one game all night','Gece boyu aynı oyunu oynamak'],['Switch games every ten minutes','Her on dakikada bir oyun değiştirmek']],
  [['Hot chocolate for everyone','Herkese sıcak çikolata'],['A dessert buffet','Tatlı büfesi']],
];

const likely: readonly Copy[] = [
  ['Who would make a spreadsheet for a gift swap?','Hediye takası için kim tablo hazırlar?'],
  ['Who would make up a new holiday tradition on the spot?','O anda yeni bir yılbaşı geleneği uyduracak kişi kim?'],
  ['Who could wrap a football without giving away its shape?','Bir futbol topunu şeklini belli etmeden kim paketler?'],
  ['Who would name every decoration on the tree?','Ağaçtaki her süse kim isim takar?'],
  ['Who would get everyone singing first?','Herkesi ilk kim şarkı söylemeye başlatır?'],
  ['Who would volunteer to untangle the lights?','Dolaşmış ışık zincirini çözmeye ilk kim gönüllü olur?'],
  ['Who would catch the best candid photo?','En iyi doğal an fotoğrafını kim yakalar?'],
  ['Who would remember the exact countdown time without a clock?','Saate bakmadan geri sayımın tam zamanını kim tutturur?'],
  ['Who would keep a surprise secret the longest?','Sürprizi en uzun süre kim saklar?'],
  ['Who could turn leftovers into the best late-night snack?','Artan yemeklerden en iyi gece atıştırmalığını kim çıkarır?'],
  ['Who would make friends with a snowman?','Kardan adamla kim arkadaş olur?'],
  ['Who would get the whole room into one photo?','Odadaki herkesi tek fotoğrafa kim sığdırır?'],
  ['Who could host a game show with nothing but a spoon?','Elinde sadece kaşıkla kim yarışma programı sunabilir?'],
  ['Who would pick a song that made everyone dance?','Herkesi dans ettirecek şarkıyı kim seçer?'],
  ['Who would give the funniest midnight toast?','Gece yarısı en komik kutlama konuşmasını kim yapar?'],
  ['Who would already have an idea for next year’s party?','Gelecek yılın partisi için kimin şimdiden bir fikri vardır?'],
];

const never: readonly Copy[] = [
  ['I’ve never secretly opened a gift early.','Hiç gizlice erkenden hediye açmadım.'],
  ['I’ve never wrapped a gift using a cereal box.','Hiç bir hediyeyi gevrek kutusuyla paketlemedim.'],
  ['I’ve never accidentally left the price tag on a present.','Hiç bir hediyenin üstünde yanlışlıkla fiyat etiketi bırakmadım.'],
  ['I’ve never changed the lyrics of a holiday song on purpose.','Hiç bir yılbaşı şarkısının sözlerini bilerek değiştirmedim.'],
  ['I’ve never dozed off before a countdown.','Hiç geri sayım başlamadan uyuklamadım.'],
  ['I’ve never named a snowman.','Hiç kardan adama isim vermedim.'],
  ['I’ve never made pancakes as a late-night snack.','Gece atıştırmalığı olarak hiç pankek yapmadım.'],
  ['I’ve never worn festive socks out of season.','Hiç yılbaşı desenli çorapları başka bir mevsimde giymedim.'],
  ['I’ve never repeated a board game just to get a rematch.','Sırf rövanş için bir kutu oyununu tekrar oynamadım.'],
  ['I’ve never wrapped a box inside another box as a prank.','Şaka olsun diye hiç bir kutuyu başka bir kutunun içine paketlemedim.'],
  ['I’ve never watched the same holiday film twice in one week.','Hiç aynı yılbaşı filmini bir haftada iki kez izlemedim.'],
  ['I’ve never made a snowflake out of a paper napkin.','Hiç kâğıt peçeteden kar tanesi yapmadım.'],
  ['I’ve never changed the party playlist halfway through a song.','Hiç partide şarkının ortasında çalma listesini değiştirmedim.'],
  ['I’ve never found a forgotten decoration months later.','Hiç aylar sonra unutulmuş bir yılbaşı süsü bulmadım.'],
  ['I’ve never been in a group photo with everyone looking at the wrong camera.','Hiç herkesin yanlış kameraya baktığı bir grup fotoğrafında yer almadım.'],
  ['I’ve never celebrated midnight in my pajamas.','Hiç pijamayla gece yarısı kutlaması yapmadım.'],
];

const truth: readonly Copy[] = [
  ['What tiny moment would you save from this year?','Bu yıldan hangi küçük anı saklardın?'],
  ['What’s a harmless holiday opinion your friends might disagree with?','Arkadaşlarının katılmayabileceği zararsız bir yılbaşı fikrin ne?'],
  ['What would your ideal party have right by the door?','Hayalindeki partinin girişinde ne olurdu?'],
  ['What everyday sound makes you think of winter?','Hangi gündelik ses sana kışı anımsatıyor?'],
  ['Which fictional character would make the best party guest?','En iyi parti konuğu hangi kurgu karakter olurdu?'],
  ['What is the funniest gift you could enjoy getting?','Almaktan keyif alacağın en komik hediye ne olurdu?'],
  ['What ordinary thing would you celebrate with its own holiday?','Hangi sıradan şeyin kendine ait bir bayramı olmalı?'],
  ['What food belongs at every party, in your opinion?','Sence her partide hangi yiyecek olmalı?'],
  ['Which song should play over the closing credits of this year?','Bu yılın kapanış jeneriğinde hangi şarkı çalmalı?'],
  ['What’s one old game you’d happily play again?','Hangi eski oyunu tekrar keyifle oynarsın?'],
  ['What new tradition would you try just once?','Bir kereliğine hangi yeni geleneği denersin?'],
  ['Describe tonight in three words.','Bu geceyi üç kelimeyle anlat.'],
];
const dare: readonly Copy[] = [
  ['Give a five-second weather report for inside the room.','Odanın içi için beş saniyelik hava durumu sun.'],
  ['Advertise an imaginary pair of socks as a luxury item.','Hayalî bir çift çorabı lüks ürün gibi tanıt.'],
  ['Perform a silent countdown from five using only facial expressions.','Yalnızca mimiklerinle beşten geriye sessizce say.'],
  ['Pretend to be an elf reviewing a sofa.','Bir kanepeyi değerlendiren Noel elfi gibi davran.'],
  ['Make a sound effect for an imaginary snowflake landing.','Hayalî bir kar tanesinin konması için ses efekti yap.'],
  ['Invent a five-word slogan for this gathering.','Bu buluşma için beş kelimelik bir slogan uydur.'],
  ['Describe wrapping a gift like a sports commentator.','Hediye paketlemeyi spor spikeri gibi anlat.'],
  ['Give an acceptance speech for winning Best Napkin.','En İyi Peçete ödülünü kazanmış gibi teşekkür konuşması yap.'],
  ['Use your hands to mime a holiday film title.','Bir yılbaşı filmi adını ellerinle sessizce anlat.'],
  ['Explain hot chocolate to an imaginary alien in one sentence.','Sıcak çikolatayı hayalî bir uzaylıya tek cümleyle açıkla.'],
  ['Say “happy new year” in the voice of a sleepy snowman.','“Mutlu yıllar”ı uykulu bir kardan adam gibi söyle.'],
  ['Narrate an invisible gingerbread person sneaking across the table.','Masada gizlice ilerleyen görünmez kurabiye adamı anlat.'],
];

const five: readonly Copy[] = [
  ['Name three things that sparkle.','Parıldayan üç şey söyle.'],
  ['Name three foods you can decorate.','Süsleyebileceğin üç yiyecek söyle.'],
  ['Name three gifts that fit in a pocket.','Cebe sığacak üç hediye söyle.'],
  ['Name three colors you might see on a tree.','Yılbaşı ağacında görebileceğin üç renk söyle.'],
  ['Name three things you can tie with ribbon.','Kurdeleyle bağlayabileceğin üç şey söyle.'],
  ['Name three ways to warm your hands.','Ellerini ısıtmanın üç yolunu söyle.'],
  ['Name three round snacks.','Yuvarlak üç atıştırmalık söyle.'],
  ['Name three animals with antlers or horns.','Boynuzlu üç hayvan söyle.'],
  ['Name three things you can do without talking at a party.','Bir partide konuşmadan yapabileceğin üç şey söyle.'],
  ['Name three sounds you hear in a kitchen.','Mutfakta duyduğun üç ses söyle.'],
  ['Name three objects that are usually red.','Genellikle kırmızı olan üç nesne söyle.'],
  ['Name three drinks served hot.','Sıcak servis edilen üç içecek söyle.'],
  ['Name three ways to greet a guest.','Bir misafiri karşılamanın üç yolunu söyle.'],
  ['Name three items made of paper.','Kâğıttan yapılan üç eşya söyle.'],
  ['Name three things you could photograph at a party.','Partide fotoğrafını çekebileceğin üç şey söyle.'],
  ['Name three activities that are fun in the snow.','Karda eğlenceli olan üç etkinlik söyle.'],
];

export const taboo: readonly [Copy, Copy, Copy, Copy][] = [
  [['Snowman','Kardan adam'],['Carrot','Havuç'],['Snow','Kar'],['Melt','Erimek']],
  [['Sleigh','Kızak'],['Santa','Noel Baba'],['Snow','Kar'],['Reindeer','Ren geyiği']],
  [['Gingerbread','Zencefilli kurabiye'],['Cookie','Kurabiye'],['Spice','Baharat'],['House','Ev']],
  [['Fireplace','Şömine'],['Warm','Sıcak'],['Flame','Alev'],['Chimney','Baca']],
  [['Confetti','Konfeti'],['Paper','Kâğıt'],['Throw','Fırlatmak'],['Party','Parti']],
  [['Midnight','Gece yarısı'],['Twelve','On iki'],['Clock','Saat'],['Dark','Karanlık']],
  [['Gift wrap','Hediye paketi'],['Paper','Kâğıt'],['Bow','Fiyonk'],['Tape','Bant']],
  [['Cinnamon','Tarçın'],['Spice','Baharat'],['Stick','Çubuk'],['Sweet','Tatlı']],
  [['Snowflake','Kar tanesi'],['Cold','Soğuk'],['White','Beyaz'],['Crystal','Kristal']],
  [['Holiday sweater','Yılbaşı kazağı'],['Knit','Örgü'],['Wear','Giymek'],['Ugly','Çirkin']],
  [['Advent calendar','Noel geri sayım takvimi'],['Days','Günler'],['Door','Kapı'],['Chocolate','Çikolata']],
  [['Wreath','Kapı çelengi'],['Circle','Halka'],['Door','Kapı'],['Green','Yeşil']],
  [['Star','Yıldız'],['Sky','Gökyüzü'],['Shine','Parlamak'],['Top','Tepe']],
  [['Snow globe','Kar küresi'],['Glass','Cam'],['Shake','Sallamak'],['Water','Su']],
  [['Scarf','Atkı'],['Neck','Boyun'],['Winter','Kış'],['Wrap','Sarmak']],
  [['Countdown','Geri sayım'],['Numbers','Sayılar'],['Ten','On'],['Zero','Sıfır']],
  [['Chimney','Baca'],['Roof','Çatı'],['Smoke','Duman'],['Brick','Tuğla']],
  [['Icicle','Buz saçağı'],['Hang','Sarkmak'],['Ice','Buz'],['Drip','Damlamak']],
  [['Stocking','Noel çorabı'],['Foot','Ayak'],['Fireplace','Şömine'],['Gift','Hediye']],
  [['Fairy lights','Işık zinciri'],['Tree','Ağaç'],['String','İp'],['Glow','Parlamak']],
  [['Mittens','Tek parmaklı eldiven'],['Hand','El'],['Fingers','Parmaklar'],['Cold','Soğuk']],
  [['Holiday card','Yılbaşı kartı'],['Envelope','Zarf'],['Greeting','Tebrik'],['Message','Mesaj']],
  [['Sparklers','Maytap'],['Bright','Parlak'],['Stick','Çubuk'],['Fire','Ateş']],
  [['Reindeer','Ren geyiği'],['Antlers','Boynuz'],['Sleigh','Kızak'],['Santa','Noel Baba']],
];

export const socialPoolSizes = {
  'would-you-rather': choices.length, 'most-likely-to': likely.length,
  'never-have-i-ever': never.length, 'truth-or-dare-party': truth.length + dare.length,
  'five-second-challenge': five.length, 'christmas-taboo': taboo.length, 'heads-up': headsPoolSize,
};

export function socialShuffle<T>(deck: readonly T[], seed: number): T[] {
  let a = (Number.isFinite(seed) ? seed : 1) >>> 0 || 1;
  const out = [...deck];
  for (let i = out.length - 1; i > 0; i--) {
    a ^= a << 13; a ^= a >>> 17; a ^= a << 5;
    const j = (a >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function socialTally(votes: (number | null)[], options: number): number[] {
  return votes.reduce<number[]>((counts, v) => {
    if (v !== null && Number.isInteger(v) && v >= 0 && v < options) counts[v]++;
    return counts;
  }, Array.from({ length: options }, () => 0));
}

export function socialScore(scores: readonly number[], player: number, delta: number): number[] {
  return scores.map((x, i) => i === player ? Math.max(0, x + delta) : x);
}

export function socialSeconds(deadline: number | null, now: number) {
  return deadline === null ? 0 : Math.max(0, Math.ceil((deadline - now) / 1000));
}

function useClock() {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (deadline === null) return;
    const tick = () => setNow(Date.now());
    const timer = window.setInterval(tick, 80);
    document.addEventListener('visibilitychange', tick);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, [deadline]);
  return {
    remaining: socialSeconds(deadline, now),
    running: deadline !== null,
    active: () => deadline !== null && deadline > Date.now(),
    start: (seconds: number) => { const time = Date.now(); setNow(time); setDeadline(time + 1000 * seconds); },
    reset: () => setDeadline(null),
  };
}

function Action({ children, onClick, main, disabled }: {
  children: string; onClick: () => void; main?: boolean; disabled?: boolean;
}) {
  return <button type="button" className={main ? 'season-primary' : 'season-secondary'} onClick={onClick} disabled={disabled}>{children}</button>;
}

/** Use the localized clue's length, including wider CJK glyphs, to keep it legible at party distance. */
export function socialClueScale(clue: string): 'big' | 'regular' | 'long' {
  const measured = (label: string) => Array.from(label).reduce(
    (width, symbol) => width + (/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]$/u.test(symbol) ? 1.7 : 1),
    0,
  );
  const lengths = clue.trim().split(/\s+/u).map(measured);
  const longest = Math.max(0, ...lengths);
  if (measured(clue) > 33 || longest > 16) return 'long';
  if (measured(clue) > 15 || longest > 11) return 'regular';
  return 'big';
}

function SocialTurn({ tag, name }: { tag: string; name?: string }) {
  return <header className="season-social-turn">
    <Snowflake size={19} aria-hidden="true" />
    <span className="season-social-step">{tag}</span>
    {name && <span className="season-social-player" dir="auto">{name}</span>}
  </header>;
}

function SocialClock({ value, lang }: { value: number; lang: string }) {
  return <div role="timer" className="season-social-clock" data-urgent={value < 6}>
    <Clock3 size={20} aria-hidden="true" />{seasonSeconds(lang, value)}
  </div>;
}

function VoteGame({ id, players, lang, seed, onFinish }: GamePanelProps) {
  const t = (en: string, tur: string) => L([en, tur], lang);
  const [order] = useState(() => socialShuffle(Array.from({length: 16}, (_, i) => i), seed));
  const [round, setRound] = useState(0);
  const [votes, setVotes] = useState<(number | null)[]>([]);
  const [privateView, setPrivateView] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const idx = order[round];
  const isDilemma = id === 'would-you-rather';
  const isLikely = id === 'most-likely-to';
  const totalRounds = 5;
  const complete = votes.length === players.length;
  const options = isDilemma ? choices[idx].map(copy => L(copy, lang)) : isLikely ? players :
    [t('I have','Yaptım'), t('I haven’t','Yapmadım')];
  const prompt = isDilemma ? t('Which would you rather choose?', 'Hangisini tercih ederdin?') : L((isLikely ? likely : never)[idx], lang);
  const vote = (selection: number | null) => {
    setPrivateView(false);
    setVotes(previous => [...previous, selection]);
  };
  return <div className="season-panel season-social season-social-vote">
    <SocialTurn tag={`${t('Round','Tur')} ${round + 1}/${totalRounds}`} />
    <div className="season-social-feature"><h3>{prompt}</h3></div>
    {!complete && !privateView && <div className="season-card season-social-handoff">
      <LockKeyhole size={20} aria-hidden="true" />
      <p>{t('Pass the phone to','Telefonu ver:')} <strong>{players[votes.length]}</strong></p>
      <p>{t('The game only reveals group totals, not individual votes.','Oyun kişi bazında oyları değil, yalnızca grubun toplamını gösterir.')}</p>
      <Action main onClick={() => setPrivateView(true)}>{t('Show my choices','Seçeneklerimi göster')}</Action>
    </div>}
    {!complete && privateView && <>
      <div className="season-actions season-social-choices">{options.map((option, optionIndex) =>
        <button type="button" className="season-choice" key={optionIndex} onClick={() => vote(optionIndex)}><span dir="auto">{option}</span><ChevronRight size={18} aria-hidden="true" /></button>
      )}</div>
      <Action onClick={() => vote(null)}>{t('Pass privately','Gizlice pas geç')}</Action>
    </>}
    {complete && !revealed && <Action main onClick={() => setRevealed(true)}>{t('Reveal group result','Grup sonucunu aç')}</Action>}
    {revealed && <>
      <ol className="season-card season-social-ballots">
        {socialTally(votes, options.length).map((n, i) => <li key={i}><span dir="auto">{options[i]}</span><strong>{n}</strong></li>)}
      </ol>
      {votes.every(v => v === null) && <p>{t('Everyone passed this round.','Bu turu herkes pas geçti.')}</p>}
      <Action main onClick={() => {
        if (round + 1 === totalRounds) return onFinish(players.map(() => 0));
        setRound(round + 1); setVotes([]); setRevealed(false);
      }}>{round + 1 === totalRounds ? t('Finish','Bitir') : t('Next round','Sonraki tur')}</Action>
    </>}
  </div>;
}

function TruthOrDare({ players, lang, seed, onFinish }: GamePanelProps) {
  const t = (en: string, tur: string) => L([en, tur], lang);
  const [deck] = useState(() => [socialShuffle(truth, seed), socialShuffle(dare, seed + 19)] as const);
  const [turn, setTurn] = useState(0);
  const [selection, setSelection] = useState<0 | 1 | null>(null);
  const [draws, setDraws] = useState([0, 0]);
  const [card, setCard] = useState<Copy | null>(null);
  const total = Math.min(24, players.length * 2);
  const choose = (pick: 0 | 1) => {
    setSelection(pick);
    setCard(deck[pick][draws[pick] % deck[pick].length]);
    setDraws(old => old.map((v, i) => i === pick ? v + 1 : v));
  };
  const advance = () => {
    if (turn + 1 === total) return onFinish(players.map(() => 0));
    setTurn(turn + 1); setSelection(null); setCard(null);
  };
  return <div className="season-panel season-social season-social-truth">
    <SocialTurn tag={`${t('Turn','Sıra')} ${turn + 1}/${total}`} name={players[turn % players.length]} />
    <p className="season-muted">{t('Always optional. No answers are recorded.','Her kart isteğe bağlıdır. Cevaplar kaydedilmez.')}</p>
    {selection === null ? <div className="season-actions">
      <Action main onClick={() => choose(0)}>{t('Truth','Doğruluk')}</Action>
      <Action main onClick={() => choose(1)}>{t('Dare','Cesaret')}</Action>
    </div> : <>
      <div className="season-social-feature"><Sparkles size={24} aria-hidden="true" /><h3>{card && L(card, lang)}</h3></div>
      <div className="season-actions">
        <Action main onClick={advance}>{t('Done','Tamamladım')}</Action>
        <Action onClick={() => choose(selection === 0 ? 1 : 0)}>{selection === 0 ? t('Switch to dare','Cesarete geç') : t('Switch to truth','Doğruluğa geç')}</Action>
      </div>
    </>}
    <Action onClick={advance}>{t('Pass without explaining','Açıklama yapmadan pas geç')}</Action>
  </div>;
}

function FiveSeconds({ players, lang, seed, onFinish }: GamePanelProps) {
  const t = (en: string, tur: string) => L([en, tur], lang);
  const [deck] = useState(() => socialShuffle(five, seed));
  const [turn, setTurn] = useState(0);
  const [scores, setScores] = useState(() => players.map(() => 0));
  const clock = useClock();
  const active = turn % players.length;
  const total = players.length * 2;
  const submitted = useRef(false);
  const advance = (didIt: boolean) => {
    if (!clock.running || clock.active() || submitted.current) return;
    submitted.current = true;
    const next = socialScore(scores, active, Number(didIt));
    if (turn + 1 === total) return onFinish(next);
    setScores(next); clock.reset(); setTurn(turn + 1);
  };
  return <div className="season-panel season-social season-social-five">
    <SocialTurn tag={`${t('Turn','Sıra')} ${turn + 1}/${total}`} name={players[active]} />
    {clock.running ? <>
      <div className="season-social-feature"><SocialClock value={clock.remaining} lang={lang}/><h3>{L(deck[turn % deck.length], lang)}</h3></div>
      {!clock.remaining && <>
        <p>{t('Group: did all three distinct answers arrive before time ran out?','Grup karar versin: Üç farklı cevap süre dolmadan söylendi mi?')}</p>
        <div className="season-actions">
          <Action main onClick={() => advance(true)}>{t('All three in time','Üçü de süre içinde')}</Action>
          <Action onClick={() => advance(false)}>{t('Not this time','Bu kez olmadı')}</Action>
        </div>
      </>}
    </> : <>
      <p>{t('Name three valid answers aloud before the five-second timer ends. The group judges.','Beş saniye dolmadan üç geçerli cevabı sesli söyle. Kararı grup verir.')}</p>
      <Action main onClick={() => { submitted.current = false; clock.start(5); }}>{t('Reveal and start 5 seconds','Kartı aç ve beş saniyeyi başlat')}</Action>
    </>}
  </div>;
}

function TimedTaboo({ players, lang, seed, onFinish, teamMode }: GamePanelProps) {
  const t = (en: string, tur: string) => L([en, tur], lang);
  const [deck] = useState(() => socialShuffle(taboo, seed));
  const [turn, setTurn] = useState(0);
  const [card, setCard] = useState(0);
  const [used, setUsed] = useState(0);
  const [scores, setScores] = useState(() => players.map(() => 0));
  const clock = useClock();
  const holder = turn % players.length;
  const row = deck[card % deck.length];
  const done = clock.running && (!clock.remaining || used >= deck.length);
  const live = clock.running && !done;
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Bring just the play surface into view on short landscape screens, not on every clue change.
    if (live && window.matchMedia?.('(orientation: landscape) and (max-height: 500px)').matches) {
      stage.current?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
    }
  }, [live]);
  const apply = (delta: number) => {
    if (!clock.active() || used >= deck.length) return;
    setScores(previous => socialScore(previous, holder, delta));
    setCard(old => old + 1); setUsed(old => old + 1);
  };
  return <div className={`season-panel season-social season-word season-word-taboo${live ? ' season-word-live' : ''}`}>
    <SocialTurn tag={`${t('Turn','Sıra')} ${turn + 1}/${players.length}`} name={players[holder]} />
    {!clock.running && <div className="season-social-ready">
      <Gift size={34} aria-hidden="true" />
      <p>{teamMode ? t('Only the active team guesses. The other team taps the result and checks banned words.', 'Yalnızca sıradaki takım tahmin eder. Diğer takım sonucu işaretler ve yasak kelimeleri denetler.') : t('Pass the phone to the clue-giver. Give verbal clues without the listed words; a correct guess earns a point and a slip costs a point.','Telefonu anlatıcıya verin. Yasaklı kelimeleri kullanmadan ipucu verin; doğru tahmin puan kazandırır, yasaklı kelime puan götürür.')}</p>
      <Action main onClick={() => clock.start(45)}>{t('Start 45 seconds','45 saniyeyi başlat')}</Action>
    </div>}
    {live && <div className="season-word-stage" ref={stage}>
      <div className="season-word-controls">
        <Snowflake size={20} aria-hidden="true" className="season-word-flake" />
        <SocialClock value={clock.remaining} lang={lang} />
        <span className="season-word-counter" dir="ltr">{Math.min(used + 1, deck.length)}/{deck.length}</span>
      </div>
      <div className="season-word-face">
        <div className="season-word-face-inner">
          <h3 key={card} className="season-word-clue" data-scale={socialClueScale(L(row[0], lang))} dir="auto">{L(row[0], lang)}</h3>
          <section className="season-word-banned">
            <p>{t('Do not say','Söyleme')}</p>
            <ul>{row.slice(1).map(word => <li key={word[0]}>{L(word, lang)}</li>)}</ul>
          </section>
        </div>
      </div>
      <div className="season-word-actions">
        <button type="button" className="season-primary" onClick={() => apply(1)}><Check size={23} aria-hidden="true" />{t('Guessed','Bilindi')}</button>
        <button type="button" className="season-secondary season-word-penalty" onClick={() => apply(-1)}><X size={20} aria-hidden="true" />{t('Forbidden word −1','Yasak kelime −1')}</button>
        <button type="button" className="season-secondary" onClick={() => apply(0)}><ChevronRight size={22} aria-hidden="true" />{t('Skip card','Kartı atla')}</button>
      </div>
    </div>}
    {done && <>
      <div className="season-social-feature season-social-result"><Sparkles size={28} aria-hidden="true" /><span>{t('Turn score','Tur puanı')}</span><strong>{scores[holder]}</strong></div>
      <Action main onClick={() => {
        if (turn + 1 === players.length) return onFinish(scores);
        setTurn(turn + 1); setUsed(0); clock.reset();
      }}>{turn + 1 === players.length ? t('See scores','Skorları göster') : t('Pass to next player','Telefonu sıradaki oyuncuya ver')}</Action>
    </>}
  </div>;
}

function HeadsUp({ players, lang, seed, onFinish }: GamePanelProps) {
  const t = (en: string, tur: string) => seasonText(lang, en, tur);
  const deck = useMemo(() => makeHeadsDeck(lang, seed, socialShuffle), [lang, seed]);
  const [turn, setTurn] = useState(0);
  const [cardsSeen, setCardsSeen] = useState(0);
  const [seenThisTurn, setSeenThisTurn] = useState(0);
  const [scores, setScores] = useState(() => players.map(() => 0));
  const tapCount = useRef(0);
  const finished = useRef(false);
  const clock = useClock();
  const viewport = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLButtonElement>(null);
  const right = useRef<HTMLButtonElement>(null);
  const done = clock.running && (!clock.remaining || seenThisTurn >= deck.length);
  const live = clock.running && !done;
  const card = deck[cardsSeen % deck.length];

  useEffect(() => {
    if (!live) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    viewport.current?.focus({ preventScroll: true });
    return () => { document.body.style.overflow = previousOverflow; };
  }, [live]);

  const mark = (point: boolean) => {
    if (!clock.active() || tapCount.current >= deck.length) return;
    tapCount.current++;
    setSeenThisTurn(tapCount.current);
    setCardsSeen(old => old + 1);
    if (point) setScores(old => socialScore(old, turn, 1));
  };

  if (live) return createPortal(
    <div className="season-heads-overlay" role="dialog" aria-modal="true"
      aria-label={t('Heads Up','Alnımdaki Ne?')} tabIndex={-1} ref={viewport} lang={lang}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          if (!event.repeat) mark(event.key === 'ArrowRight');
        } else if (event.key === 'Tab') {
          event.preventDefault();
          const current = document.activeElement;
          if (current === left.current) right.current?.focus();
          else if (current === right.current) left.current?.focus();
          else (event.shiftKey ? right : left).current?.focus();
        }
      }}>
      <div className="season-heads-board" dir="ltr">
        <p className="season-heads-word" data-scale={socialClueScale(card.word)} dir="auto" aria-live="polite" aria-atomic="true">{card.word}</p>
        <button type="button" className="season-heads-hit season-heads-skip" ref={left}
          aria-label={t('Skip card','Kartı atla')} onClick={() => mark(false)} />
        <button type="button" className="season-heads-hit season-heads-correct" ref={right}
          aria-label={t('Guessed','Bilindi')} onClick={() => mark(true)} />
      </div>
    </div>,
    document.body,
  );

  return <div className="season-panel season-social season-word season-word-heads">
    <SocialTurn tag={`${t('Turn','Sıra')} ${turn + 1}/${players.length}`} name={players[turn]} />
    {!clock.running ? <div className="season-social-ready">
      <Sparkles size={34} aria-hidden="true" />
      <p>{headsInstructions(lang)}</p>
      <Action main onClick={() => clock.start(30)}>{t('Helper: start 30 seconds','Yardımcı: 30 saniyeyi başlat')}</Action>
    </div> : <>
      <div className="season-social-feature season-social-result"><Sparkles size={28} aria-hidden="true" /><span>{t('Turn score','Tur puanı')}</span><strong>{scores[turn]}</strong></div>
      <Action main onClick={() => {
        if (turn + 1 === players.length) {
          if (!finished.current) { finished.current = true; onFinish(scores); }
          return;
        }
        setTurn(old => old + 1); setSeenThisTurn(0); tapCount.current = 0; clock.reset();
      }}>{turn + 1 === players.length ? t('See scores','Skorları göster') : t('Pass to next player','Telefonu sıradaki oyuncuya ver')}</Action>
    </>}
  </div>;
}

export function SocialGames(props: GamePanelProps) {
  switch (props.id) {
    case 'would-you-rather':
    case 'most-likely-to':
    case 'never-have-i-ever': return <VoteGame key={props.id} {...props} />;
    case 'truth-or-dare-party': return <TruthOrDare key={props.id} {...props} />;
    case 'five-second-challenge': return <FiveSeconds key={props.id} {...props} />;
    case 'christmas-taboo': return <TimedTaboo key={props.id} {...props} />;
    case 'heads-up': return <HeadsUp key={props.id} {...props} />;
    default: return null;
  }
}
