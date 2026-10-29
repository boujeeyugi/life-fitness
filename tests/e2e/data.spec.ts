// The data files and every number the site computes from them, checked against the poster and the price list.
import { test, expect } from '@playwright/test';
import { schedule } from '../../src/data/schedule';
import { expected, groupOfId, pages, pathOf } from '../helpers';

const dayCode = ['du', 'lu', 'ma', 'mi', 'jo', 'vi', 'sa'];
const adult = expected.filter((s) => groupOfId[s.classId] !== 'kids');

test('schedule.ts equals the poster (34 entries, 32 adult + 2 kids, no Sunday)', () => {
  const norm = (l: { day: number; time: string; classId: string; studio: number }[]) =>
    l.map((s) => `${s.day} ${s.time} ${s.classId} S${s.studio}`).sort();
  expect(norm(schedule)).toEqual(norm(expected));
  expect(schedule).toHaveLength(34);
  expect(adult).toHaveLength(32);
  expect(schedule.some((s) => (s.day as number) === 0 || (s.day as number) === 7)).toBe(false);
});

test('the rendered schedule shows every poster slot once, per day @webkit', async ({ page }) => {
  await page.goto('/');
  for (let d = 1; d <= 6; d++) {
    const params = await page.locator(`#day-${d} a.sched-book`).evaluateAll((as) => as.map((a) => a.getAttribute('data-param')));
    const want = expected.filter((s) => s.day === d).map((s) => `${s.classId}_${dayCode[d]}_${s.time.replace(':', '')}`);
    expect(params.sort(), `day ${d}`).toEqual(want.sort());
  }
  await expect(page.locator('#day-0 a.sched-book')).toHaveCount(0);
});

for (const lang of ['ro', 'ru'] as const) {
  test(`trust strip and hero count the adult group classes (${lang})`, async ({ page }) => {
    await page.goto(pathOf('home', lang));
    // Open owner question (QA-REPORT.md): the label says "group classes per week" but 34 includes the 2 kids slots (32 adult).
    // Until the owner decides, the number must be one of the two honest counts and the strip and hero must agree.
    const big = Number(await page.locator('.trust-list li').nth(1).locator('b').innerText());
    expect([schedule.length, adult.length]).toContain(big);
    await expect(page.locator('.hero-value')).toContainText(String(big));
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', new RegExp(`\\b${big}\\b`));
  });
}

test('plan prices per month and struck-through package prices', async ({ page }) => {
  await page.goto('/');
  const months = (await page.locator('.plan-month').allInnerTexts()).map((t) => Number(t.replace(/\s/g, '').match(/\d+/)![0]));
  expect(months.slice(0, 3)).toEqual([580, 720, 860]);
  const struck = (await page.locator('.pack-price s').allInnerTexts()).map((t) => t.replace(/\s/g, ''));
  const now = (await page.locator('.pack-price b').allInnerTexts()).map((t) => t.replace(/\s|MDL/g, ''));
  expect(struck).toEqual(['4000', '1200']);
  expect(now).toEqual(['3500', '900']);
  expect(await page.locator('.pack-price s').evaluateAll((e) => e.map((x) => getComputedStyle(x).textDecorationLine))).toEqual(['line-through', 'line-through']);
});

for (const p of pages.filter((x) => ['miscare', 'energie', 'stare'].includes(x.key))) {
  test(`direction ${p.path} lists only its own classes, with true counts`, async ({ page }) => {
    await page.goto(p.path);
    const params = await page.locator('#week a.week-slot').evaluateAll((as) => as.map((a) => a.getAttribute('data-param')!));
    const mine = expected.filter((s) => groupOfId[s.classId] === p.key);
    expect(params.sort()).toEqual(mine.map((s) => `${s.classId}_${dayCode[s.day]}_${s.time.replace(':', '')}`).sort());
    await expect(page.locator('#week .lead')).toContainText(String(mine.length));
    // Each "N times per week" matches the poster.
    const items = await page.locator('.what-item:not(.is-extra)').evaluateAll((li) =>
      li.map((l) => [l.querySelector('.what-name')!.textContent!.trim(), l.querySelector('.what-facts .num')!.textContent!.trim()]));
    const ids = [...new Set(mine.map((s) => s.classId))];
    expect(items).toHaveLength(ids.length);
    const { classById } = await import('../../src/data/classes');
    for (const id of ids) {
      const name = classById[id].name[p.lang];
      const row = items.find(([n]) => n === name);
      expect(row, `${name} on ${p.path}`).toBeTruthy();
      expect(Number(row![1].match(/\d+/)?.[0] ?? (row![1].startsWith('1') ? 1 : NaN)), name).toBe(mine.filter((s) => s.classId === id).length);
    }
  });
}
