# Life Fitness · lifefitness.md (v1)

Static site for the Life Fitness gym in Chișinău, in Romanian (`/`) and Russian (`/ru/`). One job: book a free first session or a class through the Telegram bot.

Stack: [Astro](https://astro.build) (static output), `@astrojs/sitemap`, self-hosted Onest and Sofia Sans Extra Condensed fonts. No client framework; the little JavaScript there is (schedule "now" marker, booking sheet, filters, analytics) is inline per component.

## Commands

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # writes dist/
npm run preview   # serves dist/ locally
```

## Pages

| RO | RU |
|---|---|
| `/` | `/ru/` |
| `/miscare/` | `/ru/dvizhenie/` |
| `/energie/` | `/ru/energiya/` |
| `/stare-de-bine/` | `/ru/garmoniya/` |
| `/life-kids/` | `/ru/life-kids/` |

The language switch keeps the equivalent page. Every page has its own title, description, OG tags, canonical and hreflang (ro, ru, x-default). `sitemap-index.xml` and `robots.txt` are generated at build.

## Deploy

Both hosts use the same settings: build command `npm run build`, output directory `dist`, Node 22 (Astro 7 needs 22.23.4 or newer; `.nvmrc` pins 22, or set `NODE_VERSION=22` on the host).

- **Cloudflare Pages:** Workers & Pages → Create → Pages → connect the repo → framework preset "Astro" (or set the two values above). Add the env vars below under Settings → Variables.
- **Netlify:** Add new site → import the repo → build `npm run build`, publish `dist`. Env vars under Site configuration → Environment variables.

Then point `lifefitness.md` at the host. If the domain changes, update `url` in `src/data/site.ts` and `site` in `astro.config.mjs`.

## Analytics (optional)

| Variable | Effect |
|---|---|
| `PUBLIC_GA4_ID` | Loads GA4 (`G-XXXXXXX`). Unset: no script at all. |
| `PUBLIC_META_PIXEL_ID` | Loads Meta Pixel. Unset: no script at all. |

Booking buttons open a confirm sheet; its "Open Telegram" button fires `booking_click` (GA4 event and Pixel custom event) with the `param` it sends to the bot. The variables are read at build time, so rebuild after changing them.

## Editing content

All content is data in `src/data/*.ts`. Pages compute counts, "times per week", next classes and similar values from it; nothing is typed twice.

| File | What it holds |
|---|---|
| `site.ts` | `telegram` (where bookings go: phone as `+373…` or a username without `@`), phone, email, address, map link, Instagram, `hours`, `demo` ribbon flag, class length |
| `schedule.ts` | The weekly timetable (day, time, class id) |
| `classes.ts` | Class names, descriptions, intensity, direction |
| `directions.ts` | The three lanes plus Kids: words, subtitles, intro, extras, plans shown |
| `plans.ts` | Memberships (standard and student / 70+ prices) and visit packs |
| `training.ts` | Personal training prices, and the one-line explanation of "Split" |
| `services.ts` | Massage, solarium, freezing and transferring a membership |
| `promo.ts` | The current promo: offers, texts, `active`, `startsAt`, `endsAt` |
| `trainers.ts` | Team and which direction each trainer leads |
| `kids.ts` | Life Kids content |
| `faq.ts` | Questions and answers |
| `photos.ts` | Which image each section uses, alt text in RO and RU, original source |
| `seo.ts` | Page titles and descriptions |
| `ui.ts` | Interface strings in RO and RU |

Booking links are `https://t.me/{telegram}?text={message}`: Telegram opens a chat with the gym and the message is already typed; the visitor presses Send. The message wording is in `ui.ts` (`msgClass`, `msgTrial`, `msgTrialUnsure`, `msgPrice`), the links are built in `src/lib/data.ts`. Each booking also has a short parameter (`data-param`, at most 64 characters of `A-Z a-z 0-9 _ -`), sent with the `booking_click` analytics event; the build fails on a bad one.

The promo disappears by itself after `endsAt` (last day included, Chișinău time), even if the site isn't rebuilt. While `endsAt` is `null` it stays until you set `active: false` and rebuild.

### Before launch

1. **Telegram:** the number in `telegram` (`site.ts`) needs a Telegram account that anyone can find by number (Settings → Privacy → Phone Number). Test a booking from a phone that doesn't have the number saved. If the gym gets a username, put it there instead.
2. **Hours and promo end date:** fill `hours` in `site.ts` (both languages; while `null`, the site shows a dashed placeholder) and `endsAt` in `promo.ts`.
3. **Photos:** the images in `src/assets/photos/` are Unsplash stock (sources in `photos.ts`). Replace them with real photos of the gym under the same file names, or update the imports.
4. **Unconfirmed data:** check the trainer to direction mapping, the Kids prices and ages, the kids box and stretching times, and the 60 minute class length.
5. **Demo ribbon:** done, `demo: false` in `site.ts`. Set it back to `true` to show the "DEMO / v1" ribbon on a preview build.

## Design

See `DESIGN.md` (tokens, rules, components) and `.impeccable/design.json`. Colors live as CSS custom properties in `src/styles/global.css`, light and dark.
