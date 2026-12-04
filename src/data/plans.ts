// Official price list, updated 30.08.2026. All prices in MDL. Each price is typed here once; per-month values are computed.
export type Plan = {
  id: string; // Telegram param: abon_{id}, abon_{id}_st for the reduced price
  months: number | null; // null = a single visit
  price: number;
  priceReduced: number | null; // student / 70+
  best?: boolean;
};

export const plans: Plan[] = [
  { id: '12luni', months: 12, price: 7700, priceReduced: 6500, best: true },
  { id: '6luni', months: 6, price: 4700, priceReduced: 4100 },
  { id: '3luni', months: 3, price: 2600, priceReduced: 2200 },
  { id: '1luna', months: 1, price: 990, priceReduced: 880 },
  { id: 'vizita', months: null, price: 200, priceReduced: null },
];

// Memberships with a number of visits. Telegram param: viz_{visits}
export type VisitPack = { visits: number; months: number; price: number };

export const visitPacks: VisitPack[] = [
  { visits: 10, months: 1, price: 800 },
  { visits: 20, months: 6, price: 1700 },
  { visits: 45, months: 12, price: 3200 },
];
