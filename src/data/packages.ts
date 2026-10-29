import type { L } from './directions';

export type Package = {
  id: string; // Telegram param: abon_{id}
  name: L;
  oldPrice: number;
  price: number;
  items: L[];
};

export const packages: Package[] = [
  {
    id: 'pt10',
    name: { ro: 'Antrenament personal', ru: 'Персональные тренировки' },
    oldPrice: 4000,
    price: 3500,
    items: [
      { ro: '10 ședințe cu antrenorul', ru: '10 занятий с тренером' },
      { ro: 'Plan de alimentație inclus', ru: 'План питания включён' },
      { ro: '1 lună de abonament cadou', ru: '1 месяц абонемента в подарок' },
    ],
  },
  {
    id: 'grup10',
    name: { ro: 'Antrenamente de grup', ru: 'Групповые тренировки' },
    oldPrice: 1200,
    price: 900,
    items: [
      { ro: '10 ședințe la alegere din orar', ru: '10 занятий на выбор по расписанию' },
      { ro: '3 ședințe de solariu', ru: '3 сеанса солярия' },
    ],
  },
];
