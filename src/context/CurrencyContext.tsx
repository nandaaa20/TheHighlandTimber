import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CurrencyCode } from '@/types/hotel';
import { formatCurrency } from '@/utils/booking';
import { TRANSLATIONS, type Locale, type TranslationDict } from '@/i18n/translations';

const LOCALE_STORAGE_KEY = 'highland_timber_currency_v1';

interface CurrencyContextValue {
  currency: CurrencyCode;
  locale: Locale;
  t: TranslationDict;
  setCurrency: (currency: CurrencyCode) => void;
  toggleCurrency: () => void;
  toggleLocale: () => void;
  formatPrice: (amountUsd: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function loadInitialCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'USD';
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return saved === 'IDR' ? 'IDR' : 'USD';
  } catch {
    return 'USD';
  }
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>(loadInitialCurrency);
  const [locale, setLocale] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem('highland_timber_language_v1');
      if (saved === 'id' || saved === 'en') return saved;
    } catch {
      return 'en';
    }
    return currency === 'IDR' ? 'id' : 'en';
  });
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, currency);
      window.localStorage.setItem('highland_timber_language_v1', locale);
    } catch {
      // Ignore storage errors in restricted environments
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [currency, locale]);

  const toggleCurrency = () => {
    setCurrency((prev) => (prev === 'USD' ? 'IDR' : 'USD'));
  };

  const formatPrice = (amountUsd: number) => formatCurrency(amountUsd, currency);

  return (
    <CurrencyContext.Provider value={{ currency, locale, t, setCurrency, toggleCurrency, toggleLocale: () => setLocale((current) => current === 'en' ? 'id' : 'en'), formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return ctx;
}
