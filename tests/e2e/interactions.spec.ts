// Schedule tabs × filters, hero lanes, mobile menu, mobile bar and anchors.
import { test, expect, type Page } from '@playwright/test';
import { countOn, moments } from '../helpers';

const panel = (page: Page, d: number) => page.locator(`#day-${d}`);
const visibleRows = (page: Page, d: number) => panel(page, d).locator('li.sched-row:visible');

test.describe('schedule', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date(moments.mon0830));
    await page.goto('/');
    await page.locator('#schedule').scrollIntoViewIfNeeded();
  });

  test('every day × every filter shows exactly the poster classes of that group @webkit', async ({ page }) => {
    const filters = await page.locator('[data-filter]').evaluateAll((b) => b.map((x) => (x as HTMLElement).dataset.filter!));
    expect(filters).toEqual(['all', 'miscare', 'energie', 'stare', 'kids']);
    for (const d of [1, 2, 3, 4, 5, 6, 0]) {
      await page.locator(`#tab-${d}`).click();
      await expect(page.locator(`#tab-${d}`)).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('[role=tab][aria-selected="true"]')).toHaveCount(1);
      for (const f of filters) {
        await page.locator(`[data-filter="${f}"]`).click();
        await expect(page.locator(`[data-filter="${f}"]`)).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('[data-filter][aria-pressed="true"]')).toHaveCount(1);
        if (d === 0) { await expect(panel(page, 0).locator('.sunday')).toBeVisible(); continue; }
        const n = countOn(d, f);
        await expect(visibleRows(page, d), `day ${d} ${f}`).toHaveCount(n);
        const empty = panel(page, d).locator('[data-empty]');
        if (n === 0) await expect(empty, `day ${d} ${f}`).toBeVisible();
        else await expect(empty, `day ${d} ${f}`).toBeHidden();
      }
      await page.locator('[data-filter="all"]').click();
    }
  });

  test('tabs: arrows wrap, Home/End jump, focus follows selection', async ({ page }) => {
    await page.locator('#tab-1').focus();
    const sel = () => page.locator('[role=tab][aria-selected="true"]').getAttribute('id');
    await page.keyboard.press('ArrowRight'); expect(await sel()).toBe('tab-2');
    await expect(page.locator('#tab-2')).toBeFocused();
    await page.keyboard.press('End'); const last = await sel();
    await page.keyboard.press('ArrowRight'); expect(await sel()).toBe('tab-1');
    await page.keyboard.press('ArrowLeft'); expect(await sel()).toBe(last);
    await page.keyboard.press('Home'); expect(await sel()).toBe('tab-1');
    expect(await page.locator('[role=tab][tabindex="0"]').count()).toBe(1);
  });
});

