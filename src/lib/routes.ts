import type { Lang, DirectionId } from '../data/directions';
import { directionById } from '../data/directions';

export type PageKey = 'home' | DirectionId | 'kids';

export function pathFor(lang: Lang, key: PageKey): string {
  const base = lang === 'ro' ? '/' : '/ru/';
  if (key === 'home') return base;
  if (key === 'kids') return `${base}life-kids/`;
  return `${base}${directionById[key].slug[lang]}/`;
}

export const otherLang = (lang: Lang): Lang => (lang === 'ro' ? 'ru' : 'ro');
