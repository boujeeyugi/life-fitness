// Personal training, 60 minutes per session, paid separately from the membership. Prices in MDL.
import type { L } from './directions';

export type Training = {
  id: string; // Telegram param: pt_{id}_m (member) or pt_{id}_nm (non-member)
  sessions: number;
  split?: boolean;
  member: number; // has an active membership
  nonMember: number;
};

export const training: Training[] = [
  { id: '1', sessions: 1, member: 400, nonMember: 600 },
  { id: '5', sessions: 5, member: 1750, nonMember: 2050 },
  { id: '10', sessions: 10, member: 3500, nonMember: 3800 },
  { id: 'split10', sessions: 10, split: true, member: 5000, nonMember: 5600 },
];

// The price list doesn't explain "Split". Assumed meaning until the owner confirms it.
export const splitNote: L = {
  ro: 'Split: doi oameni se antrenează împreună, cu un singur antrenor.',
  ru: 'Split: двое тренируются вместе с одним тренером.',
};
