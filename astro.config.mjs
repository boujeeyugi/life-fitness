// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Scripts stay out of the HTML: it must fit the first network round trips (LCP).
  vite: { build: { assetsInlineLimit: (file) => (/\.(m?js|ts)$|_astro_type_script/.test(file) ? false : undefined) } },
  site: 'https://lifefitness.md',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'ro', locales: { ro: 'ro-MD', ru: 'ru-MD' } },
    }),
  ],
});
