// Services paid separately from the membership. Prices in MDL.
import type { L } from './directions';

export type Service = {
  id: string; // Telegram param for bookable ones: serv_{id}
  name: L;
  detail: L | null;
  price: number;
  bookable?: boolean;
};

export const services: Service[] = [
  { id: 'masaj30', name: { ro: 'Masaj de spate', ru: 'Массаж спины' }, detail: { ro: '30 min', ru: '30 мин' }, price: 350, bookable: true },
  { id: 'masaj60', name: { ro: 'Masaj general', ru: 'Общий массаж' }, detail: { ro: '60 min', ru: '60 мин' }, price: 500, bookable: true },
  { id: 'solariu', name: { ro: 'Solariu', ru: 'Солярий' }, detail: { ro: '1 minut', ru: '1 минута' }, price: 7 },
  { id: 'solariu30', name: { ro: 'Abonament la solariu', ru: 'Абонемент в солярий' }, detail: { ro: '30 de minute', ru: '30 минут' }, price: 160 },
  { id: 'stikini', name: { ro: 'Stikini', ru: 'Стикини' }, detail: { ro: 'stickere de protecție', ru: 'защитные наклейки' }, price: 5 },
  { id: 'inghetare', name: { ro: 'Înghețarea abonamentului', ru: 'Заморозка абонемента' }, detail: { ro: '30 de zile', ru: '30 дней' }, price: 200 },
  { id: 'transfer', name: { ro: 'Transferul abonamentului', ru: 'Переоформление абонемента' }, detail: { ro: 'pe altă persoană', ru: 'на другого человека' }, price: 500 },
];

export const serviceById = Object.fromEntries(services.map((s) => [s.id, s]));
