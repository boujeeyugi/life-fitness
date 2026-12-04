---
name: Life Fitness
description: Three lanes of one track, booked in Telegram.
colors:
  ground: "oklch(0.985 0.006 120)"
  surface: "oklch(0.955 0.01 130)"
  ink: "oklch(0.2 0.02 160)"
  muted: "oklch(0.43 0.02 160)"
  rule: "oklch(0.85 0.012 140)"
  on-fill: "oklch(0.99 0.004 120)"
  miscare: "oklch(0.45 0.12 155)"
  miscare-fill: "oklch(0.42 0.11 155)"
  energie: "oklch(0.5 0.19 22)"
  energie-fill: "oklch(0.49 0.19 22)"
  stare: "oklch(0.49 0.085 230)"
  stare-fill: "oklch(0.47 0.08 230)"
  kids: "oklch(0.55 0.13 75)"
  kids-fill: "oklch(0.82 0.16 85)"
  on-kids: "oklch(0.22 0.04 70)"
  band: "oklch(0.19 0.025 160)"
  on-band: "oklch(0.96 0.008 120)"
  on-band-muted: "oklch(0.78 0.015 150)"
typography:
  display:
    fontFamily: "'Sofia Sans XC', 'Arial Narrow', sans-serif"
    fontSize: "clamp(3rem, 8.5vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.86
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "'Sofia Sans XC', 'Arial Narrow', sans-serif"
    fontSize: "clamp(2.6rem, 7vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.005em"
  title:
    fontFamily: "'Sofia Sans XC', 'Arial Narrow', sans-serif"
    fontSize: "1.75rem"
    fontWeight: 750
    lineHeight: 1
  body:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  lead:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Onest', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 650
    lineHeight: 1.3
rounded:
  base: "4px"
  pill: "999px"
spacing:
  gutter: "clamp(1rem, 4vw, 2.5rem)"
  section: "clamp(4rem, 10vw, 7.5rem)"
  max: "82rem"
components:
  button-primary:
    backgroundColor: "{colors.energie-fill}"
    textColor: "{colors.on-fill}"
    rounded: "{rounded.base}"
    padding: "0.7rem 1.25rem"
    height: "48px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.base}"
    padding: "0.7rem 1.25rem"
    height: "48px"
  button-ghost-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.45rem 0.95rem"
    height: "44px"
  band:
    backgroundColor: "{colors.band}"
    textColor: "{colors.on-band}"
---

# Design System: Life Fitness

## Overview

**Creative North Star: "Track lanes"**

The site is a running track seen from above: three numbered lanes, each a direction of the gym (1 Mișcare, 2 Energie, 3 Stare de bine), each with its own color. Kids sit outside the lanes in sun yellow. The visitor picks a lane by how they want to feel, sees its next class, and books it in Telegram. The look is sporty editorial print, not app chrome: a pale tinted ground, ink hairline rules, huge italic condensed uppercase words, and one duotone photo per lane.

Density is generous on mobile and editorial on desktop. Type size carries volume: the lane word is the loudest thing on any screen, then the section headline, then everything else is calm Onest body. Structure comes from rules and color fields, not boxes. An ECG pulse line is the finish line drawn across the hero and direction headers. The Now/Next schedule states behave like VU meters.

Dark mode is a first-class mirror: the ground goes to deep green-black, lane text colors lift in lightness, and lane fills stay dark enough to carry white text.

**Key Characteristics:**
- Three lane colors plus kids yellow, each scoped through `--c` / `--c-fill` / `--c-on`.
- Italic condensed uppercase display at 0.86 line-height.
- Hairline rules and color fields instead of cards and shadows.
- Grayscale photos multiplied into the lane color (duotone).
- One action everywhere: book through Telegram.

## Colors

A pale green-tinted paper with near-black green ink, three saturated lane colors and one warm yellow, all in OKLCH.

### Primary
- **Energie Crimson** (energie / energie-fill): lane 2, and the site-wide booking color. The primary button, text selection and caret all use it, because booking a free session is the one job of the site.

