// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://lifefitness.md',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'ro', locales: { ro: 'ro-MD', ru: 'ru-MD' } },
    }),
  ],
});
