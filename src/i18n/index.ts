import en from './en.json';
import te from './te.json';

export type TranslationBundle = typeof en;

export const translations = {
  en,
  te,
} as const;

export function getTranslations(lang: 'en' | 'te' | 'both'): TranslationBundle {
  return lang === 'te' ? translations.te : translations.en;
}
