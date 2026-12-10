import { seasonSeconds, seasonText } from './l10n';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { GamePanelProps } from './types';

type Pair = readonly [string, string];
const word = seasonText;
const show = (lang: string, value: Pair) => seasonText(lang,value[0],value[1]);
const zeros = (n: number) => Array.from({ length: n }, () => 0);

export function seasonalShuffle<T>(data: readonly T[], seed: number): T[] {
  let state = (seed | 0) || 1825191;
  const result = [...data];
  for (let i = result.length - 1; i > 0; i--) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const index = (state >>> 0) % (i + 1);
    [result[i], result[index]] = [result[index], result[i]];
  }
  return result;
}

export function nextHeat(heat: number, action: 'gather' | 'shade', sun: number): number {
  return Math.max(0, heat + (action === 'gather' ? sun : -2));
}

export function agreementScore(answers: readonly number[]): number[] {
  return answers.map((answer) => answers.filter((other) => other === answer).length - 1);
}

function useRemaining(deadline: number | null) {
  const remaining = () => deadline ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) : 0;
  const [left, setLeft] = useState(remaining);
  useEffect(() => {
    setLeft(remaining());
    if (!deadline) return;
    const interval = window.setInterval(() => setLeft(remaining()), 100);
    return () => window.clearInterval(interval);
  }, [deadline]);
  return left;
}

