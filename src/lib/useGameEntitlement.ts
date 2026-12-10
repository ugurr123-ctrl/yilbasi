import { useEffect, useState } from 'react';
import type { PremiumBridge } from './premium';

export function useGameEntitlement(native: boolean, bridge: PremiumBridge): boolean {
  const [verifiedActive, setVerifiedActive] = useState(false);
  useEffect(() => {
    let mounted = true;
    let revision = 0;
    setVerifiedActive(false);
    if (!native) return;
    const refresh = async () => {
      const version = ++revision;
      try {
        const result = await bridge.getStatus();
        if (mounted && version === revision) setVerifiedActive(result.configured === true && result.active === true);
      } catch {
        if (mounted && version === revision) setVerifiedActive(false);
      }
    };
    const listener = bridge.addListener('statusChanged', () => { if (mounted) void refresh(); });
    // Never use browser storage or assume a retained JS event is proof of an entitlement.
    void listener.then(() => { if (mounted) void refresh(); }, () => {});
    void refresh();
    const onForeground = () => { if (document.visibilityState === 'visible') void refresh(); };
    document.addEventListener('visibilitychange', onForeground);
    window.addEventListener('focus', onForeground);
    const timer = window.setInterval(onForeground, 30_000);
    return () => {
      mounted = false;
      revision++;
      document.removeEventListener('visibilitychange', onForeground);
      window.removeEventListener('focus', onForeground);
      window.clearInterval(timer);
      void listener.then((handle) => handle.remove(), ()=>{}).catch(()=>{});
    };
  }, [native, bridge]);
  return native && verifiedActive;
}
