// Booking: every entry point opens the sheet with the right summary and a Telegram link with the right message.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { blockTelegram, moments } from '../helpers';

const PARAM = /^[A-Za-z0-9_-]{1,64}$/;
const CHAT = 'https://t.me/+37360044448?text=';
const message = (href: string | null) => { expect(href!.startsWith(CHAT), href!).toBe(true); return decodeURIComponent(href!.slice(CHAT.length)); };
const sheet = (page: Page) => page.locator('dialog#booking');
const go = (page: Page) => page.locator('[data-sheet-go]');

test.beforeEach(async ({ context }) => {
  // Pin the date to a Monday morning so the Monday rows are on the open tab; timers still run.
  await context.clock.setFixedTime(new Date(moments.mon0830));
  await blockTelegram(context);
  // Stub the analytics globals so we can count booking_click without loading any vendor script.
  await context.addInitScript(() => {
    const w = window as unknown as { __events: unknown[]; gtag: (...a: unknown[]) => void; fbq: (...a: unknown[]) => void };
    w.__events = [];
    w.gtag = (...a) => w.__events.push(['gtag', ...a]);
    w.fbq = (...a) => w.__events.push(['fbq', ...a]);
  });
});

test('every Telegram link in dist has a readable message and a valid param; the list goes to .qa/booking-params.json', () => {
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); });
  walk('dist');
  const rows: { page: string; kind: string; param: string; message: string; cls: string }[] = [];
  for (const f of files) {
    const html = readFileSync(f, 'utf8');
    for (const m of html.matchAll(/<a ([^>]*data-book="([^"]+)"[^>]*)>/g)) {
      const attrs = m[1];
      const param = attrs.match(/data-param="([^"]+)"/)![1];
      const href = attrs.match(/href="([^"]+)"/)![1];
      expect(param, f).toMatch(PARAM);
      const text = message(href);
      expect(text, `${f} ${param}`).toMatch(f.startsWith(join('dist', 'ru')) ? /^Здравствуйте! .{10,}[.?]$/ : /^Bună ziua! .{10,}[.?]$/);
      expect(text, `${f} ${param}`).not.toMatch(/undefined|null|NaN|\[object|<|&/);
      const time = m[2] === 'class' && param.match(/_(\d\d)(\d\d)$/);
      if (time) expect(text, `${f} ${param}`).toContain(`${time[1]}:${time[2]}`);
      rows.push({ page: f.replace(/^dist|index\.html$/g, '') || '/', kind: m[2], param, message: text, cls: attrs.match(/class="([^"]+)"/)?.[1] ?? '' });
    }
  }
  const formats = { class: /^[a-z]+_(lu|ma|mi|jo|vi|sa)_\d{4}$/, trial: /^trial_[a-z-]+$/, plan: /^(abon_[a-z0-9]+(_st)?|viz_\d+|pt_(split)?\d+_n?m|serv_masaj\d+|promo_\d+p\d)$/ } as Record<string, RegExp>;
  for (const r of rows) expect(r.param, `${r.page} ${r.kind}`).toMatch(formats[r.kind]);
  mkdirSync('.qa', { recursive: true });
  writeFileSync('.qa/booking-params.json', JSON.stringify(rows, null, 1));
  expect(rows.length).toBeGreaterThan(50);
});

async function open(page: Page, selector: string) {
  const a = page.locator(selector).first();
  await a.scrollIntoViewIfNeeded();
  const param = await a.getAttribute('data-param');
  const href = await a.getAttribute('href');
  await a.click();
  await expect(sheet(page)).toBeVisible();
  await expect(go(page)).toHaveAttribute('href', href!);
  return param!;
}

test.describe('entry points @webkit', () => {
  test('home: header, hero, schedule row, plan, visits, personal training, kids, final band', async ({ page }) => {
    await page.goto('/');
    const points = [
      ['.header-cta', 'trial'], ['.hero [data-book="trial"]', 'trial'], ['#day-1 .sched-book', 'class'],
      ['.plan-cta', 'plan'], ['.price-row [data-book="plan"]', 'plan'], ['.pt a[data-book]', 'plan'], ['.btn-ink[data-book]', 'trial'], ['#contact [data-book]', 'trial'],
    ] as const;
    for (const [sel, kind] of points) {
      const param = await open(page, sel);
      if (kind === 'trial') {
        await expect(page.locator('[data-sheet-pick]')).toBeVisible();
        await expect(page.locator(`[data-pick="${param}"]`)).toHaveAttribute('aria-pressed', 'true');
      } else {
        await expect(page.locator('[data-sheet-facts]')).toBeVisible();
        await expect(page.locator('[data-sheet-kind]')).not.toBeEmpty();
        await expect(page.locator('[data-sheet-title]')).not.toBeEmpty();
      }
      await page.keyboard.press('Escape');
      await expect(sheet(page)).toBeHidden();
    }
  });

  test('class row summary names the class, day, time and studio', async ({ page }) => {
    await page.goto('/');
    await open(page, '#day-1 .sched-book');
    await expect(page.locator('[data-sheet-title]')).toHaveText('Pilates');
    const facts = await page.locator('[data-sheet-facts]').innerText();
    expect(facts).toMatch(/09:00/);
    expect(facts).toMatch(/Luni/i);
    expect(facts).toMatch(/1/);
  });

  for (const path of ['/miscare/', '/energie/', '/stare-de-bine/', '/ru/dvizhenie/']) {
    test(`${path}: week grid, direction CTA and the header CTA preselect the direction`, async ({ page }) => {
      await page.goto(path);
      await open(page, '#week a.week-slot');
      await page.keyboard.press('Escape');
      const dirParam = await open(page, '.btn-on[data-book]');
      expect(dirParam).not.toBe('trial_nehotarat');
      await page.keyboard.press('Escape');
      // The header CTA should open on the page's own direction, not on "don't know yet".
      await page.locator('.header-cta').click();
      await expect(page.locator(`[data-pick="${dirParam}"]`)).toHaveAttribute('aria-pressed', 'true');
    });
  }

  test('kids page: kids CTA and week slots', async ({ page }) => {
    await page.goto('/life-kids/');
    expect(await open(page, '.btn-on[data-book]')).toBe('trial_kids');
    await page.keyboard.press('Escape');
    expect(await open(page, 'a.week-slot')).toMatch(/^gymkids_/);
  });
});