### Secondary (lane colors)
- **Mișcare Track Green** (miscare / miscare-fill): lane 1, movement and strength.
- **Stare Lake Blue** (stare / stare-fill): lane 3, calm and recovery.
- **Kids Sun Yellow** (kids-fill with on-kids text; kids for yellow-on-ground text): Life Kids. The only fill light enough to need dark text.

Each lane has two values. The plain token is for text and strokes on the ground (contrast-checked for text). The `-fill` token is for solid fields that carry `on-fill` white text.

### Neutral
- **Tinted Paper** (ground): the page background.
- **Paper Shade** (surface): a quiet secondary field for selected picks and inset areas.
- **Green Ink** (ink): text, strong rules, the ghost button outline, focus rings outside lanes.
- **Field Grey** (muted): metadata, past schedule rows, secondary labels.
- **Hairline** (rule): row separators and chip borders.
- **Night Band** (band, on-band, on-band-muted): the dark contact band near the footer, the one full-bleed dark field in light mode.

### Named Rules
**The Lane Scope Rule.** Components never name a lane color directly. They read `--c`, `--c-fill` and `--c-on`, and a `.d-miscare` / `.d-energie` / `.d-stare` / `.d-kids` ancestor sets them. A new component works in every lane for free.

**The Text-or-Fill Rule.** A plain lane token is for text and strokes; a `-fill` token is for areas under text. Never set body text in a `-fill` value, never put white text on a plain lane token in dark mode.

**The One Booking Color Rule.** Outside a lane scope, the booking action is Energie Crimson. Inside a lane, it takes the lane's fill (`btn-dir`).

## Typography

**Display Font:** Sofia Sans Extra Condensed (with Arial Narrow)
**Body Font:** Onest (with system-ui)

**Character:** A tall, fast, italic condensed face shouting single words like lane markings, against a friendly, round, very legible grotesk for everything a visitor actually reads. Both are self-hosted and subset to Latin plus Romanian and Cyrillic.

### Hierarchy
- **Display** (800 italic uppercase, clamp(3rem, 8.5vw, 6rem), 0.86): the hero headline and the direction word. The direction word scales up to clamp(3.25rem, 15vw, 6rem).
- **Headline** (800 uppercase, clamp(2.6rem, 7vw, 4.5rem), 0.9): section titles (`.h2`). Upright, so the italic stays reserved for lane words.
- **Title** (750 uppercase, 1.75rem, 1): sub-headings and schedule times, which also use tabular figures.
- **Body** (400, 1rem, 1.55): all reading text. Leads at 1.125rem in muted, max 38rem.
- **Label** (600–700, 0.8125–0.875rem): tags, metadata, state badges. Schedule state badges are 0.75rem uppercase with 0.04em tracking.

### Named Rules
**The Type Is Volume Rule.** The size of a word says how much it matters. One display word per viewport; never two competing display lines.

**The Italic Means Lane Rule.** Display italic marks lane names and the lane word, plus the mobile menu items that lead to them. Section headlines stay upright.

**The Tabular Clock Rule.** Every time, price and count uses tabular lining figures (`.num`), so schedule columns never jitter.

## Layout

A single centered column, max 82rem, with a fluid gutter (clamp(1rem, 4vw, 2.5rem)). Sections breathe at clamp(4rem, 10vw, 7.5rem) block padding. The section head is one column on phones and a two-column split at 900px: headline left, a short lead (max 26rem) right, aligned to the bottom.

Mobile first. The hero lanes are stacked full-width rows on phones and three columns side by side from 900px. Lists (schedule, plans, the "what you do here" items) are rows divided by hairlines, not grids of cards. The week grid becomes a seven-column calendar from 800px. Below 900px a sticky booking bar sits at the bottom and tucks away while the in-page CTA is on screen.

Breakpoints in use: 700px (sheet, two-column lists), 800px (week grid, other-directions row), 900px (desktop nav, split heads, lanes in a row), 1100px (three-column lists).

## Elevation & Depth

