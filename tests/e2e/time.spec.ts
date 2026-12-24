// "Now / next" logic under a frozen clock, in two browser timezones: the site must always think in Chișinău time.
import { test, expect, type Page } from '@playwright/test';
import { moments } from '../helpers';

const lane = (page: Page, id: string) => page.locator(`.lane.d-${id} .lane-next`);
const rows = (page: Page, d: number) => page.locator(`#day-${d} li.sched-row`);
async function at(page: Page, iso: string, path = '/') {
  await page.clock.install({ time: new Date(iso) });
  await page.goto(path);
}
async function rowState(page: Page, d: number) {
  return rows(page, d).evaluateAll((li) => li.map((l) => ({
    t: l.querySelector('.sched-time')!.textContent!.trim(), n: l.querySelector('.sched-name')!.textContent!.trim(),
    past: l.classList.contains('is-past'), now: l.classList.contains('is-now'), next: l.classList.contains('is-next'),
  })));
}

for (const tz of ['Europe/Chisinau', 'America/New_York']) {
  test.describe(`browser in ${tz} @webkit`, () => {
    test.use({ timezoneId: tz });

    test('Mon 08:30: next is Pilates 09:00; every lane shows its next class', async ({ page }) => {
      await at(page, moments.mon0830);
      await expect(page.locator('#tab-1')).toHaveAttribute('aria-selected', 'true');
      const s = await rowState(page, 1);
      expect(s.filter((r) => r.next).map((r) => `${r.t} ${r.n}`)).toEqual(['09:00 Pilates']);
      expect(s.some((r) => r.past || r.now)).toBe(false);
      await expect(lane(page, 'miscare')).toHaveText('Următoarea: Azi 10:00 · Glutes');
      await expect(lane(page, 'energie')).toHaveText('Următoarea: Mâine 19:00 · Circuit Training');
      await expect(lane(page, 'stare')).toHaveText('Următoarea: Azi 09:00 · Pilates');
    });

    test('Mon 19:20: Total Body and Yoga are now, earlier dimmed, next Pilates 20:00', async ({ page }) => {
      await at(page, moments.mon1920);
      const s = await rowState(page, 1);
      expect(s.filter((r) => r.now).map((r) => r.n).sort()).toEqual(['Total Body', 'Yoga']);
      expect(s.filter((r) => r.past).map((r) => r.t)).toEqual(['09:00', '10:00', '11:00', '18:00']);
      expect(s.filter((r) => r.next).map((r) => `${r.t} ${r.n}`)).toEqual(['20:00 Pilates']);
      // Past rows are dimmed by colour and lose their booking button.
      const [pastColor, nextColor] = await Promise.all([0, 6].map((i) => rows(page, 1).nth(i).locator('.sched-time').evaluate((e) => getComputedStyle(e).color)));
      expect(pastColor).not.toBe(nextColor);
      await expect(rows(page, 1).first().locator('.sched-book')).toBeHidden();
      await expect(lane(page, 'miscare')).toHaveText('Următoarea: Mâine 18:00 · Core Training');
      await expect(lane(page, 'energie')).toHaveText('Următoarea: Mâine 19:00 · Circuit Training');
      await expect(lane(page, 'stare')).toHaveText('Următoarea: Azi 20:00 · Pilates');
    });

    test('Fri 21:30: Stare rolls to Sat Yoga, the others to their next weekday', async ({ page }) => {
      await at(page, moments.fri2130);
      await expect(lane(page, 'stare')).toHaveText('Următoarea: Mâine 10:00 · Yoga');
      await expect(lane(page, 'miscare')).toHaveText('Următoarea: Luni 10:00 · Glutes');
      // Energie has no Monday class on the poster: its next one is Tuesday.
      await expect(lane(page, 'energie')).toHaveText('Următoarea: Marți 19:00 · Circuit Training');
      expect((await rowState(page, 5)).every((r) => r.past)).toBe(true);
    });

    test('Sat 11:30: every lane rolls past Sunday', async ({ page }) => {
      await at(page, moments.sat1130);
      await expect(lane(page, 'miscare')).toHaveText('Următoarea: Luni 10:00 · Glutes');
      await expect(lane(page, 'stare')).toHaveText('Următoarea: Luni 09:00 · Pilates');
      await expect(lane(page, 'energie')).toHaveText('Următoarea: Marți 19:00 · Circuit Training');
    });

    test('Sun 12:00: the Sunday tab opens on the designed empty state', async ({ page }) => {
      await at(page, moments.sun1200);
      await expect(page.locator('#tab-0')).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('#tab-0')).toHaveAttribute('aria-current', 'date');
      await expect(page.locator('#day-0 .sunday')).toBeVisible();
      await expect(page.locator('#day-1')).toBeHidden();
      await expect(lane(page, 'miscare')).toHaveText('Următoarea: Mâine 10:00 · Glutes');
      await expect(lane(page, 'stare')).toHaveText('Următoarea: Mâine 09:00 · Pilates');
      await expect(lane(page, 'energie')).toHaveText('Următoarea: Marți 19:00 · Circuit Training');
      await page.locator('#day-0 [data-goto-day="1"]').click();
      await expect(page.locator('#tab-1')).toHaveAttribute('aria-selected', 'true');
    });

    for (const [label, iso] of [['before the switch (EEST)', '2026-10-25T03:30:00+03:00'], ['after the switch (EET)', moments.dst0330]]) {
      test(`DST night, Sun 03:30 ${label}: still Sunday, no off-by-one`, async ({ page }) => {
        await at(page, iso);
        await expect(page.locator('#tab-0')).toHaveAttribute('aria-selected', 'true');
        await expect(lane(page, 'stare')).toHaveText('Următoarea: Mâine 09:00 · Pilates');
        await expect(lane(page, 'miscare')).toHaveText('Următoarea: Mâine 10:00 · Glutes');
      });
    }

    test('RU labels: Fri 21:30', async ({ page }) => {
      await at(page, moments.fri2130, '/ru/');
      await expect(lane(page, 'stare')).toHaveText(/^Ближайшее: Завтра 10:00 · Йога$/);
      await expect(lane(page, 'miscare')).toHaveText(/^Ближайшее: Понедельник 10:00 · Glutes$/);
      await expect(lane(page, 'energie')).toHaveText(/^Ближайшее: Вторник 19:00 · Circuit Training$/);
    });
  });
}

test.describe('without JavaScript @webkit', () => {
  test.use({ javaScriptEnabled: false });
  test('the page renders, the schedule is readable and booking links still work', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('#day-1')).toBeVisible();
    await expect(rows(page, 1)).toHaveCount(7);
    await expect(lane(page, 'miscare')).toHaveText('Vezi orarul');
    const href = await page.locator('#day-1 a.sched-book').first().getAttribute('href');
    expect(decodeURIComponent(href!)).toBe('https://t.me/+37360044448?text=Bună ziua! Vreau să mă înscriu la Pilates, luni, 09:00.');
    await expect(page.locator('.plan').first()).toBeVisible();
  });
});
