import type { L } from './directions';

export type Perk =
  | { type: 'solarium'; minutes: number }
  | { type: 'pt'; count: number }
  | { type: 'massage'; count: number; minutes: number }
  | { type: 'invites'; count: number }
  | { type: 'access'; from: string; to: string };

export type Plan = {
  id: string; // Telegram param: abon_{id}
  name: L;
  price: number; // MDL
  days: number | null; // base length in days; null when the period is not stated
  bonusDays: number;
  perks: Perk[];
  best?: boolean;
};

export const plans: Plan[] = [
  { id: '12luni', name: { ro: '12 luni', ru: '12 месяцев' }, price: 8800, days: 365, bonusDays: 90, best: true,
    perks: [
      { type: 'solarium', minutes: 30 },
      { type: 'pt', count: 1 },
      { type: 'massage', count: 1, minutes: 30 },
      { type: 'invites', count: 5 },
    ] },
  { id: '6luni', name: { ro: '6 luni', ru: '6 месяцев' }, price: 5100, days: 183, bonusDays: 30,
    perks: [
      { type: 'solarium', minutes: 30 },
      { type: 'pt', count: 1 },
      { type: 'invites', count: 3 },
    ] },
  { id: '3luni', name: { ro: '3 luni', ru: '3 месяца' }, price: 3000, days: 91, bonusDays: 14,
    perks: [
      { type: 'solarium', minutes: 30 },
      { type: 'pt', count: 1 },
    ] },
  { id: 'daytime', name: { ro: 'Day Time', ru: 'Day Time' }, price: 499, days: null, bonusDays: 7,
    perks: [
      { type: 'access', from: '08:00', to: '16:00' },
      { type: 'solarium', minutes: 20 },
    ] },
];
