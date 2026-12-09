import { seasonSeconds, seasonText } from './l10n';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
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

function Pass({ name, lang, onReady, children }: { name: string; lang: string; onReady: () => void; children?: ReactNode }) {
  return <section className="season-panel">
    <p className="season-muted">{word(lang, 'Pass the phone to', 'Telefonu şu oyuncuya ver')}</p>
    <h2>{name}</h2>
    {children}
    <Primary onClick={onReady}>{word(lang, 'I’m ready', 'Hazırım')}</Primary>
  </section>;
}

function Rank({ scores, players, lang, onFinish }: Pick<GamePanelProps, 'players' | 'lang' | 'onFinish'> & { scores: number[] }) {
  const sent = useRef(false);
  return <section className="season-panel"><h2>{word(lang, 'Final scores', 'Son puanlar')}</h2>
    <ol>{players.map((name, i) => ({ name, i, score: scores[i] })).sort((a, b) => b.score - a.score).map(({ name, i, score }) =>
      <li key={i}>{name} · <strong>{score}</strong></li>)}</ol>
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
  return <section className="season-panel">
    <h2>{players[turn]} · {word(lang, 'Midnight Rush', 'Gece Yarısı Yarışı')}</h2>
    <p className="season-muted" role="timer">{word(lang, 'Time', 'Süre')}: {left}s · {word(lang, 'Score', 'Puan')}: {score}</p>
    {ended ? <><h3>{next === 13 ? word(lang, 'You reached midnight!', 'Gece yarısına ulaştın!') : word(lang, 'Time’s up!', 'Süre doldu!')}</h3>
      <Primary onClick={() => {
        setScores(scores.map((old, i) => i === turn ? score : old));
        setTurn(turn + 1); setDeadline(null); setNext(1); setMisses(0);
      }}>{word(lang, 'Continue', 'Devam et')}</Primary></> :
      <><p>{word(lang, 'Find', 'Bul')}: <strong>{next}</strong></p>
        <div className="season-actions" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))' }}>
          {tiles.map((value) => <button type="button" className="season-choice" key={value} disabled={value < next} onClick={() => {
            if (Date.now() >= deadline) return;
            if (value === next) setNext(next + 1); else setMisses(misses + 1);
          }}>{value}</button>)}
        </div></>}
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
    return <section className="season-panel"><h2>{show(lang, question)}</h2>
      <p>{show(lang, a)} · {answers.filter((answer) => answer === 0).length}</p>
      <p>{show(lang, b)} · {answers.filter((answer) => answer === 1).length}</p>
      <ul>{order.map((i, step) => <li key={i}>{players[i]} · {show(lang, answers[step] === 0 ? a : b)} · +{increments[step]}</li>)}</ul>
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
  return <section className="season-panel"><p className="season-muted">{round + 1}/3 · {player}</p><h2>{show(lang, question)}</h2>
    <div className="season-actions"><Primary onClick={() => choose(0)}>{show(lang, a)}</Primary><Secondary onClick={() => choose(1)}>{show(lang, b)}</Secondary></div>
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
    return <section className="season-panel"><h2>{show(lang, prompt)}</h2>
      <form className="season-inputs" onSubmit={(e) => {
        e.preventDefault();
        if (!input.trim()) return;
        setValues([...values, input.trim()]); setInput(''); setRevealed(false);
      }}>
        <input autoComplete="off" value={input} maxLength={75} onChange={(e) => setInput(e.target.value)} aria-label={word(lang, 'Your resolution', 'Hedefin')} />
        <button type="submit" disabled={!input.trim()} className="season-primary">{word(lang, 'Seal answer', 'Cevabı gizle')}</button>
      </form>
    </section>;
  }
  const actual = order[round];
  const guesser = order[(round + 1) % order.length];
  const candidates = players.map((_, i) => i).filter((i) => i !== guesser);
  if (!revealed) return <Pass name={players[guesser]} lang={lang} onReady={() => setRevealed(true)}><p>{word(lang, 'You’re guessing who wrote the next resolution. Keep the answer private until the reveal.', 'Sıradaki hedefi kimin yazdığını tahmin edeceksin. Açıklanana kadar cevabı kendine sakla.')}</p></Pass>;
  return <section className="season-panel"><p className="season-muted">{round + 1}/{players.length} · {players[guesser]}</p><h2>{word(lang, 'Who wrote this?', 'Bunu kim yazdı?')}</h2>
    <p className="season-card">{values[actual]}</p>
    {guess === null ? <div className="season-actions">
      {candidates.map((i) => <Secondary key={i} onClick={() => setGuess(i)}>{players[i]}</Secondary>)}
    </div> : <><p>{word(lang, 'The author was', 'Yazan kişi')}: <strong>{players[actual]}</strong> · {guess === actual ? '+1' : '+0'}</p>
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
  if (phase === 'story') return <section className="season-panel"><p className="season-muted" role="timer">{teller} · {seasonSeconds(lang,left)}</p>
    <h2>{show(lang, story)}</h2><p>{word(lang, 'Include where, when, and what actually happened. The question stays hidden for now.', 'Yer, zaman ve olayın ne olduğunu söyle. Soru şimdilik gizli.')}</p>
    <div className="season-actions"><Primary onClick={() => { setPhase('question'); setDeadline(null); }}>{left > 0 ? word(lang, 'Story told', 'Anı anlatıldı') : word(lang, 'Reveal question', 'Soruyu göster')}</Primary>
    <Secondary onClick={() => advance(false)}>{word(lang, 'Skip story', 'Anıyı geç')}</Secondary></div></section>;
  return <section className="season-panel"><p className="season-muted">{players[listener]} · {word(lang, 'answer out loud', 'sesli yanıtla')}</p><h2>{show(lang, detail)}</h2>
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
  return <section className="season-panel"><p className="season-muted">{players[turn]} · {word(lang, 'Move', 'Hamle')} {Math.min(step + 1, suns.length)}/{suns.length}</p>
    <h2>{word(lang, 'Don’t Melt', 'Erime Sakın')}</h2>
    <p><strong>{word(lang, 'Heat', 'Sıcaklık')}: {heat}/7</strong> · <strong>{word(lang, 'Snow', 'Kar')}: {snow}</strong></p>
    <progress value={Math.min(7, heat)} max={7} aria-label={word(lang, 'Heat level', 'Sıcaklık seviyesi')} />
    {done ? <><p>{melted ? word(lang, 'Melted! No points this turn.', 'Eridin! Bu tur puan yok.') : word(lang, 'Made it through the heat.', 'Sıcağı atlatmayı başardın.')}</p><Primary onClick={finish}>{word(lang, 'Continue', 'Devam et')}</Primary></> :
      <div className="season-actions">
        <Primary onClick={() => { setHeat(nextHeat(heat, 'gather', suns[step])); setSnow(snow + 1); setStep(step + 1); }}>{word(lang, 'Gather snow', 'Kar topla')} · +{suns[step]} {word(lang, 'heat', 'sıcaklık')}</Primary>
        <Secondary onClick={() => { setHeat(nextHeat(heat, 'shade', suns[step])); setStep(step + 1); }}>{word(lang, 'Cool in shade', 'Gölgede serinle')} · −2 {word(lang, 'heat', 'sıcaklık')}</Secondary>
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
  const style: CSSProperties = { touchAction: 'none', width: '100%', aspectRatio: '360 / 230', display: 'block', background: '#fff8e7', border: '2px solid #c9a569', borderRadius: 14, userSelect: 'none' };
  return <>
    <svg viewBox="0 0 360 230" preserveAspectRatio="none" style={style} role="img" aria-label={word(lang, 'Pictionary drawing board', 'Çiz Bakalım çizim tahtası')} onPointerDown={start} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
      {strokes.map((stroke, i) => stroke.length === 1 ?
        <circle key={i} cx={stroke[0][0]} cy={stroke[0][1]} r="2.5" fill="#17362a" /> :
        <polyline key={i} points={stroke.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#17362a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>)}
    </svg>
    <div className="season-actions"><Secondary disabled={disabled || !strokes.length} onClick={() => { live.current = null; setStrokes((s) => s.slice(0, -1)); }}>{word(lang, 'Undo stroke', 'Son çizgiyi geri al')}</Secondary></div>
  </>;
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
  if (phase === 'secret') return <section className="season-panel"><p className="season-muted">{word(lang, 'Artist only', 'Sadece çizen baksın')}</p><h2>{show(lang, target)}</h2><div className="season-actions">
    <Primary onClick={() => { setDeadline(Date.now() + 40_000); setPhase('draw'); }}>{word(lang, 'Hide word and draw', 'Kelimeyi gizle ve çiz')}</Primary>
    <Secondary disabled={skipIndex >= 1} onClick={() => setSkipIndex(1)}>{word(lang, 'New word (once)', 'Yeni kelime (bir kez)')}</Secondary>
  </div></section>;
  const expired = Boolean(deadline && Date.now() >= deadline);
  if (phase === 'draw') return <section className="season-panel"><p className="season-muted" role="timer">{players[turn]} · {seasonSeconds(lang,left)}</p><h2>{word(lang, 'Draw now', 'Çizmeye başla')}</h2>
    <DrawingPad {...{ strokes, setStrokes, lang }} disabled={expired} />
    <div className="season-actions">
      <Primary disabled={expired || !strokes.length} onClick={() => { if (deadline && Date.now() < deadline) setPhase('judge'); }}>{word(lang, 'Someone guessed it', 'Biri doğru bildi')}</Primary>
      <Secondary onClick={() => advance()}>{expired ? word(lang, 'Time’s up · next', 'Süre doldu · sıradaki') : word(lang, 'Pass · no points', 'Pas · puan yok')}</Secondary>
    </div></section>;
  if (teamMode) return <section className="season-panel"><h2>{show(lang,target)}</h2><div className="season-actions">
    <Primary onClick={()=>advance(turn)}>{word(lang, 'Active team guessed · +1', 'Sıradaki takım bildi · +1')}</Primary>
    <Secondary onClick={()=>advance()}>{word(lang, 'No point · next', 'Puan yok · sıradaki')}</Secondary>
  </div></section>;
  return <section className="season-panel"><h2>{show(lang, target)}</h2><p>{word(lang, 'Who guessed it first?', 'İlk kim bildi?')}</p><div className="season-actions">
    {players.map((name, i) => i !== turn ? <Primary key={i} onClick={() => advance(i)}>{name} · +1</Primary> : null)}
    <Secondary onClick={() => advance()}>{word(lang, 'Nobody · next', 'Kimse · sıradaki')}</Secondary>
  </div></section>;
}

export function reindeerCode(seed: number, leg: number): number[] {
  return Array.from({ length: 3 + leg }, (_, i) => seasonalShuffle([0, 1, 2, 3], seed ^ Math.imul(1 + leg * 12 + i, 1911520717))[0]);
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
  if (phase === 'memorize') return <section className="season-panel"><p className="season-muted" role="timer">{players[turn]} · {seasonSeconds(lang,left)}</p><h2>{word(lang, 'Memorize these commands', 'Komutları ezberle')}</h2>
    <ol>{code.map((command, i) => <li key={i}>{show(lang, motion[command])}</li>)}</ol>
  </section>;
  if (phase === 'recall') return <section className="season-panel"><p className="season-muted">{players[turn]} · {leg + 1}/3</p><h2>{word(lang, 'Replay the sequence', 'Komutları tekrarla')}</h2><p>{cursor + 1}/{code.length}</p>
    <div className="season-actions">{motion.map((command, i) => <Secondary key={i} onClick={() => {
      if (i !== code[cursor]) { setMatched(false); setPhase('result'); }
      else if (cursor + 1 === code.length) {
        setMatched(true); setScores(scores.map((s, p) => p === turn ? s + 1 : s)); setPhase('result');
      } else setCursor(cursor + 1);
    }}>{show(lang, command)}</Secondary>)}</div>
  </section>;
  return <section className="season-panel"><h2>{matched ? word(lang, 'Perfect flight! · +1', 'Kusursuz uçuş! · +1') : word(lang, 'Wrong command · +0', 'Yanlış komut · +0')}</h2>
    <p>{code.map((command) => show(lang, motion[command])).join(' → ')}</p>
    <Primary onClick={() => {
      setCursor(0); setMatched(false);
      if (leg >= 2) { setLeg(0); setTurn(turn + 1); setPhase('pass'); }
      else { setLeg(leg + 1); startMemory(); }
    }}>{word(lang, 'Continue', 'Devam et')}</Primary>
  </section>;
}

export function YearGames(props: GamePanelProps) {
  switch (props.id) {
    case 'midnight-rush': return <MidnightRush key={props.seed} {...props} />;
    case 'predict-2027': return <Predict2027 key={props.seed} {...props} />;
    case 'resolution-guess': return <ResolutionGuess key={props.seed} {...props} />;
    case 'year-in-review': return <YearReview key={props.seed} {...props} />;
    case 'dont-melt': return <DontMelt key={props.seed} {...props} />;
    case 'christmas-pictionary': return <Pictionary key={props.seed} {...props} />;
    case 'reindeer-challenge': return <ReindeerChallenge key={props.seed} {...props} />;
    default: throw new Error(`Unknown year game: ${props.id}`);
  }
}
