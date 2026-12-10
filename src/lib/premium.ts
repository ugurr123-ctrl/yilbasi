import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
export type Kind = 'monthly' | 'annual';
export interface Plan { kind: Kind; displayPrice: string }
export interface PremiumStatus { active: boolean; configured: boolean }
export interface PremiumBridge {
  getStatus(): Promise<PremiumStatus>;
  getProducts(): Promise<{ plans: Plan[]; annualBetterValue?: boolean }>;
  purchase(options: { kind: Kind }): Promise<{ result: 'purchased' | 'cancelled' | 'pending'; active: boolean }>;
  restore(): Promise<{ active: boolean }>;
  manage(): Promise<{ active: boolean }>;
  addListener(event: 'statusChanged', listener: (status: { active: boolean }) => void): Promise<PluginListenerHandle>;
  addListener(event: 'storefrontChanged', listener: () => void): Promise<PluginListenerHandle>;
}
export const isIOSPremium = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios';
export const premiumBridge = registerPlugin<PremiumBridge>('ChristmasPremium');
