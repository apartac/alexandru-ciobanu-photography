---
name: site-design-system
description: Design tokens, layout, components, content models, and copy/voice rules for the Alexandru Ciobanu photography public site, extracted from the approved "Alexandru Ciobanu.dc.html" mockup. Load before implementing, reviewing, or changing any public-site page, component, or copy (home, about/despre, portfolio, pricing foto/foto-video, journal/jurnal, article, contact) so the real Next.js build stays consistent with the approved design. Does not cover the admin panel.
---

# Site design system rules

Source of truth: `Alexandru Ciobanu.dc.html` at the project root. When a rule here and the mockup disagree, re-check the mockup — it wins.

## 1. Color tokens

Dark is the default theme; light is an override. Reproduce these exactly as CSS custom properties (e.g. in `globals.css` under `:root` and a `[data-theme="light"]` block), not as one-off hex/oklch literals in components.

```css
:root {
  --bg: oklch(0.145 0 0);      --bg2: oklch(0.205 0 0);     --fg: oklch(0.985 0 0);
  --muted: oklch(0.708 0 0);   --muted2: oklch(0.85 0 0);
  --border: oklch(1 0 0 / 0.12); --border2: oklch(1 0 0 / 0.14);
  --border3: oklch(1 0 0 / 0.18); --border4: oklch(1 0 0 / 0.2);
  --accent: oklch(0.75 0.02 75);
}
[data-theme="light"] {
  --bg: oklch(0.985 0 0);      --bg2: oklch(0.94 0 0);      --fg: oklch(0.145 0 0);
  --muted: oklch(0.45 0 0);    --muted2: oklch(0.32 0 0);
  --border: oklch(0 0 0 / 0.10); --border2: oklch(0 0 0 / 0.13);
  --border3: oklch(0 0 0 / 0.16); --border4: oklch(0 0 0 / 0.22);
  --accent: oklch(0.4 0.02 75);
}
```

- `--accent` is a muted warm gold/olive, never a saturated brand color — used sparingly (CTA underline, primary button, active states).
- `border`/`border2`/`border3`/`border4` are the same hairline in increasing opacity (12% → 20%); pick by how much emphasis a divider needs, don't invent new border colors.
- Full-bleed hero images always sit under a dark gradient scrim (`linear-gradient(oklch(0.145 0 0 / 0.5), oklch(0.145 0 0 / 0.15) 45%, oklch(0.145 0 0 / 0.8))` or a simpler two-stop version) so white hero text stays legible in both themes — the scrim uses the literal dark color, not `--fg`/`--bg`.

## 2. Typography

- Fonts: **Roboto** (weights 200, 300, 400, 500, `font-sans`) for all UI chrome — nav, buttons, eyebrows/labels, headings, short copy. **Imperial Script** (single weight 400 only — no bold/black cut exists, `font-script`) is the site's one calligraphic accent, used sparingly like a signature: the page-title flourish on non-home hero sections via `AtmosphereHero` (e.g. "Despre", "Portofoliu", "Jurnal", "Foto" — centred, with a short one-line subtitle beneath it), the home hero title (`HomeHero`), the gallery-detail page's own title (`/portofoliu/[slug]`, showing a couple's name), and the admin logo mark. This is a formal, ornate calligraphy script (explicit user choice) — note this is a reversal of an earlier direction that had deliberately avoided decorative wedding-invite-style scripts (Dancing Script, then a brief stint on Caveat's plainer handwriting) in favor of the site's documentary/honest tone; if that tension matters for a future change, flag it rather than assuming either direction. **Newsreader** (weights 300-500, italic, `font-serif`) is for long-form reading copy only — about-page body paragraphs, journal article body/excerpt, pull-quote testimonials, the home intro statement — never for UI chrome. Load fonts via `next/font/google`, not a `<link>` tag.
- Headings (`h1`/`h2`) are almost always **font-weight 200**, tight letter-spacing (`-0.01em` to `-0.02em`), fluid size via `clamp()` (e.g. `clamp(28px,3.2vw,44px)`) — never a bold heading.
- Eyebrows/labels/nav (small caps-style tags, nav links, button labels, form field labels): **uppercase**, letter-spacing `0.2em`–`0.36em`, font-size 9.5–11px, font-weight 500. This is the site's one recurring "loud" text style — use it for anything label-like, nowhere else.
- Body copy: font-weight 300, line-height 1.6-1.85, often with a `color: var(--muted)` or `var(--muted2)` secondary tier for less-important paragraphs. Long-form paragraphs (see Fonts above) additionally get `font-serif`; short/list/card copy stays `font-sans` (the default).
- All copy is bilingual RO (default, literal text) / EN (translation). The mockup carries English in a `data-en` attribute swapped at runtime by a small script — that swap mechanism is a prototype hack, not something to port literally. The **rule to keep** is the content contract: every user-facing string needs a Romanian and an English version tracked together (e.g. as sibling keys in an i18n message file), Romanian diacritics preserved exactly.

## 3. Layout & breakpoints