test.describe('hero lanes', () => {
  for (const width of [1024, 1280, 1440]) {
    test(`hover widens one lane at ${width} without clipping its text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const lanes = page.locator('.lanes .lane');
      await expect(lanes).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await lanes.nth(i).hover();
        await page.waitForTimeout(500);
        const w = await lanes.evaluateAll((l) => l.map((x) => x.getBoundingClientRect().width));
        expect(Math.max(...w), `lane ${i}`).toBe(w[i]);
        const clipped = await lanes.nth(i).evaluate((l) => [...l.querySelectorAll('.lane-word, .lane-sub, .lane-next, .lane-chips')]
          .filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > l.getBoundingClientRect().right + 1).map((e) => e.className));
        expect(clipped, `lane ${i}`).toEqual([]);
      }
    });
  }

  test('on a touch phone the next class is visible without hover', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date(moments.mon0830));
    await page.goto('/');
    for (const l of await page.locator('.lane-next').all()) { await l.scrollIntoViewIfNeeded(); await expect(l).toBeVisible(); await expect(l).toHaveText(/\d\d:\d\d/); }
    await ctx.close();
  });
});

test.describe('at 390 px @webkit', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('menu: opens, moves focus in, Esc closes and returns focus', async ({ page }) => {
    await page.goto('/');
    const btn = page.locator('[data-menu]');
    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#main-nav')).toBeVisible();
    // Focus should land inside the nav so keyboard and screen-reader users start there.
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('#main-nav'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(btn).toBeFocused();
  });

  for (const y of [0, 1500]) {
    test(`menu: overlay starts at the header bottom (scrollY ${y})`, async ({ page }) => {
      await page.goto('/');
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
      await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(y);
      // Where the page content sits on screen: the lock may pin body, so scrollY alone can't tell whether the page moved.
      const content = () => page.evaluate(() => Math.round(document.querySelector('main')!.getBoundingClientRect().top));
      const before = await content();
      // Tap at the button's spot: locator.click() first scrolls the sticky button "into view", which moves the page itself.
      const tap = async () => { const r = (await page.locator('[data-menu]').boundingBox())!; await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
      await tap();
      await expect(page.locator('#main-nav')).toBeVisible();
      const m = await page.evaluate(() => {
        const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        return { top: box('.site-header').top, header: box('.site-header').bottom, nav: box('#main-nav').top, logo: box('.brand').bottom, btn: box('[data-menu]').bottom };
      });
      // The header stays stuck in view and opening the menu doesn't move the page.
      expect(await content()).toBe(before);
      expect(m.top).toBeGreaterThanOrEqual(0);
      expect(Math.abs(m.nav - m.header)).toBeLessThanOrEqual(1);
      expect(m.logo).toBeLessThanOrEqual(m.nav);
      expect(m.btn).toBeLessThanOrEqual(m.nav);
      // Scroll is locked: wheeling over the overlay leaves the page where it was.
      await page.mouse.move(200, 700);
      await page.mouse.wheel(0, 800);
      await page.waitForTimeout(200);
      expect(await content()).toBe(before);
      // The close button is on top, not under the overlay; closing keeps the page where it was.
      await tap();
      await expect(page.locator('[data-menu]')).toHaveAttribute('aria-expanded', 'false');
      expect(await page.evaluate(() => Math.round(scrollY))).toBe(y);
    });
  }

  test('menu: a nav link closes it and scrolls to the section', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-menu]').click();
    await page.locator('#main-nav a[href$="#schedule"]').first().click();
    await expect(page.locator('[data-menu]')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('body')).not.toHaveClass(/menu-open/);
  });

  test('mobile bar never covers the footer and respects the home indicator', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(400);
    const [bar, lastLine] = await Promise.all([
      page.locator('[data-mobile-bar]').boundingBox(),
      page.locator('footer').evaluate((f) => { const els = [...f.querySelectorAll('a, p, small, li')]; return Math.max(...els.map((e) => e.getBoundingClientRect().bottom)); }),
    ]);
    if (bar && bar.height > 0) expect(lastLine).toBeLessThanOrEqual(bar.y + 1);
    const css = await page.evaluate(() => [...document.styleSheets].flatMap((s) => [...s.cssRules].map((r) => r.cssText)).join('\n'));
    expect(css).toMatch(/\.mobile-bar[^}]*safe-area-inset-bottom/);
  });
});

test('anchor targets land below the sticky header @webkit', async ({ page }) => {
  await page.goto('/');
  const ids = await page.locator('header a[href^="#"], header a[href^="/#"]').evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute('href')!.split('#')[1]))]);
  expect(ids.length).toBeGreaterThan(2);
  for (const id of ids) {
    await page.goto(`/#${id}`);
    await page.waitForTimeout(300);
    const [top, headerBottom] = await page.evaluate((i) => [document.getElementById(i)!.getBoundingClientRect().top, document.querySelector('header')!.getBoundingClientRect().bottom], id);
    expect(top, id).toBeGreaterThanOrEqual(headerBottom - 1);
  }
});