Flat. No resting shadows anywhere. Depth comes from color fields (lane fills, the night band), the duotone photo layer under lane text, and hairline rules. The only shadow-like device is an inset 1px ring on a selected pick in the booking sheet, which marks state, not height. The booking sheet itself is a native `<dialog>` over a dimmed backdrop.

### Named Rules
**The Flat Track Rule.** Surfaces never lift. Separate things with a rule or a color field. A shadow is allowed only as an inset state ring.

## Shapes

Nearly square. One small radius (4px) on buttons, lane panels, picks and the sheet on desktop. Chips and the lane arrow button are the only round shapes (pill and circle). The booking sheet on phones has 10px top corners so it reads as a bottom sheet. Short 3px bars (the tag mark, footer direction marks) echo lane lines. The ECG line is a 1.5px stroke drawn edge to edge.

## Components

### Buttons
- **Shape:** gently squared (4px), min height 48px, 1.5px border in the fill color.
- **Primary:** Energie Crimson fill, white text, Onest 650 at 1rem.
- **Direction:** the same button reading the lane fill (`btn-dir`), dark text on kids yellow.
- **Ghost:** transparent with an ink outline; hover fills with ink and flips the text to ground.
- **Hover / Focus:** a 1px lift and a 0.05 lightness darken of the fill, 0.2s ease-out. Focus is a 2px ring at 3px offset, in the lane color inside a lane.
- **Small:** 44px min height, still a full touch target.

### Chips
- **Style:** pill outline in hairline, 44px min height, Onest 550.
- **State:** `aria-pressed="true"` fills with the lane fill and flips text to `--c-on`. A small dot shows the lane color when unpressed.

### Lists and rows
- **Corner Style:** none; rows are separated by 1px hairlines under a strong top rule.
- **Background:** the ground. A live row (Now) gets a 9% wash of its lane fill.
- **Internal Padding:** generous block padding, no inner boxes.

### Navigation
- **Style:** the wordmark left, links in Onest 550 at 0.9375rem, and a language switch that keeps the equivalent page. Below 900px a menu opens a full-height list of lane words in display italic.

### Lane panel (signature)
A colored panel per direction: the lane number and icon, the huge italic lane word, a one-line subtitle, the next class, and a round arrow. A grayscale photo sits underneath, multiplied into the lane fill at 0.6 opacity. Stacked on phones, side by side on desktop.

### Schedule row and meter (signature)
Each row: the time in display numerals, the class name and tagged lane, an intensity meter (three bars of 40/70/100% height, lit to the level), and a book button. Now is a filled badge with the lane fill; Next is an outlined badge in the lane color; past rows go muted and lose their book button.

### Memberships and price lists
Memberships are columns divided by hairlines; only the best value sits on the Night Band, and there is one best value at a time. A two-part switch (4px outline, ink fill on the selected half) swaps standard and student / 70+ prices in the same cell, so nothing moves. Everything else (visits, personal training, services) is rows with hairlines, never cards. A promo uses the same columns plus a short 3px Crimson bar over its title.

### Booking sheet
A native dialog: bottom sheet on phones, centered card from 700px, sliding in over 0.32s. Picks are bordered tiles with a lane-colored icon square; the confirm button is full width at 52px.

## Do's and Don'ts

### Do:
- **Do** scope every new lane-aware component through `--c` / `--c-fill` / `--c-on`.
- **Do** keep one display word per viewport and set it in Sofia Sans XC 800 italic uppercase.
- **Do** separate content with 1px rules and color fields.
- **Do** run photos through grayscale and multiply them into the lane fill.
- **Do** use tabular figures for every time, price and count.
- **Do** keep touch targets at 44px or more and the booking CTA reachable on every phone screen.
- **Do** honor `prefers-reduced-motion`: the ECG draw, the sheet slide and the bar tuck all switch off.

### Don't:
- **Don't** use resting drop shadows or floating cards.
- **Don't** introduce a radius other than 4px, pill or circle.
- **Don't** put white text on a plain lane token in dark mode; use the `-fill` value.
- **Don't** add a fifth hue. The palette is three lanes, kids yellow, and neutrals.
- **Don't** set body copy in the display face.
