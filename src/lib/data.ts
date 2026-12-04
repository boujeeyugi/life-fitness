// Derived values. Nothing here is typed by hand; it is all computed from src/data.
import { schedule, type Slot } from '../data/schedule';
import { classes, classById, type ClassGroup } from '../data/classes';
import { trainers } from '../data/trainers';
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
export const planParam = (id: string, reduced = false) => safe(`abon_${id}${reduced ? '_st' : ''}`);
export const visitParam = (visits: number) => safe(`viz_${visits}`);
export const trainingParam = (id: string, member: boolean) => safe(`pt_${id}_${member ? 'm' : 'nm'}`);
export const promoParam = (id: string) => safe(`promo_${id}`);
export const serviceParam = (id: string) => safe(`serv_${id}`);

// Price per month, rounded to 10 MDL.
export const perMonth = (price: number, months: number) => Math.round(price / months / 10) * 10;

export const formatMDL = (n: number) => n.toLocaleString('ro-MD').replace(/[  .]/g, ' ');

export const tgLink = (param: string) => `https://t.me/${site.telegramBot}?start=${param}`;

// Summary rows for the booking sheet, as "label=value|label=value" (JSON quotes would be escaped and bloat the page).
export const sheetFacts = (rows: string[][]) => rows.map((r) => r.join('=')).join('|');

// Attributes for a link that opens the booking sheet with a summary (plain Telegram link without JS).
export const bookPrice = (param: string, kind: string, title: string, facts: [string, string][]) => ({
  href: tgLink(param), 'data-book': 'plan', 'data-param': param, 'data-kind': kind, 'data-title': title, 'data-facts': sheetFacts(facts),
});
