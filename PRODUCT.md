# Product

<!-- impeccable:product-schema 1 -->

<!-- Interview answered from the owner's written brief (lifefitness.md v1 brief), per the brief's instruction to self-answer. -->

## Platform

web

## Stack

Astro (latest stable), static output, minimal client JS (vanilla scripts / small islands, no UI framework). Deploy as static files to Cloudflare Pages or Netlify. Set by the brief.

## Users

Adults in Chișinău, Moldova, mostly on a phone, arriving from Instagram, Google Maps or word of mouth. Bilingual city: Romanian and Russian are equal. Situation: they are considering a gym, or a specific class, and want to know quickly what is offered, when, for how much, and how to start. Secondary: parents looking for kids programs (gymnastics, boxing, stretching). Reviewer of v1: the gym owner, who will request changes.

## Product Purpose

The website of Life Fitness, a gym in Chișinău. Its single job: get a visitor to book a **free first session** or a **specific class** via Telegram. Success = a `booking_click` (Telegram open with the message already typed). v1 is a pitch build shown to the owner; it must look finished and be easy to change (content lives in data files).

## Positioning

A neighborhood gym with the full spread under one roof: strength floor (20+ machine types) with personal training, intense group classes, and calm recovery (yoga, pilates, massage, solarium), plus kids programs and table tennis. Organized as three directions: **Mișcare / Движение** (strength & personal trainer), **Energie / Энергия** (intense group training), **Stare de bine / Гармония** (yoga, pilates & recovery). First session is free.

## Operating Context

- Current site lifefitness.md (WordPress/Elementor, Romanian only, slow): reuse content, not structure or design.
- Weekly schedule from the gym poster (two studios: Sala 1, Sala 3; no group classes on Sunday). Times in Europe/Chisinau.
- Booking happens in a Telegram chat with the gym's number; the message is prefilled and the visitor sends it. No bot. Phone is the fallback.
- Prices in MDL.

## Capabilities and Constraints

- Pages: home RO `/`, RU `/ru/`; one page per direction in both languages; Life Kids in both languages. Schedule, memberships, contact are home sections.
- All copy in typed data files; computed values (counts, next class, price per month, times per week) derived from data.
- Telegram link `https://t.me/{phone or username}?text={message}`; analytics param ≤64 chars `[A-Za-z0-9_-]`.
- Optional GA4 / Meta Pixel via env vars.
- Lighthouse mobile: Perf ≥95, A11y ≥95, LCP <2.0s, CLS <0.05.
- **Unknown, must stay visible placeholders:** opening hours, real photos.
- Removable "DEMO / v1 for review" ribbon via one config flag.

## Brand Commitments

- Logo: deep green and crimson red on white.
- Triad: **Mișcare. Energie. Stare de bine.** with icons dumbbell, heart with pulse line, meditating figure.
- Heartbeat / ECG line is a recurring brand motif.
- Copy: short, concrete, natural Romanian and natural Russian (not word-for-word translation), no marketing clichés, no em dashes.
- Russian class names per brief; other class names stay in Latin script.

## Evidence on Hand

- Real: schedule, trainer names and portraits (Denis, Inna, Irina, Maria, Sorina; roles and directions not yet confirmed, shown as "Antrenor"), prices from the official list of 30.08.2026, phone 060 044 448, address str. Albișoara 82/8, Instagram @lifefitness_md, email life.fitness.new@gmail.com, "20+ machine types".
- Absent, never fabricate: testimonials, Google reviews, opening hours, gym photos (stock in v1, swappable from one file).
- `reference/` holds the official price list and the winter promo poster. The schedule was taken from the brief text.

## Product Principles

1. One action: every section leads to a Telegram booking; the CTA is always reachable on mobile.
2. Concrete over brand words: every direction word carries a plain subtitle saying what you get.
3. Both languages are first-class; neither is a translation afterthought.
4. Truth only: unknown facts appear as labelled placeholders, numbers are computed from data.
5. The owner edits data, not markup.

## Accessibility & Inclusion

Semantic landmarks, keyboard-operable tabs/chips/sheet, visible focus, sufficient contrast in light and dark, 44px touch targets, respects `prefers-reduced-motion`. Fonts must cover Latin Extended (ș ț ă î â) and Cyrillic.
