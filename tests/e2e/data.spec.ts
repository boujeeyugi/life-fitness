// The data files and every number the site computes from them, checked against the poster and the price list.
import { test, expect, type Page } from '@playwright/test';
import { schedule } from '../../src/data/schedule';
import { promo, promoLive } from '../../src/data/promo';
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

// The official price list (30.08.2026), typed by hand: Telegram param → price. Every bookable price on the home page.
const priceList: Record<string, number> = {
  abon_12luni: 7700, abon_12luni_st: 6500, abon_6luni: 4700, abon_6luni_st: 4100, abon_3luni: 2600, abon_3luni_st: 2200,
  abon_1luna: 990, abon_1luna_st: 880, abon_vizita: 200,
  viz_10: 800, viz_20: 1700, viz_45: 3200,
  pt_1_m: 400, pt_1_nm: 600, pt_5_m: 1750, pt_5_nm: 2050, pt_10_m: 3500, pt_10_nm: 3800, pt_split10_m: 5000, pt_split10_nm: 5600,
  serv_masaj30: 350, serv_masaj60: 500,
  promo_3p1: 2500, promo_6p1: 4500, promo_12p2: 7700,
};
const digits = (s: string) => Number(s.replace(/\D/g, ''));

for (const lang of ['ro', 'ru'] as const) {
  test(`every bookable price matches the price list (${lang})`, async ({ page }) => {
    await page.goto(pathOf('home', lang));
    const links = await page.locator('#abonamente a[data-book="plan"]').evaluateAll((as) =>
      as.map((a) => [a.getAttribute('data-param')!, a.getAttribute('data-facts')!, (a.closest('.swap > div, .price-row, td, .promo .plan')!.querySelector('.plan-price, .price-sum') ?? a).textContent!]));
    for (const [param] of links) expect(param).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
    // The price in the booking sheet and the price on the page.
    const inSheet = links.map(([p, facts]) => [p, digits(facts.split('=').at(-1)!)]);
    expect(Object.fromEntries(inSheet)).toEqual(priceList);
    for (const [p, , text] of links.filter(([p]) => !p.startsWith('pt_'))) expect(digits(text), p).toBe(priceList[p]);
    for (const [p, , text] of links.filter(([p]) => p.startsWith('pt_'))) expect(text.replace(/\s/g, ''), p).toContain(`:${priceList[p]}MDL`);
    const info = await page.locator('#servicii .price-sum').allInnerTexts();
    expect(info.map(digits)).toEqual([350, 500, 7, 160, 5, 200, 500]);
  });

  test(`student / 70+ switch swaps prices in place, by keyboard (${lang}) @webkit`, async ({ page }) => {
    await page.goto(pathOf('home', lang));
    const list = page.locator('.members .plans');
    const read = async (sel: string) => (await list.locator(`${sel}:visible`).allInnerTexts()).map(digits);
    expect(await read('.plan-price')).toEqual([7700, 4700, 2600, 990]);
    expect(await read('.plan-month')).toEqual([640, 780, 870]);
    await expect(page.locator('.tariff-note')).toBeHidden();
    const before = await page.locator('#abonamente').boundingBox();
    await page.getByRole('radiogroup').getByRole('radio').first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#tarif-redus')).toBeChecked();
    expect(await read('.plan-price')).toEqual([6500, 4100, 2200, 880]);
    expect(await read('.plan-month')).toEqual([540, 680, 730]);
    await expect(page.locator('.tariff-note')).toBeVisible();
    expect((await page.locator('#abonamente').boundingBox())!.height).toBe(before!.height);
    await list.locator('.plan-cta:visible').first().click();
    const text = decodeURIComponent((await page.locator('[data-sheet-go]').getAttribute('href'))!);
    expect(text).toContain('70+');
    expect(digits(text.split(',').pop()!)).toBe(6500);
    await expect(page.locator('[data-sheet-facts]')).toContainText('70+');
  });

  test(`the single visit says the first session is free and opens the trial sheet (${lang})`, async ({ page }) => {
    await page.goto(pathOf('home', lang));
    const row = page.locator('.price-row', { has: page.locator('[data-param="abon_vizita"]') });
    const free = row.locator('[data-book="trial"]');
    await expect(free).toHaveText(lang === 'ro' ? 'Prima ședință e gratuită' : 'Первое занятие бесплатно');
    await free.click();
    await expect(page.locator('[data-sheet-pick]')).toBeVisible();
  });
}

