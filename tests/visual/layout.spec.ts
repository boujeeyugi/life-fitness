// Visual matrix: 10 pages × 10 widths (light) + 390/1440 (dark). Layout assertions everywhere; full-page shots at 390 and 1440
// go to .qa/screenshots/<QA_LABEL>/<browser>/ for the before/after comparison. Shots are evidence, not baselines.
import { test, expect, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { pages, slug, moments, settle, blockTelegram } from '../helpers';

const widths = [320, 360, 390, 768, 900, 960, 1024, 1280, 1440, 1920];
const shotWidths = [390, 1440];
const label = process.env.QA_LABEL ?? 'latest';

async function layoutProblems(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    const vw = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > vw + 1) out.push(`content wider than the viewport (body clips it): ${document.documentElement.scrollWidth} > ${vw}`);
    const clips = (el: Element) => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o !== 'visible') return true; } return false; };
    const name = (e: Element) => `${e.tagName.toLowerCase()}.${[...e.classList].join('.')}`;
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden' || el.closest('dialog:not([open]), [hidden], .sr-only, .visually-hidden')) continue;
      if ((r.right > vw + 1 || r.left < -1) && !clips(el)) out.push(`outside viewport: ${name(el)} ${Math.round(r.left)}–${Math.round(r.right)}`);
    }
    // A word split across two lines (overflow-wrap: anywhere / break-all) in headings, lane words, buttons and prices.
    for (const el of document.querySelectorAll('h1, h2, h3, .lane-word, .btn, .plan-price, .pack-price')) {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        for (const m of n.textContent!.matchAll(/[^\s\-–·/]{4,}/g)) {
          const rg = document.createRange(); rg.setStart(n, m.index!); rg.setEnd(n, m.index! + m[0].length);
          const tops = new Set([...rg.getClientRects()].filter((c) => c.width > 0).map((c) => Math.round(c.top)));
          if (tops.size > 1) out.push(`word split: "${m[0]}" in ${name(el)}`);
        }
      }
    }
    // WCAG 2.2 target size (minimum): interactive targets at least 24×24 unless inline in text.
    for (const el of document.querySelectorAll('a[href], button, [role=tab], input, select, summary')) {
      const r = el.getBoundingClientRect();
      if (!r.width || el.closest('p, li > span, dialog:not([open]), [hidden]') || getComputedStyle(el).display === 'inline') continue;
      if (r.width < 24 || r.height < 24) out.push(`small target: ${name(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    return [...new Set(out)];
  });
}

for (const p of pages) {
  test.describe(p.path, () => {
    for (const width of widths) {
      for (const scheme of ['light', 'dark'] as const) {
        if (scheme === 'dark' && !shotWidths.includes(width)) continue;
        const tag = shotWidths.includes(width) ? ' @webkit' : '';
        test(`${width} ${scheme}${tag}`, async ({ page, context, browserName }) => {
          await context.clock.setFixedTime(new Date(moments.mon0830));
          await blockTelegram(context);
          await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
          await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
          await page.goto(p.path);
          await settle(page);
          // The mobile bar tucks away while a page CTA is on screen; measure it shown so the result doesn't depend on scroll.
          await page.evaluate(() => document.querySelector('[data-mobile-bar]')?.classList.remove('is-tucked'));
          expect(await layoutProblems(page)).toEqual([]);
          if (shotWidths.includes(width)) {
            const dir = `.qa/screenshots/${label}/${browserName}`;
            mkdirSync(dir, { recursive: true });
            await page.screenshot({ path: `${dir}/${p.lang}-${slug(p)}-${width}-${scheme}.png`, fullPage: true, animations: 'disabled' });
          }
        });
      }
    }
  });
}
