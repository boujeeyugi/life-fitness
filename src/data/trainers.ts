import type { DirectionId, L } from './directions';

export type Trainer = {
  id: string;
  name: L;
  role: L;
  directions: DirectionId[]; // where the trainer is shown on direction pages
  photo: string | null; // key in photos.ts, null until a real portrait exists
};

export const trainers: Trainer[] = [
  { id: 'vladimir', name: { ro: 'Vladimir', ru: 'Владимир' },
    role: { ro: 'Antrenor & nutriționist', ru: 'Тренер и нутрициолог' },
    directions: ['miscare'], photo: null },
  { id: 'antonia', name: { ro: 'Antonia', ru: 'Антония' },
    role: { ro: 'Instructor de yoga', ru: 'Инструктор по йоге' },
    directions: ['stare'], photo: null },
  { id: 'tatiana', name: { ro: 'Tatiana', ru: 'Татьяна' },
    role: { ro: 'Nutriționist', ru: 'Нутрициолог' },
    directions: ['miscare', 'stare'], photo: null },
];