for (const lang of ['ro', 'ru'] as const) {
  test(`contacts: local phone, address with a map link, Instagram (${lang})`, async ({ page }) => {
    await page.goto(pathOf('home', lang));
    const facts = page.locator('.band-facts');
    await expect(facts.locator('a[href="tel:+37360044448"]')).toHaveText('060 044 448');
    await expect(facts).toContainText(lang === 'ro' ? 'str. Albișoara 82/8, Chișinău' : 'ул. Албишоара 82/8, Кишинёв');
    await expect(facts.locator('a[href^="https://www.google.com/maps/search/?api=1&query=Albi%C8%99oara"]')).toBeVisible();
    for (const where of ['.band-facts', '.site-footer']) {
      const ig = page.locator(`${where} a[href="https://www.instagram.com/lifefitness_md/"]`);
      await expect(ig).toContainText('@lifefitness_md');
      await expect(ig).toHaveAttribute('rel', 'noopener');
      await expect(ig).toHaveAttribute('target', '_blank');
    }
  });
}

test('promo dates: live from the first to the last day, by the Chișinău calendar', () => {
  const p = { active: true, startsAt: '2026-12-10', endsAt: '2027-01-15' };
  expect(promoLive(p, new Date('2026-12-09T21:59:00Z'))).toBe(false);
  expect(promoLive(p, new Date('2026-12-09T22:00:00Z'))).toBe(true); // 00:00 in Chișinău
  expect(promoLive(p, new Date('2027-01-15T21:59:00Z'))).toBe(true); // 23:59 in Chișinău
  expect(promoLive(p, new Date('2027-01-15T22:00:00Z'))).toBe(false);
  expect(promoLive({ ...p, active: false }, new Date('2026-12-20T10:00:00Z'))).toBe(false);
  expect(promoLive({ ...p, startsAt: null, endsAt: null }, new Date('2030-01-01T10:00:00Z'))).toBe(true);
});

for (const lang of ['ro', 'ru'] as const) {
  const open = async (page: Page, now: string) => {
    // The same build with an end date set, opened at a frozen moment.
    await page.clock.setFixedTime(new Date(now));
    await page.route(`**${pathOf('home', lang)}`, async (route) => {
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace('<html ', '<html data-promo-ends="2027-01-15" ') });
    });
    await page.goto(pathOf('home', lang));
  };
  const flagged = (page: Page) => page.locator('#abonamente .plan-flag').evaluateAll((f) => f.filter((x) => x.getClientRects().length && getComputedStyle(x).visibility === 'visible').map((x) => x.closest('.promo') ? 'promo' : 'members'));

  test(`promo is shown until its last day, with one best value (${lang}) @webkit`, async ({ page }) => {
    test.skip(!promoLive(promo), 'promo is off');
    await open(page, '2027-01-15T21:30:00Z');
    const price = await page.locator('.promo .plan-price').allInnerTexts();
    const month = await page.locator('.promo .plan-month').allInnerTexts();
    expect(price.map(digits)).toEqual([7700, 4500, 2500]);
    expect(month.map(digits)).toEqual([550, 640, 630]);
    await expect(page.locator('.promo-line a')).toHaveAttribute('href', '#abonamente');
    expect(await flagged(page)).toEqual(['promo']);
    await page.locator('#tarif-redus').check();
    expect(await flagged(page)).toEqual(['members']);
  });

  test(`promo is hidden after its last day even if the build is older (${lang}) @webkit`, async ({ page }) => {
    test.skip(!promoLive(promo), 'promo is off');
    await open(page, '2027-01-15T22:30:00Z');
    await expect(page.locator('.members .plan').first()).toBeVisible();
    await expect(page.locator('.promo')).toBeHidden();
    await expect(page.locator('.promo-line')).toBeHidden();
    expect(await flagged(page)).toEqual(['members']);
  });
}

test('direction pages link to the promo while it runs', async ({ page }) => {
  test.skip(!promoLive(promo), 'promo is off');
  for (const p of pages.filter((x) => ['miscare', 'energie', 'stare'].includes(x.key))) {
    await page.goto(p.path);
    await expect(page.locator('.promo-line a')).toHaveAttribute('href', `${pathOf('home', p.lang)}#abonamente`);
  }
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