- Breakpoints: mobile `max-width: 999px`, tablet `min-width: 640px`, desktop `min-width: 1024px`. Nav collapses to a hamburger + full-screen overlay menu below 1024px (not 999px — check the mockup's own mixed usage before assuming one cutoff).
- Content max-widths by context: `760px` (quotes, contact form column, article intro), `900px` (about body copy, article container context), `980px` (home intro statement), `1100–1200px` (journal list, pricing, contact grid), `1400px` (about hero stat/portrait grid).
- Portfolio/work grid: masonry-style columns (4 on desktop, fewer on mobile) with staggered item heights on alternating columns — not a uniform grid.
- Pricing/process tiles use the "1px gap filled with `var(--border)`" trick: a grid with `gap:1px; background:var(--border)` and opaque-background cards, which renders as hairline dividers between tiles. Reuse this instead of individual `border` declarations when building tile grids.

## 4. Components

- **Buttons**: pill-shaped (`border-radius:999px`), uppercase label, letter-spacing ~0.24–0.26em, font-size 10.5px, font-weight 500. Two variants only: solid (`background: var(--accent)`, text in `var(--bg)`) for the primary action per page (e.g. contact submit), outline (`background:none`, `border:1px solid var(--border3)`) for secondary actions (e.g. "load more").
- **Text CTAs/links**: no button chrome — `border-bottom:1px solid var(--accent)` (or `var(--border3)`/`var(--border4)` for de-emphasized links), `padding-bottom:5px`, same uppercase/letter-spaced label style as buttons.
- **Nav links**: uppercase, 10.5px, letter-spacing 0.24em, weight 500, `white-space:nowrap`.
- **Form fields**: no boxed inputs — transparent background, `border:0`, a single `border-bottom:1px solid var(--border4)`, `padding:10px 0`, `outline:none`. Label sits above as an eyebrow-style tag.
- **Section eyebrows**: small uppercase tag above a heading, sometimes numbered (`"01 — Lucrări alese"`, `"01"`/`"02"` step counters in the process grid).
- Section rhythm on inner pages follows: full-viewport image hero with the page title centred on it → intro/lede paragraph → content grid/list → closing CTA band. Don't invent a different top-level rhythm without checking the mockup's page for that route.
- **Hero titles are centred** on both axes on desktop (`lg+`), in `font-script`, on `HomeHero` and `AtmosphereHero` alike, sized `clamp(56px,8.6vw,140px)` (home) and `clamp(64px,10vw,165px)` (inner pages) — deliberately large, because Imperial Script's thin strokes need size to read. On mobile (below `lg`) they are small (30px home / 34px inner) and sit in the photo's bottom-right corner, overlaid on the image, with the subtitle right-aligned underneath (explicit user choice). The gallery and article covers are the exception: they carry metadata (eyebrow, date) alongside the title and stay bottom-left.

## 5. Content models (align MongoDB schemas to these shapes)

- **Article / journal post**: `{ date, category, title, excerpt, body: string[] }` — `body` is an ordered array of paragraph strings, not a single blob or markdown/HTML.
- **Gallery**: `{ slug, title, meta, images[] }` where `meta` is formatted as `"<Category> · <Location>"` (e.g. `"Nuntă · Tămășeni"`). `slug` is generated from `title.ro` and powers `/portofoliu/[slug]` — regenerate it whenever the title changes (same pattern as articles).
- **Testimonial**: `{ text, author }`.
- **Pricing package** (used identically on `/foto` and `/foto-video`, 3 tiers each): `{ name, description, features: string[], featured?: boolean, price: string, showPrice: boolean }`. The middle tier is `featured` (highlighted background `--bg2`, accent-colored name, `outline:1px solid var(--accent)`). `price` is free-text (e.g. `"1.500 €"`) and only rendered when `showPrice` is true — the mockup never displayed a price at all, so this stays hidden by default; the admin panel toggles it per package.
- **Process step** ("Cum lucrăm", 4 steps, identical content reused on both pricing pages): `{ step: "01".."04", title, description }` — steps are: Contact → Pachetul potrivit → Ziua evenimentului → Livrare.

## 6. Pages / routes implied by the mockup

`/` (home), `/despre` (about), `/portofoliu` (work/galleries grid), `/portofoliu/[slug]` (single gallery — full-bleed cover hero with the gallery's own title in the Dancing Script accent font, then its full photo grid), `/foto` (photo-only pricing), `/foto-video` (photo+video pricing), `/jurnal` (journal list), `/jurnal/[slug]` (article), `/contact`. The footer also links to `/admin`, which is now a real working admin panel (see the separate `Admin Panel.dc.html` mockup for its own rules).

## 7. Voice & tone

First person from Alexandru, documentary/understated, never salesy. Recurring vocabulary: "momente reale" (real moments), "fotografii oneste" (honest photographs), "fără poze regizate" (unposed) — lean on authenticity/honesty language over superlatives. Keep sentences short and concrete; avoid marketing-speak adjectives not already present in the mockup's copy.
