import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import i18nData from '../data/i18n.json';
import { Locale } from '../types';

const STORAGE_KEY = 'nixzzon_lang';

type I18nDictionary = typeof i18nData.en;

interface LanguageContextValue {
  lang: Locale;
  setLang: (next: Locale) => void;
  toggleLang: () => void;
  t: I18nDictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function resolveInitialLang(): Locale {
  if (typeof window === 'undefined') return 'en';
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  if (urlLang === 'ru' || urlLang === 'en') {
    return urlLang;
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'ru' || saved === 'en') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<Locale>(resolveInitialLang);

  const syncBrowserState = useCallback((targetLang: Locale) => {
    if (typeof window === 'undefined') return;
    document.documentElement.lang = targetLang;
    try {
      localStorage.setItem(STORAGE_KEY, targetLang);
    } catch {
      // ignore storage errors
    }
    const url = new URL(window.location.href);
    if (targetLang === 'ru') {
      url.searchParams.set('lang', 'ru');
    } else {
      url.searchParams.delete('lang');
    }
    window.history.replaceState({}, '', url.toString());
  }, []);

  useEffect(() => {
    syncBrowserState(lang);
  }, [lang, syncBrowserState]);

  const setLang = useCallback((next: Locale) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'ru' : 'en'));
  }, []);

  const t = i18nData[lang];

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
