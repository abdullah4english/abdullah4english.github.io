import type { Lang, Text } from './types';

const KEY = 'flLang';
let lang: Lang = 'tr';
try {
  lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'tr';
} catch { /* storage blocked */ }

const listeners: Array<() => void> = [];

export const getLang = (): Lang => lang;

export function toggleLang(): void {
  lang = lang === 'tr' ? 'en' : 'tr';
  try { localStorage.setItem(KEY, lang); } catch { /* ignore */ }
  document.documentElement.lang = lang;
  listeners.forEach((f) => f());
}

export function onLang(f: () => void): void { listeners.push(f); }

/** Pick a string for the current language. */
export const t = (tr: string, en: string): string => (lang === 'en' ? en : tr);

/** Resolve a bilingual field or plain string. */
export function L(x: Text | undefined): string {
  if (!x) return '';
  if (typeof x === 'string') return x;
  return (lang === 'en' ? x.en || x.tr : x.tr || x.en) || '';
}

export function levelName(v?: string): string {
  const m: Record<string, [string, string]> = { beginner: ['Başlangıç', 'Beginner'], basic: ['Temel', 'Basic'] };
  const e = v ? m[v] : undefined;
  return e ? e[lang === 'en' ? 1 : 0] : v || '';
}
