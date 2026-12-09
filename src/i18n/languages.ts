import { Language } from '../types';

export interface LanguageMeta {
  code: Language;
  nativeName: string;
  englishName: string;
  locale: string;
  dir: 'ltr' | 'rtl';
  shortLabel: string;
  dayUnitShort: string;
  welcomeMidnight: (year: number) => string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'tr',
    nativeName: 'Türkçe',
    englishName: 'Turkish',
    locale: 'tr-TR',
    dir: 'ltr',
    shortLabel: 'TR',
    dayUnitShort: 'G',
    welcomeMidnight: (y) => `Hoş geldin ${y}!`,
  },
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    locale: 'en-US',
    dir: 'ltr',
    shortLabel: 'EN',
    dayUnitShort: 'D',
    welcomeMidnight: (y) => `Happy New Year ${y}!`,
  },
  {
    code: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    locale: 'es-ES',
    dir: 'ltr',
    shortLabel: 'ES',
    dayUnitShort: 'D',
    welcomeMidnight: (y) => `¡Feliz Año Nuevo ${y}!`,
  },
  {
    code: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    locale: 'fr-FR',
    dir: 'ltr',
    shortLabel: 'FR',
    dayUnitShort: 'J',
    welcomeMidnight: (y) => `Bonne Année ${y} !`,
  },
  {
    code: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    locale: 'de-DE',
    dir: 'ltr',
    shortLabel: 'DE',
    dayUnitShort: 'T',
    welcomeMidnight: (y) => `Frohes neues Jahr ${y}!`,
  },
  {
    code: 'it',
    nativeName: 'Italiano',
    englishName: 'Italian',
    locale: 'it-IT',
    dir: 'ltr',
    shortLabel: 'IT',
    dayUnitShort: 'G',
    welcomeMidnight: (y) => `Buon Anno ${y}!`,
  },
  {
    code: 'pt',
    nativeName: 'Português',
    englishName: 'Portuguese',
    locale: 'pt-BR',
    dir: 'ltr',
    shortLabel: 'PT',
    dayUnitShort: 'D',
    welcomeMidnight: (y) => `Feliz Ano Novo ${y}!`,
  },
  {
    code: 'ru',
    nativeName: 'Русский',
    englishName: 'Russian',
    locale: 'ru-RU',
    dir: 'ltr',
    shortLabel: 'RU',
    dayUnitShort: 'Д',
    welcomeMidnight: (y) => `С Новым ${y} годом!`,
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    locale: 'ar-SA',
    dir: 'rtl',
    shortLabel: 'AR',
    dayUnitShort: 'ي',
    welcomeMidnight: (y) => `سنة جديدة سعيدة ${y}!`,
  },
  {
    code: 'ja',
    nativeName: '日本語',
    englishName: 'Japanese',
    locale: 'ja-JP',
    dir: 'ltr',
    shortLabel: 'JA',
    dayUnitShort: '日',
    welcomeMidnight: (y) => `あけましておめでとう ${y}！`,
  },
  {
    code: 'ko',
    nativeName: '한국어',
    englishName: 'Korean',
    locale: 'ko-KR',
    dir: 'ltr',
    shortLabel: 'KO',
    dayUnitShort: '일',
    welcomeMidnight: (y) => `새해 복 많이 받으세요 ${y}!`,
  },
  {
    code: 'zh',
    nativeName: '中文',
    englishName: 'Chinese',
    locale: 'zh-CN',
    dir: 'ltr',
    shortLabel: 'ZH',
    dayUnitShort: '天',
    welcomeMidnight: (y) => `${y} 新年快乐！`,
  },
];

export const LANGUAGE_CODES: Language[] = SUPPORTED_LANGUAGES.map((l) => l.code);

export function isSupportedLanguage(val: string | null | undefined): val is Language {
  return Boolean(val && LANGUAGE_CODES.includes(val as Language));
}

export function getLanguageMeta(lang: Language): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];
}

export function detectInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem('midnight_0000_lang');
    if (isSupportedLanguage(saved)) return saved;
  } catch {
    // Ignore storage errors
  }

  try {
    const candidates =
      typeof navigator !== 'undefined'
        ? [...(navigator.languages || []), navigator.language].filter(Boolean)
        : [];
    for (const raw of candidates) {
      const base = raw.toLowerCase().split('-')[0];
      if (isSupportedLanguage(base)) return base;
    }
  } catch {
    // Ignore navigator errors
  }

  return 'en';
}

export function getLocalizedCountryName(code: string, lang: Language, fallbackTr: string, fallbackEn: string): string {
  if (lang === 'tr') return fallbackTr;
  if (lang === 'en') return fallbackEn;
  try {
    const meta = getLanguageMeta(lang);
    const dn = new Intl.DisplayNames([meta.locale], { type: 'region' });
    return dn.of(code) || fallbackEn;
  } catch {
    return fallbackEn;
  }
}
