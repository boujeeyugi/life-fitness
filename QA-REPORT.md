# QA report — Life Fitness v1

Date: 2026-10-29 · Scope: 10 pages (5 RO + 5 RU) in the layout matrix, plus the RO and RU 404 (status and language) in the routes and SEO tests. Chromium at 320–1920 px; WebKit at 390 and 1440 px plus the `@webkit`-tagged e2e tests. Light and dark.

> Update, 2026-12-04: the price list, Telegram params for plans, phone format and address described below were replaced. Current params are in `.qa/booking-params.json`. The rest of this report is a record of the v1 check.

## Summary

**Ready: yes, as a demo for the owner to review. Not yet for public launch.** Four placeholders and one data question have to be settled first (see *Questions for the owner*).

- `npm run qa` (build plus every Playwright project): **366 passed, 0 failed**.
- 11 defects in v1 found and fixed (#1, #2, #4–#12): 5 P1, 1 P2 that is P1 in RU, and 5 P2. No P0. Each fix is its own commit. On top of that: one regression I introduced and fixed before finishing (#3), two polish changes (#13–#14) and one test adjustment (#15).
- Mobile Lighthouse is unchanged at 99–100 in every category, with CLS 0 and TBT 0.
- The "Track lanes" direction is kept as it was. Polish only: no new sections, pages, fonts, colours or tokens, so `global.css` tokens and `DESIGN.md` are untouched.
- No facts were changed: prices, schedule, trainer names and contacts are all as before. Placeholders are still visibly marked, and a test checks that they stay that way.

### What `npm run qa` checks

- **Data:** the schedule matches the poster (34 entries: 32 adult + 2 kids). Direction pages list only their own classes, and plan and package prices are correct.
- **Booking:** every Telegram link in `dist` has a valid `start` param. Every entry point opens the sheet with the right summary and the right deep link. `booking_click` fires exactly once and no analytics script loads without the env vars. The dialog handles Esc, backdrop clicks, the focus trap and scroll lock. Phone copy has a fallback.
- **Interactions:** schedule tabs × filters for every day, tab keyboard navigation, hero lane hover, next class on touch devices, the mobile menu, the mobile bar against the footer, and anchors under the sticky header.
- **Hygiene, on every page:** no console errors or failed requests, all images load, alt text is in the page language, and there is no text in the other language. axe finds no serious or critical issues in light or dark mode. Every internal link resolves.
- **Layout matrix:** 10 pages × 10 widths, plus dark mode at 390 and 1440. It checks for horizontal overflow, elements outside the viewport, words split across lines in headings, lane words, buttons and prices, and WCAG 2.2 target size. Full-page shots go to `.qa/screenshots/` (gitignored).

## Findings

| # | Sev | Where | What was wrong | Fix | Commit |
|---|---|---|---|---|---|
| 1 | P1 | Hero lanes, all pages | "Next class" only looked at today and tomorrow, so from Friday night to Sunday every lane fell back to "see the schedule". | Look a full week ahead; days after tomorrow show the weekday name. | 7743c02 |
| 2 | P1 | Unknown URLs | There was no 404 page. | One static bilingual 404, with RU copy under `/ru/`. It is noindexed and kept out of the sitemap. | 97c18b8 |
| 3 | Regression (mine) | 404 side effect, phones | Introduced by 97c18b8 and fixed before finishing; never in v1. The 404's `global.css` import made Rollup split a shared CSS chunk that loaded after page CSS. As a result `.btn` beat `.header-cta{display:none}` and the header CTA overflowed on phones. | Inline the global and chrome CSS on the 404 only. | e513926 |
| 4 | P1 | RU header, 900–1200 px | "Бесплатное занятие" was clipped. | Use the existing short label and tighten nav spacing in that range. | 1034120 |
| 5 | P1 | Footer, phones | The last footer lines sat behind the fixed mobile bar, because the bar padding came before the base `.site-footer` rule and lost the cascade. | Move the padding after the base rule. | 50a77f9 |
| 6 | P1 | RU kids section, 320 px | Horizontal overflow: the grid track and the CTAs could not shrink below their content width. | `minmax(0,1fr)`; the CTAs wrap. | d5ade71 |
| 7 | P2 (P1 in RU) | Mobile bar, 320–360 px | "Расписание" pushed the 1fr track past the viewport. | `minmax(0,…)` tracks; button text wraps. | 119d4ea |
| 8 | P2 | Hero lanes, 900–1023 px | Three lanes leave about 175 px for the word, so "Движение" broke mid-word at the 3rem floor. | Lower the floor and slope in that range only. | 8bcd4c6 |
| 9 | P2 | Booking sheet | The page behind kept scrolling while the sheet was open; iOS ignores `overscroll-behavior` on a dialog. | `html:has(.sheet[open]) { overflow: hidden }`. | 3f7c073 |
| 10 | P2 | Header CTA, direction pages | It opened the sheet on "don't know yet", while the mobile bar and the page CTA already preselect the direction. | The header uses the same choice as the mobile bar. | 479b86a |
| 11 | P2 | Mobile menu | Opening it left focus on the button, so keyboard and screen-reader users started outside the nav. | Focus moves to the first nav link; Esc returns focus to the button. | afd20d3 |
| 12 | P2 | Phone copy in the sheet | With the clipboard blocked (permissions or an insecure context), the button did nothing. | Fall back to selecting the number so it can be copied by hand. | d2b9f68 |
| 13 | Polish | Team, phones | Six full-width placeholder squares took three screens at 390 px. | A list with a 5.5rem square on the left; the whole team fits in about one screen. | c8d1c89 |
| 14 | Polish | Kids CTAs, phones | One full-width button sat over one ragged one. | Both span the column. | a6acf90 |
| 15 | — | Test | The class-count assertion had guessed the answer to an open data question (see Q1). | It now accepts either honest count (34 or 32) and checks that the strip, the hero and the meta description agree. | 4910f35 |

The tooling is in devDependencies only: Playwright, `@axe-core/playwright`, Lighthouse and chrome-launcher (91a9f4b). No runtime JS dependency was added. The client JS changes are a few lines in `src/scripts/main.ts`: menu focus and the copy fallback.

## Booking params

These come from `.qa/booking-params.json`, which the booking test regenerates from `dist` on every run. There are **202 Telegram links** using **45 distinct `start` params**: 5 trial, 6 plan and 34 class (one per poster slot). Every param matches `^[A-Za-z0-9_-]{1,64}$` and its kind format (`trial_*`, `abon_*`, `<class>_<lu|ma|mi|jo|vi|sa>_<HHMM>`). Each href is exactly `https://t.me/<bot>?start=<param>`.

| Param | Kind | Links | Pages |
|---|---|---|---|
| `trial_energie` | trial | 8 | `/energie/` `/ru/energiya/` |
| `trial_kids` | trial | 10 | `/` `/life-kids/` `/ru/` `/ru/life-kids/` |
| `trial_miscare` | trial | 8 | `/miscare/` `/ru/dvizhenie/` |
| `trial_nehotarat` | trial | 8 | `/` `/ru/` |
| `trial_stare-de-bine` | trial | 8 | `/ru/garmoniya/` `/stare-de-bine/` |
| `abon_12luni` | plan | 8 | `/` `/energie/` `/miscare/` `/ru/` `/ru/dvizhenie/` `/ru/energiya/` `/ru/garmoniya/` `/stare-de-bine/` |
| `abon_3luni` | plan | 2 | `/` `/ru/` |
| `abon_6luni` | plan | 2 | `/` `/ru/` |
| `abon_daytime` | plan | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `abon_grup10` | plan | 4 | `/` `/energie/` `/ru/` `/ru/energiya/` |
| `abon_pt10` | plan | 4 | `/` `/miscare/` `/ru/` `/ru/dvizhenie/` |
| `abs_mi_1000` | class | 4 | `/` `/miscare/` `/ru/` `/ru/dvizhenie/` |
| `bodypump_vi_1800` | class | 4 | `/` `/miscare/` `/ru/` `/ru/dvizhenie/` |
| `bodysculpt_mi_1800` | class | 4 | `/` `/miscare/` `/ru/` `/ru/dvizhenie/` |
| `box_jo_2000` | class | 4 | `/` `/energie/` `/ru/` `/ru/energiya/` |
| `box_ma_2000` | class | 4 | `/` `/energie/` `/ru/` `/ru/energiya/` |
| `circuit_ma_1900` | class | 4 | `/` `/energie/` `/ru/` `/ru/energiya/` |
| `core_ma_1800` | class | 4 | `/` `/miscare/` `/ru/` `/ru/dvizhenie/` |
| `fitball_lu_1800` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `functional_jo_1800` | class | 4 | `/` `/energie/` `/ru/` `/ru/energiya/` |
| `glutes_lu_1000` | class | 4 | `/` `/miscare/` `/ru/` `/ru/dvizhenie/` |
| `gymkids_jo_1800` | class | 4 | `/` `/life-kids/` `/ru/` `/ru/life-kids/` |
| `gymkids_ma_1800` | class | 4 | `/` `/life-kids/` `/ru/` `/ru/life-kids/` |
| `healthyback_jo_2000` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `interval_jo_1900` | class | 4 | `/` `/energie/` `/ru/` `/ru/energiya/` |
| `pilates_jo_0900` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `pilates_lu_0900` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `pilates_lu_2000` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `pilates_ma_0900` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `pilates_mi_0900` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `pilates_vi_0900` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `step_vi_1900` | class | 4 | `/` `/energie/` `/ru/` `/ru/energiya/` |
| `stretching_ma_2000` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `stretching_vi_2000` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `taichi_lu_1100` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `taichi_mi_1100` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `taichi_vi_1100` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `totalbody_lu_1900` | class | 4 | `/` `/miscare/` `/ru/` `/ru/dvizhenie/` |
| `totalbody_vi_1000` | class | 4 | `/` `/miscare/` `/ru/` `/ru/dvizhenie/` |
| `upperbody_mi_1900` | class | 4 | `/` `/miscare/` `/ru/` `/ru/dvizhenie/` |
| `yoga_lu_1900` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `yoga_mi_1900` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `yoga_sa_1000` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `yoga_vi_1900` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |
| `yogalates_mi_2000` | class | 4 | `/` `/ru/` `/ru/garmoniya/` `/stare-de-bine/` |

## Mobile Lighthouse

`npm run lighthouse -- before|after` runs against `astro preview`, mobile form factor, 3 runs per page, and reports the median. The raw results are in `.qa/lighthouse/before.json` and `after.json`.

| Page | Run | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| `/` | before | 99 | 100 | 100 | 100 | 2256 ms | 0 | 0 ms |
| `/` | after | 99 | 100 | 100 | 100 | 2255 ms | 0 | 0 ms |
| `/miscare/` | before | 100 | 100 | 100 | 100 | 1803 ms | 0 | 0 ms |
| `/miscare/` | after | 100 | 100 | 100 | 100 | 1803 ms | 0 | 0 ms |
| `/ru/` | before | 99 | 100 | 100 | 100 | 2259 ms | 0 | 0 ms |
| `/ru/` | after | 99 | 100 | 100 | 100 | 2257 ms | 0 | 0 ms |

None of the fixes cost anything measurable.

## Before / after

The images are in `.qa/before-after/`, as `<case>-before.png` and `<case>-after.png`:

| Case | Shows |
|---|---|
| `ro-home-390` | Full home page on a phone: team list, kids CTAs, footer |
| `ro-home-1440` | Full home page on desktop. It should look the same, since nothing changed at this width. |
| `ro-footer-390` | The last footer lines are now clear of the mobile bar (#5) |
| `ru-header-1024` | The RU header CTA is no longer clipped (#4) |
| `ru-kids-320` | The RU kids section without horizontal overflow (#6) |
| `ru-mobilebar-360` | The mobile bar buttons inside the viewport (#7) |

## Critique and polish applied

**What works and was left alone.** The "Track lanes" idea carries the page well. It uses three coloured lanes as the navigation model: hero, filters, direction pages and tags all speak the same colour language. A visitor learns it once and can then read the schedule at a glance. The display type is tall and condensed, the body type is quiet, the surfaces are warm off-white, and the red is used sparingly, so it stays reserved for "book". Nothing here needed replacing.

**Where it broke down.** Nearly every weakness was at the edges, not in the concept:

- **Narrow phones in Russian.** The longer words ("Расписание", "Бесплатное занятие", "Движение") pushed past fixed-width tracks at 320–360 px and at 900–1200 px. Fixes #4, #6, #7 and #8 let tracks shrink and labels wrap. They use the short labels that already existed instead of new copy.
- **Placeholder weight on phones.** With no trainer photos yet, six empty squares dominated the middle of the home page. The phone list layout (#13) keeps the team scannable now and still works when real photos arrive, since they fill the same squares.
- **Small inconsistencies in the booking flow.** The header CTA forgot which direction page you were on (#10). The page scrolled under the sheet (#9). Copy failed silently (#12). Each is small, but together they make the main conversion path feel less solid than it looks.
- **Rhythm of paired buttons.** The kids section had one full-width button and one ragged one (#14); both now span the column.

**Considered and not done** (each would have needed a new section, new facts, or a departure from the direction):

- A map or opening-hours block in the hero. That needs real data first.
- Trainer bios. These would be new facts.
- A second accent colour for the kids section. That would be outside the token system.

## Questions for the owner

| # | Question | Why it matters | Where it shows |
|---|---|---|---|
| Q1 | The trust strip and the hero say **"34 group classes per week"**. That total includes the **2 kids gymnastics slots**; there are 32 adult classes. Should the number be 34, or 32 for adults only? | The label says "group classes" without "for adults". A parent or an adult could each read it their own way. It is unchanged at 34 until you decide. | Home RO and RU: trust strip, hero subtitle, meta description |
| Q2 | **Address** of the club. | Placeholder ("Adresă: de completat"). Required before launch. | `#contact` |
| Q3 | **Opening hours.** | Placeholder ("Program: de completat"). Required before launch. | `#contact` |
| Q4 | **Telegram bot username.** | Placeholder ("Bot: de completat"). All 202 booking links point to the placeholder bot, so none of them will work until the real username replaces it. | Every booking link |
| Q5 | **Trainer photos** (6). | Placeholder squares ("Foto în curând" / "Фото скоро"). The layout is ready for them. | Team section, home RO and RU |

The demo ribbon ("DEMO · v1 …") stays on until Q2–Q5 are resolved.
