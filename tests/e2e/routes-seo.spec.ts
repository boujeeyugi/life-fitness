// Routes, 404, language switch and the SEO head on all ten pages.
import { test, expect } from '@playwright/test';
import { pages, pathOf } from '../helpers';

const local = (u: string) => u.replace('https://lifefitness.md', 'http://127.0.0.1:4321');

test.describe('routes', () => {
  for (const p of pages) {
    test(`${p.path} returns 200 @webkit`, async ({ request }) => {
      const r = await request.get(p.path);
      expect(r.status()).toBe(200);
    });
  }

  test('unknown RO path serves a Romanian 404', async ({ page }) => {
    const r = await page.goto('/nu-exista/');
    expect(r!.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', /^ro/);
    await expect(page.locator('h1:visible')).toHaveText(/Pagina/);
    await expect(page.locator('a[href="/"]').first()).toBeVisible();
  });

  test('unknown RU path serves a Russian 404', async ({ page }) => {
    const r = await page.goto('/ru/net-takoj/');
    expect(r!.status()).toBe(404);
    // One static 404.html serves every path; the RU text must win under /ru/.
    await expect(page.locator('h1:visible')).toHaveText(/[А-яЁё]/);
    await expect(page.locator('a[href="/ru/"]:visible').first()).toBeVisible();
  });

  for (const p of pages) {
    test(`language switch on ${p.path} lands on the twin page`, async ({ page }) => {
      await page.goto(p.path);
      const other = p.lang === 'ro' ? 'ru' : 'ro';
      const sw = page.locator('header a.lang-switch');
      await expect(sw).toHaveAttribute('href', pathOf(p.key, other));
      await expect(sw).toHaveAttribute('lang', other);
      await expect(page.locator('footer a.lang-switch')).toHaveAttribute('href', pathOf(p.key, other));
    });
  }
});

test.describe('head', () => {
  test('titles and descriptions are unique; canonical, hreflang, OG and lang are right', async ({ page, request }) => {
    const titles = new Set<string>(), descs = new Set<string>();
    for (const p of pages) {
      await page.goto(p.path);
      const head = await page.evaluate(() => {
        const m = (s: string) => document.querySelector(s)?.getAttribute('content') ?? document.querySelector(s)?.getAttribute('href') ?? null;
        return {
          lang: document.documentElement.lang, title: document.title, desc: m('meta[name="description"]'), canonical: m('link[rel="canonical"]'),
          ro: m('link[hreflang="ro"]') ?? m('link[hreflang^="ro"]'), ru: m('link[hreflang="ru"]') ?? m('link[hreflang^="ru"]'), xd: m('link[hreflang="x-default"]'),
          ogTitle: m('meta[property="og:title"]'), ogDesc: m('meta[property="og:description"]'), ogUrl: m('meta[property="og:url"]'),
          ogImage: m('meta[property="og:image"]'), ogLocale: m('meta[property="og:locale"]'), twitter: m('meta[name="twitter:card"]'),
        };
      });
      expect(head.lang, p.path).toMatch(new RegExp(`^${p.lang}`));
      expect(head.title.length, p.path).toBeGreaterThan(10);
      expect(head.desc?.length ?? 0, p.path).toBeGreaterThan(50);
      titles.add(head.title); descs.add(head.desc!);
      expect(head.canonical, p.path).toBe(`https://lifefitness.md${p.path}`);
      expect(head.ro, p.path).toBe(`https://lifefitness.md${pathOf(p.key, 'ro')}`);
      expect(head.ru, p.path).toBe(`https://lifefitness.md${pathOf(p.key, 'ru')}`);
      expect(head.xd, p.path).toBe(`https://lifefitness.md${pathOf(p.key, 'ro')}`);
      expect(head.ogTitle && head.ogDesc && head.ogUrl && head.ogLocale && head.twitter, p.path).toBeTruthy();
      expect(head.ogUrl).toBe(head.canonical);
      const img = await request.get(local(head.ogImage!));
      expect(img.status(), head.ogImage!).toBe(200);
      expect(img.headers()['content-type']).toMatch(/image\/(jpeg|png|webp)/);
    }
    expect(titles.size).toBe(pages.length);
    expect(descs.size).toBe(pages.length);
  });

  test('OG image is 1200×630', async ({ page }) => {
    await page.goto('/');
    const src = local((await page.locator('meta[property="og:image"]').getAttribute('content'))!);
    await page.goto(src);
    const size = await page.evaluate(() => { const i = document.querySelector('img')!; return [i.naturalWidth, i.naturalHeight]; });
    expect(size).toEqual([1200, 630]);
  });

  test('sitemap lists the ten pages and robots.txt points to it', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toMatch(/Sitemap:\s*https:\/\/lifefitness\.md\/sitemap-index\.xml/);
    const index = await (await request.get('/sitemap-index.xml')).text();
    const subs = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => local(m[1]));
    const locs: string[] = [];
    for (const s of subs) locs.push(...[...(await (await request.get(s)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
    expect(locs.sort()).toEqual(pages.map((p) => `https://lifefitness.md${p.path}`).sort());
  });

  test('JSON-LD is an ExerciseGym with address, phone and Instagram, without hours while they are unknown', async ({ page }) => {
    for (const path of ['/', '/ru/']) {
      await page.goto(path);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const gym = blocks.map((b) => JSON.parse(b)).find((j) => j['@type'] === 'ExerciseGym');
      expect(gym, path).toBeTruthy();
      expect(gym['@context']).toMatch(/schema\.org/);
      expect(gym.name).toMatch(/Life Fitness/);
      expect(gym.telephone).toBe('+37360044448');
      expect(gym.url).toMatch(/^https:\/\/lifefitness\.md\/?$/);
      expect(gym.address).toEqual({ '@type': 'PostalAddress', streetAddress: 'str. Albișoara 82/8', addressLocality: 'Chișinău', addressCountry: 'MD' });
      expect(gym.sameAs).toEqual(['https://www.instagram.com/lifefitness_md/']);
      expect(gym).not.toHaveProperty('openingHours');
      expect(gym).not.toHaveProperty('openingHoursSpecification');
    }
  });
});
