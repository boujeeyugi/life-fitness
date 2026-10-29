import type { L } from './directions';

// Life Kids programs. classId links to the schedule; null = times not published yet (shown as "confirmed by phone").
export type KidsProgram = { id: string; name: L; text: L; classId: string | null };

export const kidsPrograms: KidsProgram[] = [
  { id: 'gym', classId: 'gymkids', name: { ro: 'Gimnastică', ru: 'Гимнастика' },
    text: { ro: 'Coordonare, flexibilitate și forță, prin joacă.', ru: 'Координация, гибкость и сила через игру.' } },
  { id: 'box', classId: null, name: { ro: 'Box pentru copii', ru: 'Бокс для детей' },
    text: { ro: 'Tehnică de box pe măsura vârstei, coordonare și disciplină.', ru: 'Техника бокса по возрасту, координация и дисциплина.' } },
  { id: 'stretch', classId: null, name: { ro: 'Stretching pentru copii', ru: 'Стретчинг для детей' },
    text: { ro: 'Flexibilitate și postură, prin exerciții simple.', ru: 'Гибкость и осанка через простые упражнения.' } },
];