test('mobile bar opens the sheet at 390', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await blockTelegram(ctx);
  const page = await ctx.newPage();
  await page.goto('/');
  await page.locator('#schedule').scrollIntoViewIfNeeded();
  const bar = page.locator('[data-mobile-bar] [data-book]');
  await expect(bar).toBeVisible();
  await bar.tap();
  await expect(sheet(page)).toBeVisible();
  await expect(go(page)).toHaveAttribute('href', CHAT + encodeURIComponent('Bună ziua! Vreau să vin la prima ședință gratuită. Încă nu știu ce să aleg, mă puteți ajuta?'));
  await ctx.close();
});

test('the free-session picker rewrites the link, including "don\'t know yet"', async ({ page }) => {
  await page.goto('/');
  await open(page, '.hero [data-book="trial"]');
  const seen = new Set<string>();
  const picks = await page.locator('[data-pick]').all();
  for (const p of picks) {
    const href = await p.getAttribute('data-href');
    seen.add(message(href));
    await p.click();
    await expect(p).toHaveAttribute('aria-pressed', 'true');
    await expect(go(page)).toHaveAttribute('href', href!);
    await expect(page.locator('[data-pick][aria-pressed="true"]')).toHaveCount(1);
  }
  expect(seen.size).toBe(picks.length);
  await page.locator('[data-pick="trial_nehotarat"]').click();
  expect(message(await go(page).getAttribute('href'))).toContain('Încă nu știu ce să aleg');
});

for (const [path, text] of [
  ['/', 'Bună ziua! Vreau să mă înscriu la Pilates, luni, 09:00.'],
  ['/ru/', 'Здравствуйте! Хочу записаться: Пилатес, понедельник, 09:00.'],
]) {
  test(`${path}: a class booking arrives in Telegram as a full sentence`, async ({ page }) => {
    await page.goto(path);
    await open(page, '#day-1 .sched-book');
    expect(message(await go(page).getAttribute('href'))).toBe(text);
  });
}

test('booking_click fires exactly once, with the param, on gtag and fbq', async ({ page, context }) => {
  await page.goto('/');
  await open(page, '#day-1 .sched-book');
  const popup = context.waitForEvent('page');
  await go(page).click();
  await (await popup).close();
  const ev = await page.evaluate(() => (window as unknown as { __events: unknown[][] }).__events);
  expect(ev).toEqual([
    ['gtag', 'event', 'booking_click', { param: 'pilates_lu_0900' }],
    ['fbq', 'trackCustom', 'booking_click', { param: 'pilates_lu_0900' }],
  ]);
});

test('no analytics script loads without the env vars @webkit', async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const vendors: string[] = [];
  page.on('request', (r) => { if (/googletagmanager|google-analytics|connect\.facebook|facebook\.net/.test(r.url())) vendors.push(r.url()); });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(vendors).toEqual([]);
  expect(await page.evaluate(() => typeof (window as unknown as { gtag?: unknown }).gtag)).toBe('undefined');
  await ctx.close();
});

test.describe('dialog behaviour @webkit', () => {
  test('Esc and backdrop close it; focus returns to the opener', async ({ page }) => {
    await page.goto('/');
    const opener = page.locator('#day-1 .sched-book').first();
    await opener.focus();
    await page.keyboard.press('Enter');
    await expect(sheet(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet(page)).toBeHidden();
    await expect(opener).toBeFocused();
    await opener.focus();
    await page.keyboard.press('Enter');
    await expect(sheet(page)).toBeVisible();
    await page.mouse.click(5, 5); // backdrop
    await expect(sheet(page)).toBeHidden();
  });

  test('focus stays inside the open sheet', async ({ page, browserName }) => {
    await page.goto('/');
    await open(page, '.hero [data-book="trial"]');
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
      const inside = await page.evaluate(() => { const a = document.activeElement; return !a || a === document.body || !!a.closest('dialog#booking'); });
      expect(inside, `tab ${i}`).toBe(true);
    }
  });

  test('the page behind does not scroll while the sheet is open', async ({ page }) => {
    await page.goto('/');
    await open(page, '.hero [data-book="trial"]');
    const overflow = await page.evaluate(() => [getComputedStyle(document.documentElement).overflow, getComputedStyle(document.body).overflow]);
    expect(overflow).toContain('hidden');
    const before = await page.evaluate(() => scrollY);
    await page.mouse.move(5, 400);
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => scrollY)).toBe(before);
  });
});

test('phone copy: copies, confirms, and falls back to selecting the number when the clipboard is blocked', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only in Playwright');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await open(page, '.hero [data-book="trial"]');
  const btn = page.locator('[data-copy]');
  const phone = await btn.getAttribute('data-copy');
  await btn.click();
  await expect(btn).toContainText(await btn.getAttribute('data-copied') as string);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(phone);
  // Fallback: clipboard rejects → the number is selected so the user can copy it by hand.
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')); });
  await page.waitForTimeout(1900);
  await btn.click();
  await expect.poll(() => page.evaluate(() => getSelection()?.toString().replace(/\s/g, ''))).toBe(phone!.replace(/\s/g, ''));
});
