import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Crown, Gift, Sparkles } from 'lucide-react';
import { premiumBridge, type Kind, type Plan, type PremiumBridge } from '../lib/premium';
import { packs } from './premiumPacks';
import './premium.css';

const copy = {
  en: {
    heading:'Christmas Box Premium', lead:'Put one more game on the table.', desc:'Play original bonus decks with friends and family, on one phone.',
    select:'Choose a plan', monthly:'Monthly', annual:'Yearly', active:'Premium is active',
    subscription:'Auto-renews unless cancelled. Manage or cancel anytime in your Apple Account.',
    restore:'Restore purchases', manage:'Manage subscription', back:'Back', skip:'Pass', next:'Next card',
    loading:'Checking the App Store…', unavailable:'App Store plans are unavailable right now.', retry:'Try again',
    failed:'The App Store action could not be completed. Please try again.', pending:'Apple approval is pending. Premium unlocks when it is confirmed.',
    noPurchase:'No active subscription was found for this Apple Account.', cancelled:'Purchase cancelled.',
    bonus:'Bonus games', rules:'Read the card out loud, take answers around the table, then pass the phone. Anyone can pass.',
    play:'Play', another:'Back to bonus games', deckFinished:'That’s a wrap!', privacy:'Privacy Policy', terms:'Terms of Use',
    buy:(price:string,kind:Kind)=>`Subscribe for ${price} / ${kind==='annual'?'year':'month'}`
  },
  tr: {
    heading:'Christmas Box Premium', lead:'Masaya bir oyun daha koy.', desc:'Arkadaşların ve ailenle tek telefonda özgün bonus desteleri oyna.',
    select:'Bir plan seç', monthly:'Aylık', annual:'Yıllık', active:'Premium aktif',
    subscription:'İptal etmediğin sürece otomatik yenilenir. Apple Hesabından istediğin zaman yönetebilir veya iptal edebilirsin.',
    restore:'Satın alımları geri yükle', manage:'Aboneliği yönet', back:'Geri', skip:'Pas', next:'Sonraki kart',
    loading:'App Store kontrol ediliyor…', unavailable:'App Store planları şu anda kullanılamıyor.', retry:'Tekrar dene',
    failed:'App Store işlemi tamamlanamadı. Tekrar dene.', pending:'Apple onayı bekleniyor. Onaylandığında Premium açılacak.',
    noPurchase:'Bu Apple Hesabında aktif abonelik bulunamadı.', cancelled:'Satın alma iptal edildi.',
    bonus:'Bonus oyunlar', rules:'Kartı sesli oku, masadakiler sırayla cevaplasın, sonra telefonu el değiştir. İsteyen pas geçebilir.',
    play:'Oyna', another:'Bonus oyunlara dön', deckFinished:'Tur tamamlandı!', privacy:'Gizlilik Politikası', terms:'Kullanım Koşulları',
    buy:(price:string,kind:Kind)=>`${price} / ${kind==='annual'?'yıl':'ay'} tutarına abone ol`
  },
};

