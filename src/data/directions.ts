export type Lang = 'ro' | 'ru';
export type DirectionId = 'miscare' | 'energie' | 'stare';
export type L = { ro: string; ru: string };

export type Extra = { id: string; name: L; text: L };

export type Direction = {
  id: DirectionId;
  slug: L; // URL segment per language
  param: string; // Telegram trial param suffix
  word: L;
  subtitle: L;
  intro: L;
  icon: 'dumbbell' | 'pulse' | 'lotus';
  extras: Extra[];
  photo: string; // key in photos.ts
  plans: string[]; // ids from plans.ts shown on the direction page
  training?: boolean; // also show the personal training prices
};

export const directions: Direction[] = [
  {
    id: 'miscare',
    slug: { ro: 'miscare', ru: 'dvizhenie' },
    param: 'miscare',
    word: { ro: 'Mișcare', ru: 'Движение' },
    subtitle: { ro: 'Sală de forță & antrenor personal', ru: 'Тренажёрный зал и персональный тренер' },
    intro: {
      ro: 'Fiare, aparate și un antrenor care îți face planul. Vii pentru forță, formă sau spate sănătos și pleci știind exact ce ai lucrat.',
      ru: 'Железо, тренажёры и тренер, который составит план под вас. Приходите за силой, формой или здоровой спиной и уходите с пониманием, что именно проработали.',
    },
    icon: 'dumbbell',
    photo: 'miscare',
    plans: ['12luni'],
    training: true,
    extras: [
      {
        id: 'floor',
        name: { ro: 'Sala de forță', ru: 'Тренажёрный зал' },
        text: {
          ro: 'Peste 20 de tipuri de aparate și echipament. Lucrezi singur sau cu antrenorul.',
          ru: 'Больше 20 видов тренажёров и оборудования. Занимайтесь сами или с тренером.',
        },
      },
      {
        id: 'pt',
        name: { ro: 'Antrenor personal', ru: 'Персональный тренер' },
        text: {
          ro: 'Program făcut pentru tine și tehnică corectă de la prima ședință.',
          ru: 'Программа под вас и правильная техника с первого занятия.',
        },
      },
    ],
  },
  {
    id: 'energie',
    slug: { ro: 'energie', ru: 'energiya' },
    param: 'energie',
    word: { ro: 'Energie', ru: 'Энергия' },
    subtitle: { ro: 'Antrenamente de grup intense', ru: 'Интенсивные групповые тренировки' },
    intro: {
      ro: 'O oră în ritm alert, cu grupul și antrenorul lângă tine. Transpiri, numeri repetările și uiți de telefon.',
      ru: 'Час в быстром темпе, рядом группа и тренер. Пот, счёт повторов и никакого телефона.',
    },
    icon: 'pulse',
    photo: 'energie',
    plans: ['12luni', '6luni', '3luni', '1luna'],
    extras: [
      {
        id: 'tabletennis',
        name: { ro: 'Tenis de masă', ru: 'Настольный теннис' },
        text: {
          ro: 'Masă de tenis în club, pentru un meci înainte sau după antrenament.',
          ru: 'Теннисный стол в клубе, чтобы сыграть партию до или после тренировки.',
        },
      },
    ],
  },
  {
    id: 'stare',
    slug: { ro: 'stare-de-bine', ru: 'garmoniya' },
    param: 'stare-de-bine',
    word: { ro: 'Stare de bine', ru: 'Гармония' },
    subtitle: { ro: 'Yoga, pilates & recuperare', ru: 'Йога, пилатес и восстановление' },
    intro: {
      ro: 'Mișcări lente, respirație și un corp care nu mai doare. Pentru zilele în care vrei să te aduni, nu să te storci.',
      ru: 'Медленные движения, дыхание и тело, которое больше не болит. Для дней, когда хочется собраться, а не выжать себя.',
    },
    icon: 'lotus',
    photo: 'stare',
    plans: ['12luni', '6luni', '3luni', '1luna'],
    extras: [
      {
        id: 'massage',
        name: { ro: 'Masaj', ru: 'Массаж' },
        text: {
          ro: 'Masaj după antrenament sau ca pauză separată de la birou.',
          ru: 'Массаж после тренировки или как отдельная пауза от офиса.',
        },
      },
      {
        id: 'solarium',
        name: { ro: 'Solariu', ru: 'Солярий' },
        text: {
          ro: 'Solariu în club, la minut sau cu abonament de 30 de minute.',
          ru: 'Солярий в клубе, поминутно или по абонементу на 30 минут.',
        },
      },
    ],
  },
];

export const directionById = Object.fromEntries(directions.map((d) => [d.id, d])) as Record<DirectionId, Direction>;
