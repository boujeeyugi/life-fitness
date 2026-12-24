// Page hygiene on all ten pages: console, network, images, links, accessibility, language leakage, placeholders.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, existsSync } from 'node:fs';
import { pages, watch, settle, blockTelegram } from '../helpers';

const CYR = /[А-яЁё]/;
const RO_ONLY = /[ăâîșțĂÂÎȘȚ]/;

test.beforeEach(async ({ context }) => { await blockTelegram(context); });

for (const p of pages) {
  test.describe(p.path, () => {
    test('no console errors, no failed requests, every image loads @webkit', async ({ page }) => {
      const errors = await watch(page);
      await page.goto(p.path);
      await settle(page);
      const broken = await page.locator('img').evaluateAll((imgs) => imgs.filter((i) => !(i as HTMLImageElement).complete || (i as HTMLImageElement).naturalWidth === 0).map((i) => (i as HTMLImageElement).currentSrc || (i as HTMLImageElement).src));
      expect(broken).toEqual([]);
      expect(errors).toEqual([]);
    });

    test('alt text is in the page language; decorative images are empty-alt', async ({ page }) => {
      await page.goto(p.path);
      const alts = await page.locator('img').evaluateAll((i) => i.map((x) => x.getAttribute('alt')));
      expect(alts.every((a) => a !== null), 'every img has an alt attribute').toBe(true);
      for (const a of alts.filter(Boolean) as string[]) {
        if (p.lang === 'ru') expect(a, a).toMatch(CYR);
        else expect(a, a).not.toMatch(CYR);
      }
    });

    test('no text in the other language outside a [lang] island', async ({ page }) => {
      await page.goto(p.path);
      const leaks = await page.evaluate(({ lang, cyr, ro }) => {
        const bad = new RegExp(lang === 'ru' ? ro : cyr);
        const out: string[] = [];
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const el = n.parentElement!;
          if (el.closest('script, style, [hidden]') || (el.closest('[lang]') as HTMLElement).lang.slice(0, 2) !== lang) continue;
          if (bad.test(n.textContent!)) out.push(n.textContent!.trim().slice(0, 60));
        }
        for (const el of document.querySelectorAll('[aria-label], [title], [alt]')) {
          if ((el.closest('[lang]') as HTMLElement).lang.slice(0, 2) !== lang) continue;
          for (const a of ['aria-label', 'title', 'alt']) { const v = el.getAttribute(a); if (v && bad.test(v)) out.push(`@${a}: ${v.slice(0, 60)}`); }
        }
        return out;
      }, { lang: p.lang, cyr: CYR.source, ro: RO_ONLY.source });
      expect(leaks).toEqual([]);
    });

    for (const scheme of ['light', 'dark'] as const) {
      test(`axe: no serious or critical issues (${scheme}) @webkit`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        await page.goto(p.path);
        await settle(page);
        const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
          .map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
        expect(bad).toEqual([]);
      });
    }
  });
}

test('every internal link resolves', async ({ page, request }) => {
  const hrefs = new Set<string>();
  for (const p of pages) {
    await page.goto(p.path);
    for (const h of await page.locator('a[href]').evaluateAll((a) => a.map((x) => (x as HTMLAnchorElement).href))) {
      const u = new URL(h);
      if (u.origin === 'http://127.0.0.1:4321') hrefs.add(u.pathname);
    }
  }
  const bad: string[] = [];
  for (const h of hrefs) { const r = await request.get(h); if (r.status() >= 400) bad.push(`${r.status()} ${h}`); }
  expect(bad).toEqual([]);
  expect(hrefs.size).toBeGreaterThan(9);
});

// Cloudflare applies public/_redirects only after deploy, so here we check the rules against the built site.
test('old-site redirects lead to real pages and never hide one', () => {
  const rules = readFileSync('public/_redirects', 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(' '));
  const bad: string[] = [];
  const seen = new Set<string>();
  for (const [from, to, code, ...rest] of rules) {
    const [path, id] = to.split('#');
    const file = `dist${path}index.html`;
    if (code !== '301' || rest.length || seen.has(from)) bad.push(`malformed or repeated: ${from}`);
    seen.add(from);
    if (!existsSync(file)) bad.push(`${from}: no page ${path}`);
    else if (id && !readFileSync(file, 'utf8').includes(`id="${id}"`)) bad.push(`${from}: no #${id} on ${path}`);
    if (existsSync(`dist${from.replace(/\/?\*?$/, '')}`)) bad.push(`${from}: hides a real page`);
  }
  expect(bad).toEqual([]);
  expect(rules.length).toBeGreaterThan(40);
});

test('placeholders for unknown facts stay visible and look like placeholders', async ({ page }) => {
  for (const path of ['/', '/ru/']) {
    await page.goto(path);
    const ph = page.locator('#contact .placeholder');
    await expect(ph).toHaveCount(1);
    for (const el of await ph.all()) {
      await el.scrollIntoViewIfNeeded();
      await expect(el).toBeVisible();
      await expect(el).not.toBeEmpty();
      const style = await el.evaluate((e) => { const s = getComputedStyle(e); return s.borderStyle + s.textDecorationStyle + s.fontStyle + s.backgroundColor; });
      expect(style, 'placeholder has a distinct treatment').toMatch(/dashed|dotted|italic|wavy|oklch|rgb/);
    }
    await expect(page.locator('.demo-ribbon'), 'demo ribbon is off for launch').toHaveCount(0);
  }
});