export function PremiumView({ lang, onBack, bridge = premiumBridge }: { lang: string; onBack: () => void; bridge?: PremiumBridge }) {
  const c = lang === 'tr' ? copy.tr : copy.en;
  const locale = lang === 'tr' ? 'tr' : 'en';
  const [active, setActive] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [kind, setKind] = useState<Kind>('annual');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<keyof typeof copy.en | null>(null);
  const [deck, setDeck] = useState<number | null>(null);
  const [card, setCard] = useState(0);
  const action = useRef(false);
  const statusSequence = useRef(0);
  const catalogSequence = useRef(0);
  const generation = useRef(0);
  const selected = plans.find((p) => p.kind === kind) ?? plans[0];
  const refreshStatus = async () => {
    const serial = ++statusSequence.current;
    try {
      const status = await bridge.getStatus();
      if (serial === statusSequence.current) setActive(status.configured && status.active === true);
    } catch {
      if (serial === statusSequence.current) setActive(false);
    }
  };
  const refreshProducts = async () => {
    const serial = ++catalogSequence.current;
    setLoading(true);
    setPlans([]);
    try {
      const response = await bridge.getProducts();
      if (serial === catalogSequence.current) {
        setPlans(['annual','monthly'].flatMap((name) => {
          const p = response.plans.find((plan) => plan.kind === name && Boolean(plan.displayPrice?.trim()));
          return p ? [p] : [];
        }));
      }
    } catch {
      if (serial === catalogSequence.current) setPlans([]);
    } finally {
      if (serial === catalogSequence.current) setLoading(false);
    }
  };
  useEffect(() => {
    let present = true;
    generation.current++;
    const subscriptions = [
      bridge.addListener('statusChanged', (status) => {
        if (!present) return;
        statusSequence.current++;
        setActive(status.active === true);
      }),
      bridge.addListener('storefrontChanged', () => {
        if (present) void refreshProducts();
      }),
    ];
    // Check again after listener registration so a delayed result can't overwrite a transaction update.
    const all = Promise.allSettled(subscriptions);
    void all.then(() => { if (present) void refreshStatus(); });
    void refreshStatus();
    void refreshProducts();
    const foreground = () => { if (document.visibilityState === 'visible') void refreshStatus(); };
    document.addEventListener('visibilitychange', foreground);
    const check = window.setInterval(foreground, 30_000);
    return () => {
      present = false;
      generation.current++;
      statusSequence.current++;
      catalogSequence.current++;
      document.removeEventListener('visibilitychange', foreground);
      window.clearInterval(check);
      void all.then((listeners) => listeners.forEach((listener) => {
        if (listener.status === 'fulfilled') void listener.value.remove().catch(() => {});
      }));
    };
  }, [bridge]);
  useEffect(() => { if (!active) setDeck(null); }, [active]);

  const run = async (intent: 'buy' | 'restore' | 'manage') => {
    if (action.current || (intent === 'buy' && !selected)) return;
    const at = generation.current;
    action.current = true;
    setBusy(true);
    setMessage(null);
    try {
      const result = intent === 'buy' && selected ? await bridge.purchase({ kind:selected.kind })
        : intent === 'restore' ? await bridge.restore() : await bridge.manage();
      if (at !== generation.current) return;
      statusSequence.current++;
      setActive(result.active === true);
      if ('result' in result) {
        if (result.result === 'pending') setMessage('pending');
        else if (result.result === 'cancelled') setMessage('cancelled');
        else if (!result.active) setMessage('failed');
      } else if (intent === 'restore' && !result.active) setMessage('noPurchase');
      void refreshStatus();
    } catch {
      if (at === generation.current) setMessage('failed');
    } finally {
      if (at === generation.current) setBusy(false);
      action.current = false;
    }
  };
  const back = () => deck !== null ? setDeck(null) : onBack();
  const chosenDeck = active && deck !== null ? packs[deck] : null;
  const finished = !!chosenDeck && card >= chosenDeck[locale].cards.length;

  return <main className="cb-premium" dir="ltr" aria-label={c.heading}>
    <div className="cb-premium-shell">
      <button type="button" className="cb-premium-back" onClick={back}><ArrowLeft size={17}/>{c.back}</button>
      <header className="cb-premium-hero">
        <div className="cb-premium-mark" aria-hidden="true"><Sparkles size={20}/><Crown size={42}/><Sparkles size={16}/></div>
        <p className="cb-premium-overline">{c.heading}</p>
        <h1>{chosenDeck ? chosenDeck[locale].title : c.lead}</h1>
        {!chosenDeck && <p>{c.desc}</p>}
      </header>
      {chosenDeck ? <section className="cb-premium-card cb-premium-play">
        {finished ? <>
          <h2>{c.deckFinished}</h2>
          <button className="cb-premium-cta" type="button" onClick={()=>setDeck(null)}>{c.another}</button>
        </> : <>
          <p className="cb-premium-overline">{card+1} / {chosenDeck[locale].cards.length}</p>
          <h2 key={card} aria-live="polite">{chosenDeck[locale].cards[card]}</h2>
          <p>{c.rules}</p>
          <div className="cb-premium-play-actions">
            <button type="button" className="cb-premium-back" onClick={()=>setCard(card+1)}>{c.skip}</button>
            <button type="button" className="cb-premium-cta" onClick={()=>setCard(card+1)}>{c.next}<ArrowRight size={18}/></button>
          </div>
        </>}
      </section> : <>
        {active ? <p className="cb-premium-active"><Check size={20} aria-hidden="true"/>{c.active}</p>
          : <section className="cb-premium-card" aria-label={c.select}>
            <h2>{c.select}</h2>
            {loading ? <p role="status">{c.loading}</p> : plans.length === 0
              ? <><p role="status">{c.unavailable}</p><button className="cb-premium-back" type="button" onClick={refreshProducts}>{c.retry}</button></>
              : <>
                <div className="cb-premium-plans" role="radiogroup" aria-label={c.select}>
                  {plans.map(plan=><label className="cb-premium-plan" key={plan.kind}>
                    <input type="radio" name="christmas-premium-plan" checked={selected?.kind===plan.kind} onChange={()=>setKind(plan.kind)} disabled={busy}/>
                    <span>{c[plan.kind]}</span><strong>{plan.displayPrice}</strong>
                  </label>)}
                </div>
                {selected && <button type="button" className="cb-premium-cta" onClick={()=>void run('buy')} disabled={busy}>{c.buy(selected.displayPrice,selected.kind)}<ArrowRight size={18}/></button>}
                <p className="cb-premium-disclosure">{c.subscription}</p>
              </>}
          </section>}
        <section className="cb-premium-card" aria-label={c.bonus}>
          <h2>{c.bonus}</h2>
          {packs.map((pack,i)=><article className="cb-premium-deck" key={pack.en.title}>
            <Gift size={20} aria-hidden="true"/>
            <div><h3>{pack[locale].title}</h3><p>{pack[locale].description}</p></div>
            {active && <button type="button" className="cb-premium-back" onClick={()=>{setDeck(i);setCard(0);}}>{c.play}</button>}
          </article>)}
        </section>
        {message && <p className="cb-premium-message" role="status">{String(c[message])}</p>}
        <footer className="cb-premium-footer">
          <button type="button" disabled={busy} onClick={()=>void run('restore')}>{c.restore}</button>
          <button type="button" disabled={busy} onClick={()=>void run('manage')}>{c.manage}</button>
          <a href="https://partybox.cloud/christmas-box/privacy/" target="_blank" rel="noopener noreferrer">{c.privacy}</a>
          <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" target="_blank" rel="noopener noreferrer">{c.terms}</a>
        </footer>
      </>}
    </div>
  </main>;
}
