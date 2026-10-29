import type { Lang } from './directions';
import type { PageKey } from '../lib/routes';
import { site } from './site';
import { ui, ruPlural } from './ui';
import { totalClassesPerWeek as n, countFor } from '../lib/data';

// Title and meta description per page and language. Numbers are computed from the data.
export const seo: Record<PageKey, Record<Lang, { title: string; description: string }>> = {
  home: {
    ro: { title: 'Life Fitness Chișinău: sală de fitness, clase de grup, yoga și pilates',
      description: `Sală de forță cu ${site.machineTypes}+ tipuri de aparate, ${ui.ro.classesCount(n)} de grup pe săptămână, yoga, pilates, box și programe pentru copii în Chișinău. Prima ședință e gratuită.` },
    ru: { title: 'Life Fitness Кишинёв: фитнес-клуб, групповые занятия, йога и пилатес',
      description: `Тренажёрный зал, ${site.machineTypes}+ видов тренажёров, ${n} ${ruPlural(n, 'групповое занятие', 'групповых занятия', 'групповых занятий')} в неделю, йога, пилатес, бокс и детские программы в Кишинёве. Первое занятие бесплатно.` },
  },
  miscare: {
    ro: { title: 'Sală de forță și antrenor personal în Chișinău | Life Fitness',
      description: `${site.machineTypes}+ tipuri de aparate, antrenor personal și ${ui.ro.classesCount(countFor('miscare'))} de forță pe săptămână: Glutes, ABS, Body Pump și altele. Prima ședință e gratuită.` },
    ru: { title: 'Тренажёрный зал и персональный тренер в Кишинёве | Life Fitness',
      description: `${site.machineTypes}+ видов тренажёров, персональный тренер и ${countFor('miscare')} ${ruPlural(countFor('miscare'), 'силовое занятие', 'силовых занятия', 'силовых занятий')} в неделю: Glutes, ABS, Body Pump и другие. Первое занятие бесплатно.` },
  },
  energie: {
    ro: { title: 'Antrenamente de grup intense în Chișinău: circuit, box, step | Life Fitness',
      description: `Circuit, Interval, Functional, Step coregrafic și box pentru adulți: ${ui.ro.classesCount(countFor('energie'))} pe săptămână, plus tenis de masă. Prima ședință e gratuită.` },
    ru: { title: 'Интенсивные групповые тренировки в Кишинёве: круговые, бокс, степ | Life Fitness',
      description: `Circuit, Interval, Functional, степ-аэробика и бокс для взрослых: ${ui.ru.classesCount(countFor('energie'))} в неделю, плюс настольный теннис. Первое занятие бесплатно.` },
  },
  stare: {
    ro: { title: 'Yoga și pilates în Chișinău, masaj și solariu | Life Fitness',
      description: `Pilates, yoga, yogalates, Tai Chi, stretching și Healthy Back: ${ui.ro.classesCount(countFor('stare'))} pe săptămână, plus masaj și solariu. Prima ședință e gratuită.` },
    ru: { title: 'Йога и пилатес в Кишинёве, массаж и солярий | Life Fitness',
      description: `Пилатес, йога, йогалатес, тай-чи, стретчинг и «Здоровая спина»: ${ui.ru.classesCount(countFor('stare'))} в неделю, плюс массаж и солярий. Первое занятие бесплатно.` },
  },
  kids: {
    ro: { title: 'Gimnastică, box și stretching pentru copii în Chișinău | Life Kids',
      description: 'Life Kids la Life Fitness: gimnastică, box și stretching pentru copii, cu antrenor. Prima ședință e gratuită.' },
    ru: { title: 'Детская гимнастика, бокс и стретчинг в Кишинёве | Life Kids',
      description: 'Life Kids в Life Fitness: гимнастика, бокс и стретчинг для детей, с тренером. Первое занятие бесплатно.' },
  },
};
