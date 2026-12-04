// Winter holiday promo. To end it, set endsAt (last day included, Chișinău time) or active: false, then rebuild.
import type { L } from './directions';

export type Offer = {
  id: string; // Telegram param: promo_{id}
  months: number; // paid
  free: number; // added for free
  price: number; // MDL
  extra?: L;
  best?: boolean;
};
export type Promo = { active: boolean; startsAt: string | null; endsAt: string | null; title: L; lead: L; line: L; offers: Offer[] };

export const promo: Promo = {
  active: true,
  // ISO dates (YYYY-MM-DD). The poster gives neither; null means no limit.
  startsAt: null,
  endsAt: null,
  title: { ro: 'Ofertă de sărbători', ru: 'Праздничное предложение' },
  lead: {
    ro: 'Cumperi 3 luni și primești una cadou. La 12 luni primești două.',
    ru: 'Купите 3 месяца и получите ещё один в подарок. К 12 месяцам дарим два.',
  },
  line: { ro: 'Ofertă de sărbători: până la 2 luni cadou', ru: 'Акция: до 2 месяцев в подарок' },
  offers: [
    { id: '12p2', months: 12, free: 2, price: 7700, best: true },
    { id: '6p1', months: 6, free: 1, price: 4500, extra: { ro: 'masaj 30 min', ru: 'массаж 30 мин' } },
    { id: '3p1', months: 3, free: 1, price: 2500 },
  ],
};

// Whether the promo runs on the given moment, by the calendar day in Chișinău.
export function promoLive(p: Pick<Promo, 'active' | 'startsAt' | 'endsAt'>, now = new Date()) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Chisinau' }).format(now);
  return p.active && (!p.startsAt || today >= p.startsAt) && (!p.endsAt || today <= p.endsAt);
}
