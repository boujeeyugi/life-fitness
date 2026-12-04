// Shared fixtures for the QA suite. The expected schedule is the poster, typed by hand: tests compare the site against it, never against itself.
import type { Page, BrowserContext } from '@playwright/test';

export type Lang = 'ro' | 'ru';
export const pages = [
  { key: 'home', lang: 'ro', path: '/' },
  { key: 'miscare', lang: 'ro', path: '/miscare/' },
  { key: 'energie', lang: 'ro', path: '/energie/' },
  { key: 'stare', lang: 'ro', path: '/stare-de-bine/' },
  { key: 'kids', lang: 'ro', path: '/life-kids/' },
  { key: 'home', lang: 'ru', path: '/ru/' },
  { key: 'miscare', lang: 'ru', path: '/ru/dvizhenie/' },
  { key: 'energie', lang: 'ru', path: '/ru/energiya/' },
  { key: 'stare', lang: 'ru', path: '/ru/garmoniya/' },
  { key: 'kids', lang: 'ru', path: '/ru/life-kids/' },
] as const;
export const pathOf = (key: string, lang: Lang) => pages.find((p) => p.key === key && p.lang === lang)!.path;
export const slug = (p: (typeof pages)[number]) => (p.key === 'home' ? 'home' : p.key);

// Poster: day (1 = Mon … 6 = Sat), time, poster name, studio.
const poster = `
1 09:00 Pilates 1|1 10:00 Glutes 3|1 11:00 Tai Chi 1|1 18:00 Fitball Stability 3|1 19:00 Total Body 3|1 19:00 Yoga 1|1 20:00 Pilates 3
2 09:00 Pilates 1|2 18:00 Core Training 3|2 18:00 Gymnastics Kids 1|2 19:00 Circuit Training 3|2 20:00 Stretching 3|2 20:00 Box 1
3 09:00 Pilates 1|3 10:00 ABS 3|3 11:00 Tai Chi 1|3 18:00 Body Sculpt 3|3 19:00 Upper Body 3|3 19:00 Yoga 1|3 20:00 Yogalates 3
4 09:00 Pilates 1|4 18:00 Functional 3|4 18:00 Gymnastics Kids 1|4 19:00 Interval Training 3|4 20:00 Healthy Back 3|4 20:00 Box 1
5 09:00 Pilates 1|5 10:00 Total Body 3|5 11:00 Tai Chi 1|5 18:00 Body Pump 3|5 19:00 Step coregrafic 3|5 19:00 Yoga 1|5 20:00 Stretching 3
6 10:00 Yoga 1`;
// Poster name → class id in src/data/classes.ts.
export const posterIds: Record<string, string> = {
  Pilates: 'pilates', Glutes: 'glutes', 'Tai Chi': 'taichi', 'Fitball Stability': 'fitball', 'Total Body': 'totalbody', Yoga: 'yoga',
  'Core Training': 'core', 'Gymnastics Kids': 'gymkids', 'Circuit Training': 'circuit', Stretching: 'stretching', Box: 'box', ABS: 'abs',
  'Body Sculpt': 'bodysculpt', 'Upper Body': 'upperbody', Yogalates: 'yogalates', Functional: 'functional', 'Interval Training': 'interval',
  'Healthy Back': 'healthyback', 'Body Pump': 'bodypump', 'Step coregrafic': 'step',
};
export const expected = poster.trim().split(/\||\n/).map((s) => {
  const m = s.trim().match(/^(\d) (\d\d:\d\d) (.+) ([13])$/)!;
  return { day: Number(m[1]), time: m[2], classId: posterIds[m[3]], studio: Number(m[4]) };
});
// Direction groups as the brief defines them (kids sits outside the lanes).
export const groupOfId: Record<string, string> = {
  glutes: 'miscare', abs: 'miscare', totalbody: 'miscare', upperbody: 'miscare', bodysculpt: 'miscare', bodypump: 'miscare', core: 'miscare',
  circuit: 'energie', interval: 'energie', functional: 'energie', step: 'energie', box: 'energie',
  pilates: 'stare', yoga: 'stare', yogalates: 'stare', taichi: 'stare', stretching: 'stare', healthyback: 'stare', fitball: 'stare',
  gymkids: 'kids',
};
export const countOn = (day: number, group = 'all') => expected.filter((s) => s.day === day && (group === 'all' || groupOfId[s.classId] === group)).length;

/** Block Telegram (external) and collect console errors + failed requests. */
export async function watch(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => { if (!/t\.me|telegram/.test(r.url())) errors.push(`failed: ${r.url()} ${r.failure()?.errorText}`); });
  page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith('http://127.0.0.1')) errors.push(`${r.status()}: ${r.url()}`); });
  return errors;
}
export async function blockTelegram(ctx: BrowserContext) {
  await ctx.route(/https:\/\/t\.me\/.*/, (r) => r.fulfill({ status: 200, body: 'telegram stub' }));
}
/** Scroll through the page so lazy images load, then return to the top. */
export async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const step = innerHeight * 0.8;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)); }
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
    scrollTo({ top: 0, behavior: 'instant' });
  });
}
// Brief's fixed moments, written with the Chișinău offset (+02:00 after the 25 Oct 2026 switch).
export const moments = {
  mon0830: '2026-10-26T08:30:00+02:00',
  mon1920: '2026-10-26T19:20:00+02:00',
  fri2130: '2026-10-30T21:30:00+02:00',
  sat1130: '2026-10-31T11:30:00+02:00',
  sun1200: '2026-11-01T12:00:00+02:00',
  dst0330: '2026-10-25T03:30:00+02:00',
};
