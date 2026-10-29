import type { DirectionId, L } from './directions';

export type ClassGroup = DirectionId | 'kids';

export type GymClass = {
  id: string; // used in Telegram params, letters only
  name: L;
  group: ClassGroup;
  intensity: 1 | 2 | 3;
  text: L;
};

// Names: RU translations per the owner's list, the rest stay in Latin script.
export const classes: GymClass[] = [
  // Mișcare
  { id: 'glutes', name: { ro: 'Glutes', ru: 'Glutes' }, group: 'miscare', intensity: 2,
    text: { ro: 'Fesieri și picioare, cu benzi și greutăți.', ru: 'Ягодицы и ноги, с резинками и весом.' } },
  { id: 'abs', name: { ro: 'ABS', ru: 'ABS' }, group: 'miscare', intensity: 2,
    text: { ro: 'Abdomen lucrat din toate unghiurile.', ru: 'Пресс со всех сторон.' } },
  { id: 'totalbody', name: { ro: 'Total Body', ru: 'Total Body' }, group: 'miscare', intensity: 2,
    text: { ro: 'Tot corpul într-o oră, de la umeri la gambe.', ru: 'Всё тело за час, от плеч до икр.' } },
  { id: 'upperbody', name: { ro: 'Upper Body', ru: 'Upper Body' }, group: 'miscare', intensity: 2,
    text: { ro: 'Spate, piept, umeri și brațe.', ru: 'Спина, грудь, плечи и руки.' } },
  { id: 'bodysculpt', name: { ro: 'Body Sculpt', ru: 'Body Sculpt' }, group: 'miscare', intensity: 2,
    text: { ro: 'Tonifiere cu greutăți mici și multe repetări.', ru: 'Тонус с небольшим весом и большим числом повторов.' } },
  { id: 'bodypump', name: { ro: 'Body Pump', ru: 'Body Pump' }, group: 'miscare', intensity: 3,
    text: { ro: 'Bară cu discuri, pe muzică, pentru forță și rezistență.', ru: 'Штанга под музыку, на силу и выносливость.' } },
  { id: 'core', name: { ro: 'Core Training', ru: 'Core Training' }, group: 'miscare', intensity: 2,
    text: { ro: 'Mușchii profunzi ai trunchiului, pentru postură și spate.', ru: 'Глубокие мышцы корпуса, для осанки и спины.' } },
  // Energie
  { id: 'circuit', name: { ro: 'Circuit Training', ru: 'Circuit Training' }, group: 'energie', intensity: 3,
    text: { ro: 'Stații una după alta, fără pauze lungi.', ru: 'Станции одна за другой, без долгих пауз.' } },
  { id: 'interval', name: { ro: 'Interval Training', ru: 'Interval Training' }, group: 'energie', intensity: 3,
    text: { ro: 'Reprize scurte la maximum, apoi recuperare.', ru: 'Короткие отрезки на максимум, затем отдых.' } },
  { id: 'functional', name: { ro: 'Functional', ru: 'Functional' }, group: 'energie', intensity: 3,
    text: { ro: 'Mișcări din viața reală: ridici, împingi, sari.', ru: 'Движения из жизни: поднять, толкнуть, прыгнуть.' } },
  { id: 'step', name: { ro: 'Step coregrafic', ru: 'Степ-аэробика' }, group: 'energie', intensity: 2,
    text: { ro: 'Pași pe platformă și coregrafie pe muzică.', ru: 'Шаги на платформе и связки под музыку.' } },
  { id: 'box', name: { ro: 'Box (adulți)', ru: 'Бокс для взрослых' }, group: 'energie', intensity: 3,
    text: { ro: 'Tehnică de box, lucru la sac și condiție fizică.', ru: 'Техника бокса, работа на мешке и функционалка.' } },
  // Stare de bine
  { id: 'pilates', name: { ro: 'Pilates', ru: 'Пилатес' }, group: 'stare', intensity: 1,
    text: { ro: 'Control, postură și un abdomen care ține spatele.', ru: 'Контроль, осанка и пресс, который держит спину.' } },
  { id: 'yoga', name: { ro: 'Yoga', ru: 'Йога' }, group: 'stare', intensity: 1,
    text: { ro: 'Asane, respirație și flexibilitate, în ritmul tău.', ru: 'Асаны, дыхание и гибкость в вашем темпе.' } },
  { id: 'yogalates', name: { ro: 'Yogalates', ru: 'Йогалатес' }, group: 'stare', intensity: 2,
    text: { ro: 'Yoga și pilates în aceeași oră.', ru: 'Йога и пилатес за одно занятие.' } },
  { id: 'taichi', name: { ro: 'Tai Chi', ru: 'Тай-чи' }, group: 'stare', intensity: 1,
    text: { ro: 'Mișcări lente și echilibru. Potrivit la orice vârstă.', ru: 'Медленные движения и баланс. Подходит в любом возрасте.' } },
  { id: 'stretching', name: { ro: 'Stretching', ru: 'Стретчинг' }, group: 'stare', intensity: 1,
    text: { ro: 'Întinderi pentru mușchi lungi și articulații libere.', ru: 'Растяжка для длинных мышц и свободных суставов.' } },
  { id: 'healthyback', name: { ro: 'Healthy Back', ru: 'Здоровая спина' }, group: 'stare', intensity: 1,
    text: { ro: 'Exerciții blânde pentru spate, după o zi la birou.', ru: 'Мягкие упражнения для спины после дня в офисе.' } },
  { id: 'fitball', name: { ro: 'Fitball Stability', ru: 'Фитбол' }, group: 'stare', intensity: 1,
    text: { ro: 'Echilibru și stabilitate pe minge mare.', ru: 'Баланс и стабильность на большом мяче.' } },
  // Life Kids
  { id: 'gymkids', name: { ro: 'Gimnastică pentru copii', ru: 'Детская гимнастика' }, group: 'kids', intensity: 2,
    text: { ro: 'Coordonare, flexibilitate și forță, prin joacă.', ru: 'Координация, гибкость и сила через игру.' } },
];

export const classById = Object.fromEntries(classes.map((c) => [c.id, c])) as Record<string, GymClass>;
