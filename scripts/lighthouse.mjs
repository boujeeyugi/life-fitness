// Mobile Lighthouse against `astro preview`: 3 runs per page, median per category, written to .qa/lighthouse/<label>.json.
// Usage: npm run lighthouse -- before|after   (preview must be running on 127.0.0.1:4321)
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';

const label = process.argv[2] ?? 'run';
const base = 'http://127.0.0.1:4321';
const pages = ['/', '/miscare/', '/ru/'];
const RUNS = 3;
const cats = ['performance', 'accessibility', 'best-practices', 'seo'];
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
const out = {};
try {
  for (const p of pages) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) {
      const r = await lighthouse(base + p, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: cats, formFactor: 'mobile' });
      const lhr = r.lhr;
      runs.push({
        ...Object.fromEntries(cats.map((c) => [c, Math.round(lhr.categories[c].score * 100)])),
        lcp: Math.round(lhr.audits['largest-contentful-paint'].numericValue),
        cls: +lhr.audits['cumulative-layout-shift'].numericValue.toFixed(3),
        tbt: Math.round(lhr.audits['total-blocking-time'].numericValue),
      });
    }
    out[p] = Object.fromEntries(Object.keys(runs[0]).map((k) => [k, median(runs.map((r) => r[k]))]));
    console.log(p, JSON.stringify(out[p]));
  }
} finally {
  await chrome.kill();
}
mkdirSync('.qa/lighthouse', { recursive: true });
writeFileSync(`.qa/lighthouse/${label}.json`, JSON.stringify(out, null, 1));
