// Weekly group schedule, from the gym poster. Day: 1 = Monday ... 6 = Saturday. Sunday has no classes.
// Studio: 1 = Sala 1, 3 = Sala 3. Times are Europe/Chisinau.
export type Slot = { day: 1 | 2 | 3 | 4 | 5 | 6; time: string; classId: string; studio: 1 | 3 };

export const schedule: Slot[] = [
  { day: 1, time: '09:00', classId: 'pilates', studio: 1 },
  { day: 1, time: '10:00', classId: 'glutes', studio: 3 },
  { day: 1, time: '11:00', classId: 'taichi', studio: 1 },
  { day: 1, time: '18:00', classId: 'fitball', studio: 3 },
  { day: 1, time: '19:00', classId: 'totalbody', studio: 3 },
  { day: 1, time: '19:00', classId: 'yoga', studio: 1 },
  { day: 1, time: '20:00', classId: 'pilates', studio: 3 },

  { day: 2, time: '09:00', classId: 'pilates', studio: 1 },
  { day: 2, time: '18:00', classId: 'core', studio: 3 },
  { day: 2, time: '18:00', classId: 'gymkids', studio: 1 },
  { day: 2, time: '19:00', classId: 'circuit', studio: 3 },
  { day: 2, time: '20:00', classId: 'stretching', studio: 3 },
  { day: 2, time: '20:00', classId: 'box', studio: 1 },

  { day: 3, time: '09:00', classId: 'pilates', studio: 1 },
  { day: 3, time: '10:00', classId: 'abs', studio: 3 },
  { day: 3, time: '11:00', classId: 'taichi', studio: 1 },
  { day: 3, time: '18:00', classId: 'bodysculpt', studio: 3 },
  { day: 3, time: '19:00', classId: 'upperbody', studio: 3 },
  { day: 3, time: '19:00', classId: 'yoga', studio: 1 },
  { day: 3, time: '20:00', classId: 'yogalates', studio: 3 },

  { day: 4, time: '09:00', classId: 'pilates', studio: 1 },
  { day: 4, time: '18:00', classId: 'functional', studio: 3 },
  { day: 4, time: '18:00', classId: 'gymkids', studio: 1 },
  { day: 4, time: '19:00', classId: 'interval', studio: 3 },
  { day: 4, time: '20:00', classId: 'healthyback', studio: 3 },
  { day: 4, time: '20:00', classId: 'box', studio: 1 },

  { day: 5, time: '09:00', classId: 'pilates', studio: 1 },
  { day: 5, time: '10:00', classId: 'totalbody', studio: 3 },
  { day: 5, time: '11:00', classId: 'taichi', studio: 1 },
  { day: 5, time: '18:00', classId: 'bodypump', studio: 3 },
  { day: 5, time: '19:00', classId: 'step', studio: 3 },
  { day: 5, time: '19:00', classId: 'yoga', studio: 1 },
  { day: 5, time: '20:00', classId: 'stretching', studio: 3 },

  { day: 6, time: '10:00', classId: 'yoga', studio: 1 },
];
