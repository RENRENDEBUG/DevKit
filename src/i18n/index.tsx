import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { readStorage, writeStorage } from '@/lib/storage';
import { en } from './locales/en';
import { zhCN } from './locales/zh-CN';

export const LANGUAGES = [
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'zh-CN', label: '简体中文', shortLabel: '中文' },
] as const;

export type Language = (typeof LANGUAGES)[number]['code'];

type Widen<T> = T extends string ? string : { [K in keyof T]: Widen<T[K]> };
export type Translations = Widen<typeof en>;

type DotKeys<T> = T extends string
  ? never
  : {
      [K in keyof T & string]: T[K] extends string ? K : `${K}.${DotKeys<T[K]>}`;
    }[keyof T & string];

export type TranslationKey = DotKeys<Translations>;

export const translations: Record<Language, Translations> = {
  en,
  'zh-CN': zhCN,
};

const STORAGE_KEY = 'devkit-language';

function lookup(dictionary: unknown, key: string): string | undefined {
  let current: unknown = dictionary;
  for (const segment of key.split('.')) {
    if (typeof current !== 'object' || current === null) return undefined;
    current = (current as Record<string, unknown>)[segment];
  }
  return typeof current === 'string' ? current : undefined;
}

/** Translate a key outside React (used by metadata helpers and tests). */
export function translate(
  language: Language,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  const value = lookup(translations[language], key) ?? lookup(translations.en, key) ?? key;
  if (!params) return value;
  return value.replace(/\{\{(\w+)\}\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

export function isLanguage(value: string | null): value is Language {
  return value === 'en' || value === 'zh-CN';
}

interface I18nContextValue {
  language: Language;
  /** BCP 47 locale used by Intl APIs. */
  locale: string;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getInitialLanguage(): Language {
  const stored = readStorage(STORAGE_KEY);
  return isLanguage(stored) ? stored : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    writeStorage(STORAGE_KEY, language);
  }, [language]);

  const setLanguageSafe = useCallback((next: Language) => {
    setLanguage(next);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage((current) => (current === 'en' ? 'zh-CN' : 'en'));
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) =>
      translate(language, key, params),
    [language],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      locale: language === 'zh-CN' ? 'zh-CN' : 'en-US',
      setLanguage: setLanguageSafe,
      toggleLanguage,
      t,
    }),
    [language, setLanguageSafe, toggleLanguage, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used inside <I18nProvider>');
  }
  return context;
}
