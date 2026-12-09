import { Language } from './types';
import { Translations } from './i18n/types';
import { LOCALE_EN, LOCALE_ES, LOCALE_TR } from './i18n/localesCore';
import { LOCALE_DE, LOCALE_FR, LOCALE_IT } from './i18n/localesEurope';
import { LOCALE_AR, LOCALE_PT, LOCALE_RU } from './i18n/localesGlobalA';
import { LOCALE_JA, LOCALE_KO, LOCALE_ZH } from './i18n/localesAsia';

export type { Translations } from './i18n/types';
export {
  detectInitialLanguage,
  getLanguageMeta,
  getLocalizedCountryName,
  isSupportedLanguage,
  LANGUAGE_CODES,
  SUPPORTED_LANGUAGES,
} from './i18n/languages';
export type { LanguageMeta } from './i18n/languages';

export const TRANSLATIONS: Record<Language, Translations> = {
  tr: LOCALE_TR,
  en: LOCALE_EN,
  es: LOCALE_ES,
  fr: LOCALE_FR,
  de: LOCALE_DE,
  it: LOCALE_IT,
  pt: LOCALE_PT,
  ru: LOCALE_RU,
  ar: LOCALE_AR,
  ja: LOCALE_JA,
  ko: LOCALE_KO,
  zh: LOCALE_ZH,
};