function Primary({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button className="season-primary" type="button" disabled={disabled} onClick={onClick}>{children}</button>;
}

function Secondary({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button className="season-secondary" type="button" disabled={disabled} onClick={onClick}>{children}</button>;
}

type YearGlyphName = 'phone' | 'trophy' | 'clock' | 'star' | 'letter' | 'book' | 'sun' | 'snow' | 'pencil' | 'antlers' | 'hooves' | 'lights' | 'sleigh';
const glyphPaths: Record<YearGlyphName, ReactNode> = {
  phone: <><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M10 6h4m-3 12h2M3 10l-2 2 2 2m18-4 2 2-2 2" /></>,
  trophy: <><path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 1h8" /><path d="m11 8 1-1.5L13 8l-1 1.5z" /></>,
  clock: <><circle cx="12" cy="13" r="8" /><path d="M12 8v5l3 2M9 2h6m-3 0v3m6 2 2-2" /></>,
  star: <><path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10z" /><path d="M18 3v4m-2-2h4M5 17v4m-2-2h4" /></>,
  letter: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="m4 8 8 6 8-6m-16 9 4-4m12 4-4-4" /></>,
  book: <><path d="M12 6a7 7 0 0 0-9-1v13a7 7 0 0 1 9 1 7 7 0 0 1 9-1V5a7 7 0 0 0-9 1zm0 0v13M6 8h3m-3 3h3m6-3h3m-3 3h3" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2m10-10h-2M4 12H2m17-7-1.5 1.5m-11 11L5 19m14 0-1.5-1.5m-11-11L5 5" /></>,
  snow: <><path d="M12 2v20m-9-15 18 10M3 17 21 7M9 4l3 3 3-3m-6 16 3-3 3 3M4 11l4-1-1-4m13 7-4 1 1 4M4 13l4 1-1 4m13-7-4-1 1-4" /></>,
  pencil: <><path d="m5 15-1 5 5-1L21 7l-4-4zM15 5l4 4M5 15l4 4m3 1h8" /></>,
  antlers: <path d="M11 20v-5H9a5 5 0 0 1-5-5V7m4 5V5m-4 4-2-2m11 13v-5h2a5 5 0 0 0 5-5V7m-4 5V5m4 4 2-2m-14 9a4 4 0 0 0 8 0" />,
  hooves: <><path d="M6 3c-4 2-4 7-1 10 0-3 2-4 3-5l2 4c2-4 1-8-4-9zm12 0c4 2 4 7 1 10 0-3-2-4-3-5l-2 4c-2-4-1-8 4-9zM6 17v4m12-4v4" /></>,
  lights: <><path d="M4 6c5 1 6 7 13 7l4-.5M5 6a3 3 0 1 1 .1 6l-.1-6m6 5a3 3 0 1 0 4 4l-4-4m9 2a3 3 0 1 1 2 4l-2-4M12 3v3m-1.5-1.5h3" /></>,
  sleigh: <><path d="M3 7h3l2 7h9l3-5M2 18h18a2 2 0 0 0 2-2m-14 2v-4m9 4v-4M9 9h6V5H9z" /></>,
};
const motionGlyphs = ['antlers', 'hooves', 'lights', 'sleigh'] as const;

function YearGlyph({ name, className = '' }: { name: YearGlyphName; className?: string }) {
  return <svg className={`year-glyph ${className}`} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{glyphPaths[name]}</svg>;
}

function TimerChip({ lang, left }: { lang: string; left: number }) {
  return <span className="year-timer" role="timer" data-urgent={left <= 5}><YearGlyph name="clock" /><bdi>{seasonSeconds(lang, left)}</bdi></span>;
}

function Pass({ name, lang, onReady, children }: { name: string; lang: string; onReady: () => void; children?: ReactNode }) {
  return <section className="season-panel year-handoff">
    <span className="year-medallion"><YearGlyph name="phone" /></span>
    <p className="season-muted year-eyebrow">{word(lang, 'Pass the phone to', 'Telefonu şu oyuncuya ver')}</p>
    <h2><bdi>{name}</bdi></h2>
    <div className="year-handoff-copy">{children}</div>
    <Primary onClick={onReady}>{word(lang, 'I’m ready', 'Hazırım')}</Primary>
  </section>;
}

function Rank({ scores, players, lang, onFinish }: Pick<GamePanelProps, 'players' | 'lang' | 'onFinish'> & { scores: number[] }) {
  const sent = useRef(false);
  const ranking = players.map((name, i) => ({ name, i, score: scores[i] })).sort((a, b) => b.score - a.score);
  return <section className="season-panel year-ranking">
    <span className="year-medallion"><YearGlyph name="trophy" /></span>
    <h2>{word(lang, 'Final scores', 'Son puanlar')}</h2>
    <ol>{ranking.map(({ name, i, score }) =>
      <li key={i} data-leader={score > 0 && score === ranking[0]?.score}><bdi>{name}</bdi><strong>{score}</strong></li>)}</ol>
    <Primary onClick={() => { if (!sent.current) { sent.current = true; onFinish(scores); } }}>{word(lang, 'Finish game', 'Oyunu bitir')}</Primary>
  </section>;
}

export const PREDICTIONS: ReadonlyArray<readonly [Pair, Pair, Pair]> = [
  [['2027 weekend trips: train or car?', '2027 hafta sonu kaçamakları: tren mi araba mı?'], ['Train', 'Tren'], ['Car', 'Araba']],
  [['Bigger game-night trend?', 'Oyun gecelerinde hangisi öne çıkar?'], ['Mystery games', 'Gizem oyunları'], ['Fast quizzes', 'Hızlı bilgi yarışmaları']],
  [['What will this group do more often?', 'Bu grup hangisini daha sık yapar?'], ['Cook together', 'Birlikte yemek yapar'], ['Meet for breakfast', 'Kahvaltıda buluşur']],
  [['2027 party photos will be…', '2027 parti fotoğrafları nasıl olur?'], ['Perfectly posed', 'Özenle poz verilmiş'], ['Delightfully blurry', 'Eğlenceli biçimde bulanık']],
  [['What will make a comeback?', 'Hangisi yeniden moda olur?'], ['Handwritten notes', 'El yazısı notlar'], ['Disposable cameras', 'Tek kullanımlık kameralar']],
  [['The group’s go-to evening?', 'Grubun vazgeçilmez akşamı hangisi olur?'], ['Movie marathon', 'Film maratonu'], ['Board-game night', 'Masa oyunu gecesi']],
  [['The surprise 2027 hobby?', '2027’nin sürpriz hobisi?'], ['Pottery', 'Seramik'], ['Birdwatching', 'Kuş gözlemciliği']],
  [['First group reunion of 2027?', '2027’nin ilk grup buluşması?'], ['Someone’s kitchen', 'Birinin mutfağında'], ['A café', 'Bir kafede']],
  [['The best gift of 2027?', '2027’nin en iyi hediyesi?'], ['A small experience', 'Küçük bir deneyim'], ['Something handmade', 'El yapımı bir şey']],
  [['What will get passed around first?', 'İlk hangisi elden ele dolaşır?'], ['A funny photo', 'Komik bir fotoğraf'], ['A new song', 'Yeni bir şarkı']],
  [['The 2027 reunion will start…', '2027 buluşması nasıl başlar?'], ['Right on time', 'Tam zamanında'], ['After one funny delay', 'Komik bir gecikmeden sonra']],
  [['The group’s next dessert?', 'Grubun sıradaki tatlısı?'], ['Chocolate cake', 'Çikolatalı pasta'], ['Ice cream', 'Dondurma']],
  [['What gets more screen-free time?', 'Ekransız zamanda hangisi artar?'], ['Long walks', 'Uzun yürüyüşler'], ['Puzzle afternoons', 'Bulmaca öğleden sonraları']],
  [['2027’s energy in this room?', 'Bu odada 2027’nin havası nasıl olur?'], ['More adventure', 'Daha çok macera'], ['More slow mornings', 'Daha çok sakin sabah']],
  [['The most reused holiday decoration?', 'En çok yeniden kullanılan süs?'], ['Fairy lights', 'Minik ışıklar'], ['A favorite ornament', 'Sevilen bir ağaç süsü']],
  [['What will your group invent?', 'Grubunuz ne icat eder?'], ['A new annual tradition', 'Yeni bir yıllık gelenek'], ['A running joke', 'Bitmeyen bir grup şakası']],
];

export const RESOLUTIONS: readonly Pair[] = [
  ['A small skill to learn', 'Öğrenilecek küçük bir beceri'], ['Something to do outdoors', 'Açık havada yapılacak bir şey'],
  ['A slightly ridiculous personal project', 'Biraz absürt bir kişisel proje'], ['A meal to master', 'Ustalaşılacak bir yemek'],
  ['A helpful habit to try', 'Denenecek faydalı bir alışkanlık'], ['An unusual day-trip idea', 'Sıra dışı bir günübirlik gezi fikri'],
  ['A way to use one free hour', 'Bir boş saati değerlendirme yolu'], ['A kind thing to do more often', 'Daha sık yapılacak nazik bir şey'],
  ['Something to make by hand', 'Elle yapılacak bir şey'], ['A new mini-tradition', 'Yeni bir küçük gelenek'],
  ['A room to redesign for fun', 'Keyif için yeniden düzenlenecek bir oda'], ['A song to learn', 'Öğrenilecek bir şarkı'],
  ['A sport you’d try once', 'Bir kez denenecek bir spor'], ['A hobby to try with a friend', 'Arkadaşla denenecek bir hobi'],
  ['A weekend without screens', 'Ekransız bir hafta sonu fikri'], ['An unexpected thing to collect', 'Toplanacak beklenmedik bir şey'],
];

export const YEAR_STORIES: readonly (readonly [Pair, Pair])[] = [
  [['Tell us about a small thing that improved your year.', 'Yılını güzelleştiren küçük bir şeyi anlat.'], ['Where did it happen?', 'Nerede oldu?']],
  [['Tell us about a plan that changed at the last minute.', 'Son anda değişen bir planı anlat.'], ['What was the original plan?', 'İlk plan neydi?']],
  [['Tell us about a time you laughed at the wrong moment.', 'Yanlış anda gülmeye başladığın bir anı anlat.'], ['What set it off?', 'Gülmeni ne başlattı?']],
  [['Describe your best snack discovery of 2026.', '2026’daki en iyi atıştırmalık keşfini anlat.'], ['What was the snack?', 'Atıştırmalık neydi?']],
  [['Tell us about a sound you’d put in your 2026 soundtrack.', '2026 ses albümüne koyacağın bir sesi anlat.'], ['What was making the sound?', 'Sesi ne çıkarıyordu?']],
  [['Tell us about a small purchase you used much more than expected.', 'Beklediğinden çok daha fazla kullandığın küçük bir alışverişi anlat.'], ['What did you first use it for?', 'İlk ne için kullandın?']],
  [['Tell us about the most surprisingly good ordinary day.', 'Beklenmedik şekilde güzel geçen sıradan bir günü anlat.'], ['How did the day start?', 'Gün nasıl başladı?']],
  [['Describe a 2026 moment that felt like a film scene.', '2026’da film sahnesi gibi hissettiren bir anı anlat.'], ['What would we see first?', 'İlk neyi görürdük?']],
  [['Tell us about a funny thing you almost forgot.', 'Neredeyse unuttuğun komik bir şeyi anlat.'], ['What reminded you of it?', 'Sana onu ne hatırlattı?']],
  [['Tell us about a tiny win nobody noticed.', 'Kimsenin fark etmediği minik bir başarını anlat.'], ['What made it difficult?', 'Onu zorlaştıran neydi?']],
  [['Tell us about a place you discovered close to home.', 'Evine yakın keşfettiğin bir yeri anlat.'], ['What stood out when you arrived?', 'Vardığında ilk ne dikkatini çekti?']],
  [['Tell us about a dish you wouldn’t normally order.', 'Normalde sipariş etmeyeceğin bir yemeği anlat.'], ['Why did you try it?', 'Neden denedin?']],
  [['Tell us about a tool or trick you learned this year.', 'Bu yıl öğrendiğin bir araç veya püf noktasını anlat.'], ['Who or what taught you?', 'Sana kim veya ne öğretti?']],
  [['Tell us about something that was worth waiting for.', 'Beklemeye değen bir şeyi anlat.'], ['How long did you wait?', 'Ne kadar bekledin?']],
  [['Tell us about a group plan you’d happily repeat.', 'Keyifle tekrarlayacağın bir grup planını anlat.'], ['Which moment made it special?', 'Hangi an onu özel kıldı?']],
  [['Tell us what object could stand in for your 2026.', '2026 yılını temsil edebilecek bir nesneyi anlat.'], ['Why did you choose that object?', 'Neden o nesneyi seçtin?']],
];

export const DRAW_WORDS: readonly Pair[] = [
  ['Gingerbread house', 'Zencefilli kurabiye evi'], ['Reindeer tangled in lights', 'Işıklara dolanmış ren geyiği'],
  ['Mittens on a clothesline', 'İpe asılı eldivenler'], ['Frozen hot chocolate', 'Donmuş sıcak çikolata'],
  ['Snow globe', 'Kar küresi'], ['A crooked tree topper', 'Eğri duran ağaç yıldızı'], ['Sled', 'Kızak'],
  ['A tiny present in a huge box', 'Kocaman kutudaki minicik hediye'], ['Holly wreath', 'Çobanpüskülü çelengi'],
  ['A snowman in sunglasses', 'Güneş gözlüklü kardan adam'], ['Candy cane', 'Baston şeker'],
  ['Penguin on skates', 'Patenli penguen'], ['Ice-covered mailbox', 'Buz tutmuş posta kutusu'],
  ['Wrapping paper roll', 'Hediye kâğıdı rulosu'], ['Festive socks', 'Yılbaşı desenli çoraplar'], ['Ribbon bow', 'Kurdele fiyonk'],
  ['Cat climbing a Christmas tree', 'Yılbaşı ağacına tırmanan kedi'], ['Cabin chimney', 'Kulübe bacası'],
  ['A pair of bells', 'Bir çift çan'], ['Fireworks behind rooftops', 'Çatıların arkasında havai fişekler'],
  ['Confetti cannon', 'Konfeti topu'], ['Midnight clock', 'Gece yarısı saati'],
  ['Boot prints in the snow', 'Karda çizme izleri'], ['Ugly Christmas sweater', 'Komik Noel kazağı'],
  ['Cookie cutter', 'Kurabiye kalıbı'], ['Gingerbread train', 'Zencefilli kurabiye treni'],
  ['Marshmallows in a mug', 'Kupada marshmallow'], ['Snow angel', 'Karda melek izi'],
  ['Christmas market stall', 'Noel pazarı tezgâhı'], ['Shining ornament', 'Işıltılı ağaç süsü'],
  ['Box of tangled lights', 'Dolaşmış ışık dolu kutu'], ['Paper crown', 'Kâğıt taç'],
  ['An elf’s workbench', 'Noel elfinin tezgâhı'], ['A ribbon-covered wreath', 'Kurdelelerle kaplı çelenk'],
  ['A camel wearing a scarf', 'Atkı takmış deve'], ['A snowflake on a window', 'Pencerede kar tanesi'],
  ['Party hat next to a slice of cake', 'Pasta diliminin yanında parti şapkası'], ['Snowy streetlamp', 'Kar altındaki sokak lambası'],
  ['A calendar on December 31', '31 Aralık takvimi'], ['A surprise inside a cracker', 'Parti krakerinin içindeki sürpriz'],
];

const motion: readonly Pair[] = [
  ['Antlers', 'Boynuz'], ['Hooves', 'Toynak'], ['Lights', 'Işık'], ['Sleigh', 'Kızak'],
];

function MidnightRush({ players, lang, seed, onFinish }: GamePanelProps) {
  const [turn, setTurn] = useState(0);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [next, setNext] = useState(1);
  const [misses, setMisses] = useState(0);
  const [scores, setScores] = useState(() => zeros(players.length));
  const left = useRemaining(deadline);
  const tiles = seasonalShuffle(Array.from({ length: 12 }, (_, i) => i + 1), seed ^ Math.imul(turn + 1, 219613));
  if (turn >= players.length) return <Rank {...{ players, lang, onFinish, scores }} />;
  if (!deadline) return <Pass name={players[turn]} lang={lang} onReady={() => setDeadline(Date.now() + 15_000)}>
    <p>{word(lang, 'Tap 1 through 12 in order before midnight. A wrong tap costs one point.', 'Gece yarısından önce 1’den 12’ye sırayla dokun. Yanlış dokunuş bir puan götürür.')}</p>
  </Pass>;
  const ended = next === 13 || Date.now() >= deadline;
  const score = Math.max(0, next - 1 - misses);
  return <section className="season-panel year-rush">
    <div className="year-toolbar"><p className="season-muted"><bdi>{players[turn]}</bdi></p><TimerChip {...{lang,left}} /></div>
    <h2>{word(lang, 'Midnight Rush', 'Gece Yarısı Yarışı')}</h2>
    <dl className="year-rush-stats">
      {!ended && <div><dt>{word(lang, 'Find', 'Bul')}</dt><dd>{next.toString().padStart(2, '0')}</dd></div>}
      <div><dt>{word(lang, 'Score', 'Puan')}</dt><dd>{score}</dd></div>
    </dl>
    {ended ? <><h3 className="year-result" role="status">{next === 13 ? word(lang, 'You reached midnight!', 'Gece yarısına ulaştın!') : word(lang, 'Time’s up!', 'Süre doldu!')}</h3>
      <Primary onClick={() => {
        setScores(scores.map((old, i) => i === turn ? score : old));
        setTurn(turn + 1); setDeadline(null); setNext(1); setMisses(0);
      }}>{word(lang, 'Continue', 'Devam et')}</Primary></> :
      <div className="season-actions year-rush-grid">
          {tiles.map((value) => <button type="button" className="season-choice" key={value} disabled={value < next} onClick={() => {
            if (Date.now() >= deadline) return;
            if (value === next) setNext(next + 1); else setMisses(misses + 1);
          }}>{value}</button>)}
      </div>}
  </section>;
}

function Predict2027({ players, lang, seed, onFinish }: GamePanelProps) {
  const [round, setRound] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [scores, setScores] = useState(() => zeros(players.length));
  const [visible, setVisible] = useState(false);
  const [stage, setStage] = useState<'collect' | 'reveal' | 'done'>('collect');
  const [question, a, b] = seasonalShuffle(PREDICTIONS, seed)[round];
  if (stage === 'done') return <Rank {...{ players, lang, onFinish, scores }} />;
  const order = players.map((_, index) => (index + round) % players.length);
  if (stage === 'reveal') {
    const increments = agreementScore(answers);
    return <section className="season-panel year-forecast">
      <div className="year-toolbar"><span className="year-medallion"><YearGlyph name="star" /></span><bdi className="year-chip">{round + 1}/3</bdi></div>
      <h2>{show(lang, question)}</h2>
      <div className="year-forecast-tallies">
        {[a, b].map((option, index) => {
          const count = answers.filter((answer) => answer === index).length;
          return <div className="year-tally" key={index} data-option={index}>
            <p><span>{show(lang, option)}</span><strong>{count}</strong></p>
            <div className="year-tally-track" aria-hidden="true"><i style={{ inlineSize: `${count / players.length * 100}%` }} /></div>
          </div>;
        })}
      </div>
      <ul className="year-forecast-results">{order.map((i, step) => <li key={i}><bdi>{players[i]}</bdi><span>{show(lang, answers[step] === 0 ? a : b)}</span><bdi>+{increments[step]}</bdi></li>)}</ul>
      <Primary onClick={() => {
        setScores(scores.map((v, i) => v + increments[order.indexOf(i)]));
        if (round === 2) setStage('done');
        else { setRound(round + 1); setStage('collect'); setAnswers([]); }
      }}>{word(lang, 'Continue', 'Devam et')}</Primary></section>;
  }
  const player = players[order[answers.length]];
  if (!visible) return <Pass name={player} lang={lang} onReady={() => setVisible(true)}><p>{word(lang, 'Make a prediction in private. One point for each other player who picked the same answer, not for predicting the future.', 'Tahminini gizlice seç. Geleceği bilmeye değil, seninle aynı seçeneği işaretleyen her oyuncuya bir puan.')}</p></Pass>;
  function choose(answer: number) {
    setAnswers([...answers, answer]); setVisible(false);
    if (answers.length + 1 === players.length) setStage('reveal');
  }
  return <section className="season-panel year-forecast">
    <div className="year-toolbar"><span className="year-medallion"><YearGlyph name="star" /></span><p className="season-muted"><bdi>{player}</bdi> · <bdi>{round + 1}/3</bdi></p></div>
    <h2>{show(lang, question)}</h2>
    <div className="season-actions year-forecast-options">
      {[a, b].map((option, index) => <button type="button" key={index} className="season-choice" onClick={() => choose(index)}>
        <span className="year-option-number" aria-hidden="true">0{index + 1}</span><span>{show(lang, option)}</span>
      </button>)}
    </div>
  </section>;
}

function ResolutionGuess({ players, lang, seed, onFinish }: GamePanelProps) {
  const [values, setValues] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [round, setRound] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [scores, setScores] = useState(() => zeros(players.length));
  const order = seasonalShuffle(players.map((_, i) => i), seed ^ 77203);
  const prompt = seasonalShuffle(RESOLUTIONS, seed)[0];
  if (round >= players.length) return <Rank {...{ players, lang, onFinish, scores }} />;
  if (values.length < players.length) {
    const name = players[values.length];
    if (!revealed) return <Pass name={name} lang={lang} onReady={() => setRevealed(true)}><p>{word(lang, 'Write an anonymous, playful resolution. Don’t include your name or personal information.', 'İsimsiz, eğlenceli bir hedef yaz. Adını ya da kişisel bilgilerini yazma.')}</p></Pass>;
    return <section className="season-panel year-envelope">
      <div className="year-toolbar"><span className="year-medallion"><YearGlyph name="letter" /></span><p className="season-muted"><bdi>{name}</bdi> · <bdi>{values.length + 1}/{players.length}</bdi></p></div>
      <h2>{show(lang, prompt)}</h2>
      <form className="season-inputs year-note-entry" onSubmit={(e) => {
        e.preventDefault();
        if (!input.trim()) return;
        setValues([...values, input.trim()]); setInput(''); setRevealed(false);
      }}>
        <label>{word(lang, 'Your resolution', 'Hedefin')}<input dir="auto" autoComplete="off" value={input} maxLength={75} onChange={(e) => setInput(e.target.value)} aria-label={word(lang, 'Your resolution', 'Hedefin')} /></label>
        <button type="submit" disabled={!input.trim()} className="season-primary">{word(lang, 'Seal answer', 'Cevabı gizle')}</button>
      </form>
    </section>;
  }
  const actual = order[round];
  const guesser = order[(round + 1) % order.length];
  const candidates = players.map((_, i) => i).filter((i) => i !== guesser);
  if (!revealed) return <Pass name={players[guesser]} lang={lang} onReady={() => setRevealed(true)}><p>{word(lang, 'You’re guessing who wrote the next resolution. Keep the answer private until the reveal.', 'Sıradaki hedefi kimin yazdığını tahmin edeceksin. Açıklanana kadar cevabı kendine sakla.')}</p></Pass>;
  return <section className="season-panel year-envelope">
    <div className="year-toolbar"><span className="year-medallion"><YearGlyph name="letter" /></span><p className="season-muted"><bdi>{players[guesser]}</bdi> · <bdi>{round + 1}/{players.length}</bdi></p></div>
    <h2>{word(lang, 'Who wrote this?', 'Bunu kim yazdı?')}</h2>
    <blockquote className="season-card year-note"><bdi>{values[actual]}</bdi></blockquote>
    {guess === null ? <div className="season-actions year-candidate-grid">
      {candidates.map((i) => <Secondary key={i} onClick={() => setGuess(i)}><bdi>{players[i]}</bdi></Secondary>)}
    </div> : <><p className="year-result" role="status">{word(lang, 'The author was', 'Yazan kişi')}: <strong><bdi>{players[actual]}</bdi></strong> · <bdi>{guess === actual ? '+1' : '+0'}</bdi></p>
      <Primary onClick={() => {
        if (guess === actual) setScores(scores.map((s, i) => i === guesser ? s + 1 : s));
        setRound(round + 1); setGuess(null); setRevealed(false);
      }}>{word(lang, 'Next', 'Sıradaki')}</Primary></>}
  </section>;
}

function YearReview({ players, lang, seed, onFinish }: GamePanelProps) {
  const [turn, setTurn] = useState(0);
  const [phase, setPhase] = useState<'pass' | 'story' | 'question'>('pass');
  const [deadline, setDeadline] = useState<number | null>(null);
  const [scores, setScores] = useState(() => zeros(players.length));
  const left = useRemaining(deadline);
  if (turn >= players.length) return <Rank {...{ players, lang, onFinish, scores }} />;
  const deck = seasonalShuffle(YEAR_STORIES, seed);
  const [story, detail] = deck[turn % deck.length];
  const teller = players[turn];
  const listener = (turn + 1) % players.length;
  const advance = (success: boolean) => {
    if (success) setScores(scores.map((v, i) => i === listener ? v + 1 : v));
    setTurn(turn + 1); setPhase('pass'); setDeadline(null);
  };
  if (phase === 'pass') return <Pass name={teller} lang={lang} onReady={() => { setDeadline(Date.now() + 35_000); setPhase('story'); }}><p>{word(lang, 'Tell a short true story and add concrete details. A listener earns a point by remembering a detail asked at the end.', 'Kısa, gerçek bir anı anlat ve somut ayrıntılar ekle. Dinleyen oyuncu sonunda sorulan ayrıntıyı hatırlarsa puan alır.')}</p></Pass>;
  if (phase === 'story') return <section className="season-panel year-story">
    <div className="year-toolbar"><span className="year-medallion"><YearGlyph name="book" /></span><TimerChip {...{lang,left}} /></div>
    <p className="season-muted"><bdi>{teller}</bdi></p>
    <h2 className="year-story-prompt">{show(lang, story)}</h2><p>{word(lang, 'Include where, when, and what actually happened. The question stays hidden for now.', 'Yer, zaman ve olayın ne olduğunu söyle. Soru şimdilik gizli.')}</p>
    <div className="season-actions"><Primary onClick={() => { setPhase('question'); setDeadline(null); }}>{left > 0 ? word(lang, 'Story told', 'Anı anlatıldı') : word(lang, 'Reveal question', 'Soruyu göster')}</Primary>
    <Secondary onClick={() => advance(false)}>{word(lang, 'Skip story', 'Anıyı geç')}</Secondary></div></section>;
  return <section className="season-panel year-story" data-phase="recall">
    <div className="year-toolbar"><span className="year-medallion"><YearGlyph name="book" /></span><p className="season-muted"><bdi>{players[listener]}</bdi> · {word(lang, 'answer out loud', 'sesli yanıtla')}</p></div>
    <h2 className="year-story-prompt">{show(lang, detail)}</h2>
    <p>{word(lang, 'The storyteller decides whether the answer matches. No point if that detail was never mentioned.', 'Yanıtın doğru olup olmadığına anlatan karar verir. O ayrıntı hiç söylenmediyse puan verilmez.')}</p>
    <div className="season-actions"><Primary onClick={() => advance(true)}>{word(lang, 'Remembered · +1', 'Hatırladı · +1')}</Primary><Secondary onClick={() => advance(false)}>{word(lang, 'Missed or not told', 'Hatırlamadı veya söylenmedi')}</Secondary></div></section>;
}

function DontMelt({ players, lang, seed, onFinish }: GamePanelProps) {
  const [turn, setTurn] = useState(0);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [heat, setHeat] = useState(0);
  const [snow, setSnow] = useState(0);
  const [scores, setScores] = useState(() => zeros(players.length));
  const suns = seasonalShuffle([1, 1, 1, 2, 2, 2, 2, 3, 3, 4], seed);
  if (turn >= players.length) return <Rank {...{ players, lang, onFinish, scores }} />;
  if (!visible) return <Pass name={players[turn]} lang={lang} onReady={() => setVisible(true)}><p>{word(lang, 'Make ten moves. Gather snow for one point or cool off in the shade. If heat reaches 7, your whole turn scores zero.', 'On hamle yap. Bir puan için kar topla veya gölgede serinle. Sıcaklık 7’ye ulaşırsa turun sıfır puanla biter.')}</p></Pass>;
  const melted = heat >= 7;
  const done = melted || step >= suns.length;
  const finish = () => {
    setScores(scores.map((old, i) => i === turn ? (melted ? 0 : snow) : old));
    setTurn(turn + 1); setVisible(false); setStep(0); setHeat(0); setSnow(0);
  };
  return <section className="season-panel year-melt" data-hot={heat >= 5}>
    <div className="year-toolbar"><span className="year-medallion"><YearGlyph name="snow" /></span><p className="season-muted"><bdi>{players[turn]}</bdi> · {word(lang, 'Move', 'Hamle')} <bdi>{Math.min(step + 1, suns.length)}/{suns.length}</bdi></p></div>
    <h2>{word(lang, 'Don’t Melt', 'Erime Sakın')}</h2>
    <div className="year-melt-stats">
      <p><YearGlyph name="sun" /><span>{word(lang, 'Heat', 'Sıcaklık')}</span><strong><bdi>{Math.min(7, heat)}/7</bdi></strong></p>
      <p><YearGlyph name="snow" /><span>{word(lang, 'Snow', 'Kar')}</span><strong>{snow}</strong></p>
    </div>
    <div className="year-heat">
      <progress value={Math.min(7, heat)} max={7} aria-label={word(lang, 'Heat level', 'Sıcaklık seviyesi')} />
      <div className="year-heat-segments" aria-hidden="true">{Array.from({length:7}, (_, i) => <i key={i} data-filled={i < heat} data-danger={i >= 4} />)}</div>
    </div>
    {done ? <><p className="year-result" role="status">{melted ? word(lang, 'Melted! No points this turn.', 'Eridin! Bu tur puan yok.') : word(lang, 'Made it through the heat.', 'Sıcağı atlatmayı başardın.')}</p><Primary onClick={finish}>{word(lang, 'Continue', 'Devam et')}</Primary></> :
      <div className="season-actions year-melt-actions">
        <Primary onClick={() => { setHeat(nextHeat(heat, 'gather', suns[step])); setSnow(snow + 1); setStep(step + 1); }}><YearGlyph name="snow" /><span>{word(lang, 'Gather snow', 'Kar topla')} · <bdi>+{suns[step]}</bdi> {word(lang, 'heat', 'sıcaklık')}</span></Primary>
        <Secondary onClick={() => { setHeat(nextHeat(heat, 'shade', suns[step])); setStep(step + 1); }}><YearGlyph name="sun" /><span>{word(lang, 'Cool in shade', 'Gölgede serinle')} · <bdi>−2</bdi> {word(lang, 'heat', 'sıcaklık')}</span></Secondary>
      </div>}
  </section>;
}

type DrawingPoint = readonly [number, number];
type Stroke = readonly DrawingPoint[];

function DrawingPad({ strokes, setStrokes, lang, disabled }: { strokes: readonly Stroke[]; setStrokes: React.Dispatch<React.SetStateAction<Stroke[]>>; lang: string; disabled?: boolean }) {
  const live = useRef<number | null>(null);
  const point = (e: ReactPointerEvent<SVGSVGElement>): DrawingPoint => {
    const bounds = e.currentTarget.getBoundingClientRect();
    return [
      Math.min(360, Math.max(0, (e.clientX - bounds.left) / bounds.width * 360)),
      Math.min(230, Math.max(0, (e.clientY - bounds.top) / bounds.height * 230)),
    ];
  };
  const start = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (disabled || live.current !== null || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = e.pointerId;
    const first = point(e);
    setStrokes((s) => [...s, [first]]);
  };
  const move = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (disabled || live.current !== e.pointerId) return;
    const next = point(e);
    setStrokes((s) => {
      if (!s.length || s[s.length - 1].length >= 450) return s;
      return [...s.slice(0, -1), [...s[s.length - 1], next]];
    });
  };
  const release = (e: ReactPointerEvent<SVGSVGElement>) => { if (live.current === e.pointerId) live.current = null; };
  return <div className="year-board">
    <svg className="year-board-canvas" viewBox="0 0 360 230" preserveAspectRatio="none" role="img" aria-label={word(lang, 'Pictionary drawing board', 'Çiz Bakalım çizim tahtası')} onPointerDown={start} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
      {strokes.map((stroke, i) => stroke.length === 1 ?
        <circle key={i} cx={stroke[0][0]} cy={stroke[0][1]} r="2.5" fill="#17362a" /> :
        <polyline key={i} points={stroke.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#17362a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>)}
    </svg>
    <div className="season-actions year-board-tools"><Secondary disabled={disabled || !strokes.length} onClick={() => { live.current = null; setStrokes((s) => s.slice(0, -1)); }}>{word(lang, 'Undo stroke', 'Son çizgiyi geri al')}</Secondary></div>
  </div>;
}

function Pictionary({ players, lang, seed, teamMode, onFinish }: GamePanelProps) {
  const [turn, setTurn] = useState(0);
  const [phase, setPhase] = useState<'pass' | 'secret' | 'draw' | 'judge'>('pass');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [scores, setScores] = useState(() => zeros(players.length));
  const [skipIndex, setSkipIndex] = useState(0);
  const left = useRemaining(deadline);
  const words = seasonalShuffle(DRAW_WORDS, seed);
  const target = words[(turn * 2 + skipIndex) % words.length];
  if (turn >= players.length) return <Rank {...{ players, lang, onFinish, scores }} />;
  const advance = (winner?: number) => {
    if (winner !== undefined) setScores(scores.map((s, i) => i === turn || (!teamMode && i === winner) ? s + 1 : s));
    setTurn(turn + 1); setPhase('pass'); setDeadline(null); setStrokes([]); setSkipIndex(0);
  };
  if (phase === 'pass') return <Pass name={players[turn]} lang={lang} onReady={() => setPhase('secret')}><p>{teamMode ? word(lang, 'Only the artist sees the word. Their own team has 40 seconds to guess. Correct guesses score one for that team. The other team keeps time.', 'Kelimeyi sadece çizen görür. Kendi takımının 40 saniyesi var; doğru tahmin takıma bir puan verir. Diğer takım süreyi tutar.') : word(lang, 'Only the artist looks at the word. Draw with your finger; no letters, numbers, or talking. The first correct guess earns the artist and guesser one point each.', 'Kelimeyi yalnızca çizen görür. Parmağınla çiz; harf, rakam ve konuşmak yasak. İlk doğru tahminde çizen ve bilen birer puan alır.')}</p></Pass>;
  if (phase === 'secret') return <section className="season-panel year-drawing" data-phase="secret">
    <div className="year-toolbar"><span className="year-medallion"><YearGlyph name="pencil" /></span><p className="season-muted">{word(lang, 'Artist only', 'Sadece çizen baksın')}</p></div>
    <h2 className="year-drawing-target">{show(lang, target)}</h2><div className="season-actions">
    <Primary onClick={() => { setDeadline(Date.now() + 40_000); setPhase('draw'); }}>{word(lang, 'Hide word and draw', 'Kelimeyi gizle ve çiz')}</Primary>
    <Secondary disabled={skipIndex >= 1} onClick={() => setSkipIndex(1)}>{word(lang, 'New word (once)', 'Yeni kelime (bir kez)')}</Secondary>
  </div></section>;
  const expired = Boolean(deadline && Date.now() >= deadline);
  if (phase === 'draw') return <section className="season-panel year-drawing">
    <div className="year-toolbar"><p className="season-muted"><bdi>{players[turn]}</bdi></p><TimerChip {...{lang,left}} /></div>
    <h2>{word(lang, 'Draw now', 'Çizmeye başla')}</h2>
    <DrawingPad {...{ strokes, setStrokes, lang }} disabled={expired} />
    <div className="season-actions">
      <Primary disabled={expired || !strokes.length} onClick={() => { if (deadline && Date.now() < deadline) setPhase('judge'); }}>{word(lang, 'Someone guessed it', 'Biri doğru bildi')}</Primary>
      <Secondary onClick={() => advance()}>{expired ? word(lang, 'Time’s up · next', 'Süre doldu · sıradaki') : word(lang, 'Pass · no points', 'Pas · puan yok')}</Secondary>
    </div></section>;
  if (teamMode) return <section className="season-panel year-drawing" data-phase="judge"><h2 className="year-drawing-target">{show(lang,target)}</h2><div className="season-actions">
    <Primary onClick={()=>advance(turn)}>{word(lang, 'Active team guessed · +1', 'Sıradaki takım bildi · +1')}</Primary>
    <Secondary onClick={()=>advance()}>{word(lang, 'No point · next', 'Puan yok · sıradaki')}</Secondary>
  </div></section>;
  return <section className="season-panel year-drawing" data-phase="judge"><h2 className="year-drawing-target">{show(lang, target)}</h2><p>{word(lang, 'Who guessed it first?', 'İlk kim bildi?')}</p><div className="season-actions year-candidate-grid">
    {players.map((name, i) => i !== turn ? <Primary key={i} onClick={() => advance(i)}><bdi>{name}</bdi> · <bdi>+1</bdi></Primary> : null)}
    <Secondary onClick={() => advance()}>{word(lang, 'Nobody · next', 'Kimse · sıradaki')}</Secondary>
  </div></section>;
}

export function reindeerCode(seed: number, leg: number): number[] {
  return Array.from({ length: 3 + leg }, (_, i) => seasonalShuffle([0, 1, 2, 3], seed ^ Math.imul(1 + leg * 12 + i, 1911520717))[0]);
}

function ReindeerStrip({ code, lang }: { code: readonly number[]; lang: string }) {
  return <ol className="year-sleigh-strip">{code.map((command, i) => <li key={i} data-command={command}>
    <YearGlyph name={motionGlyphs[command]} /><span>{show(lang, motion[command])}</span>
  </li>)}</ol>;
}

function ReindeerChallenge({ players, lang, seed, onFinish }: GamePanelProps) {
  const [turn, setTurn] = useState(0);
  const [leg, setLeg] = useState(0);
  const [phase, setPhase] = useState<'pass' | 'memorize' | 'recall' | 'result'>('pass');
  const [cursor, setCursor] = useState(0);
  const [matched, setMatched] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [scores, setScores] = useState(() => zeros(players.length));
  const left = useRemaining(deadline);
  const code = reindeerCode(seed ^ Math.imul(turn + 1, 15731), leg);
  useEffect(() => {
    if (phase !== 'memorize' || deadline === null) return;
    const timer = window.setTimeout(() => { setPhase('recall'); setDeadline(null); }, Math.max(0, deadline - Date.now()));
    return () => window.clearTimeout(timer);
  }, [phase, deadline]);
  if (turn >= players.length) return <Rank {...{ players, lang, onFinish, scores }} />;
  const startMemory = () => { setPhase('memorize'); setDeadline(Date.now() + 3_000); };
  if (phase === 'pass') return <Pass name={players[turn]} lang={lang} onReady={startMemory}><p>{word(lang, 'Memorize the sleigh commands. When the sequence disappears, replay it in order. A flawless sequence is one point. Three sequences per player.', 'Kızak komutlarını ezberle. Dizi kaybolunca komutlara sırayla dokun. Kusursuz dizi bir puan. Her oyuncuya üç dizi.')}</p></Pass>;
  if (phase === 'memorize') return <section className="season-panel year-sleigh" data-phase="memorize">
    <div className="year-toolbar"><p className="season-muted"><bdi>{players[turn]}</bdi></p><TimerChip {...{lang,left}} /></div>
    <h2>{word(lang, 'Memorize these commands', 'Komutları ezberle')}</h2>
    <ReindeerStrip {...{code,lang}} />
  </section>;
  if (phase === 'recall') return <section className="season-panel year-sleigh" data-phase="recall">
    <div className="year-toolbar"><p className="season-muted"><bdi>{players[turn]}</bdi> · <bdi>{leg + 1}/3</bdi></p><bdi className="year-chip">{cursor + 1}/{code.length}</bdi></div>
    <h2>{word(lang, 'Replay the sequence', 'Komutları tekrarla')}</h2>
    <div className="year-sleigh-progress" aria-hidden="true">{code.map((_, i) => <i key={i} data-entered={i < cursor} />)}</div>
    <div className="season-actions year-sleigh-buttons">{motion.map((command, i) => <button type="button" className="season-choice" key={i} data-command={i} onClick={() => {
      if (i !== code[cursor]) { setMatched(false); setPhase('result'); }
      else if (cursor + 1 === code.length) {
        setMatched(true); setScores(scores.map((s, p) => p === turn ? s + 1 : s)); setPhase('result');
      } else setCursor(cursor + 1);
    }}><YearGlyph name={motionGlyphs[i]} /><span>{show(lang, command)}</span></button>)}</div>
  </section>;
  return <section className="season-panel year-sleigh" data-phase="result" data-match={matched}>
    <h2 role="status">{matched ? word(lang, 'Perfect flight! · +1', 'Kusursuz uçuş! · +1') : word(lang, 'Wrong command · +0', 'Yanlış komut · +0')}</h2>
    <ReindeerStrip {...{code,lang}} />
    <Primary onClick={() => {
      setCursor(0); setMatched(false);
      if (leg >= 2) { setLeg(0); setTurn(turn + 1); setPhase('pass'); }
      else { setLeg(leg + 1); startMemory(); }
    }}>{word(lang, 'Continue', 'Devam et')}</Primary>
  </section>;
}

const yearPanels = {
  'midnight-rush': MidnightRush,
  'predict-2027': Predict2027,
  'resolution-guess': ResolutionGuess,
  'year-in-review': YearReview,
  'dont-melt': DontMelt,
  'christmas-pictionary': Pictionary,
  'reindeer-challenge': ReindeerChallenge,
} as const;

export function YearGames(props: GamePanelProps) {
  if (!Object.hasOwn(yearPanels, props.id)) throw new Error(`Unknown year game: ${props.id}`);
  const Panel = yearPanels[props.id as keyof typeof yearPanels];
  return <div className="year-game" data-year-game={props.id}><Panel key={props.seed} {...props} /></div>;
}
