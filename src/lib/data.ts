// Derived values. Nothing here is typed by hand; it is all computed from src/data.
import { schedule, type Slot } from '../data/schedule';
import { classes, classById, type ClassGroup } from '../data/classes';
import { trainers } from '../data/trainers';
import type { Plan } from '../data/plans';
import { dayCodes } from '../data/ui';
import { site } from '../data/site';

export const totalClassesPerWeek = schedule.length;
export const trainerCount = trainers.length;

export const groupOf = (s: Slot): ClassGroup => classById[s.classId].group;
export const slotsFor = (g: ClassGroup) => schedule.filter((s) => groupOf(s) === g);
export const countFor = (g: ClassGroup) => slotsFor(g).length;
export const timesPerWeek = (classId: string) => schedule.filter((s) => s.classId === classId).length;
export const classesIn = (g: ClassGroup) => classes.filter((c) => c.group === g && timesPerWeek(c.id) > 0);
export const slotsOn = (day: number) =>
  schedule.filter((s) => s.day === day).sort((a, b) => a.time.localeCompare(b.time) || a.studio - b.studio);

// Telegram start params: [A-Za-z0-9_-], max 64 chars.
const safe = (p: string) => {
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(p)) throw new Error(`Bad Telegram param: ${p}`);
  return p;
};
export const slotParam = (s: Slot) => safe(`${s.classId}_${dayCodes[s.day]}_${s.time.replace(':', '')}`);
export const trialParam = (what: string) => safe(`trial_${what}`);
export const planParam = (id: string) => safe(`abon_${id}`);

// Price per 30 days including bonus days, rounded to 10 MDL. Null when the period is unknown.
export const perMonth = (p: Plan) =>
  p.days ? Math.round(((p.price / (p.days + p.bonusDays)) * 30) / 10) * 10 : null;

export const formatMDL = (n: number) => n.toLocaleString('ro-MD').replace(/[  .]/g, ' ');

export const tgLink = (param: string) => `https://t.me/${site.telegramBot}?start=${param}`;
