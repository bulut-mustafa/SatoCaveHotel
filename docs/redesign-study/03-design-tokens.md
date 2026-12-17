# 03 — Design tokens (Casa Tori) and the Sato adaptation

Sources: the Elementor kit `post-6.css`, page CSS `post-3028/3322/3323/3324/3335.css`, inline CSS, and computed styles on the live page at 1470px wide. Read 2026-12-17.

## Colors (Casa Tori), by how often they are used
| Token | Value | Use |
|---|---|---|
| primary / ink | `#303C39` (dark green-grey) | All text, 1px borders, outline buttons, the logo color. Used 46×. |
| bg | `#F8F4EF` (warm cream) | Page background, sticky bottom bar. |
| bg-alt | `#F4F1EA` | Loader paper. |
| bg-sand | `#F3E8DA` / `rgb(244,235,218)` | Bottom bar on some pages. Text on dark photos. |
| text (deep) | `#121212` | Body paragraphs, suite titles. |
| accent | `#BDC8C4` (pale sage) | Cursor seal, small accents. |
| deep green | `#2C3B2D` | The sticky collage title, button hover fill on dark. |
| gold | `#C9A961` | Review stars and a few small details. Used rarely. |
| on-photo | `rgba(243,232,218,1)` active / `0.32` inactive | The big words on the panels. |
| photo overlay | `rgba(20,18,14,.55)` with multiply blend | Dark sections with a photo background. |
| hairlines | `rgba(48,60,57,.1)` / `.12` / `.4` | Dividers, bar track, the small BOOK button border. |

Contrast: `#303C39` on `#F8F4EF` = **10.5:1** (AAA).

## Typography
- **Forum** (Google Fonts, weight 400 only). Used for all headings and display text. They use weight "300", but the browser renders 400 because only 400 exists.
- **Circular STD** (a paid font). Used for body text, buttons, nav and labels. Weights 300/400/500/bold.
- **BeausiteG** 300/500 (paid). Used only for the small uppercase tracked line labels ("HOTEL —— CASA TORI · CALI").
- Kit scale (desktop → ≤1024px → ≤767px):

| Role | Font | Size | lh | Notes |
|---|---|---|---|---|
| display (sticky / panel words) | Forum | 110px / `clamp(3rem,10vw,11rem)` | 1.05–1.08 | ls −0.02em |
| h1 (primary) | Forum | 80 → 50 → 10vw | 1.1 (1.2 mobile) | |
| h2 section (secondary) | Forum | 45 → 40 → 6.5vw | 1.1 (1.2 mobile) | |
| large title (274a313) | Forum | 50 → 40 | 1.3 | |
| h2/h3 card title (7d27aa0) | Forum | 28 → 25 | 1.2 | suite names |
| small title (7afe6d4) | Forum | 20 | 1.2 | footer column heads |
| body large (text) | Circular 300 | 17 → 14 → 13 | 1.3 | intro lines |
| body (299b13c, the default body) | Circular 300 | 14 → 12 | 1.3 (1.55 in panels) | |
| accent / button | Circular 400 | 11px, uppercase | 1 | buttons |
| label | BeausiteG 300 | 0.875rem → 0.75rem, uppercase, ls 0.15em | | line rows |
| small BOOK (bottom bar) | Circular 300 | 14px, ls 2.1px (0.15em), uppercase | | |

- Japanese text appears as a vertical side note (私たちの想い) and in the footer tagline (Noto Sans JP bold). For Sato the matching idea is a Turkish or Ottoman-calligraphy accent. Optional.

## Spacing and layout
- Page side padding = **3vw** (44px at 1470px). Some sections have right padding **6vw** (88px).
- Section top/bottom padding = **10vw** (147px at 1470px). The spacing is fluid, in vw.
- The Elementor container max is 1140px, but the main sections are full-bleed with vw padding. The panel inner max-width is 1600px.
- Widget gap: 20px.
- Breakpoints: **1024px** and **767px** (the custom CSS also uses 1023/768).
- Header height 75px, not fixed (static), transparent background.
- Fixed bottom bar: padding 0.55rem 2.5rem (mobile 0.55rem 1.25rem), bg `#F8F4EF`, top border 1px `rgba(48,60,57,.1)`, z 99999.

## Lines, borders, radius
- Radius **0** everywhere (square).
- All borders and dividers are 1px. Dividers use the ink color at 10–40% opacity, or full ink for the long section rules.
- Cards (reviews): 1px border at about 20% ink, no shadow. **No shadows anywhere.**

## Buttons and links
- **Outline primary** ("OUR SUITES", "CHECK AVAILABILITY", "BOOK NOW"): Circular 400 11px uppercase, padding **10px 30px**, border 1px `#303C39`, transparent bg, radius 0, transition 0.3s. Hover: rolling letters (see 02 §7). On dark backgrounds: border and text `#F3E8DA`, hover fill `#2C3B2D`.
- **Small outline** (bottom bar BOOK): Circular 300 14px, ls 0.15em, padding 4.8px 14.4px, border `rgba(48,60,57,.4)`. Transitions: background, color, border 0.3s.
- **Text link with arrow** ("SEE MORE ↗", "CONTACT ↗"): 11px uppercase, a 1px underline below, a thin ↗ arrow icon about 16px.
- Nav links: Circular 300 14px, rolling letters on hover.

## Texture and imagery
- **Film grain**: a canvas noise layer over the whole page, **6% opacity**, 20fps, light vignette (5). This is the "paper" feel you see everywhere. A static noise PNG at 5–6% opacity, `pointer-events:none`, fixed, gives about 90% of the look for almost no cost.
- Photos: warm and muted, natural light, close-up material details (wood, linen, stone, paper lamps). No saturated colors. Video sections are dark and graded warm.
- Image ratios: suite cards about 3:2. Collage photos portrait (about 3:4) and landscape. Panel frame 16:9.
- Icons: thin line icons, about 1px stroke, 14–16px, ink color (area, kitchen, guests, bed).

## Free font choices for Sato
- Headings: **Forum** (free on Google Fonts, Latin + Cyrillic). ⚠ Check Turkish glyphs (ş ğ ı İ ç ö ü) before we use it. Backup: **Cormorant Garamond** 300/400 (full Turkish support, similar calm, high-contrast serif).
- Body (Circular STD look-alikes, all free, all with Turkish):
  1. **Figtree** 300/400. The closest to Circular's geometric-friendly shapes. Recommended.
  2. **DM Sans** 300/400. We already load it. Slightly narrower.
  3. **Albert Sans** 300/400. Clean, slightly more neutral.
- Labels (BeausiteG look-alike): **Jost** 300 uppercase with ls 0.15em, or just the body font at 300 with tracking. Recommended: body font, to keep only 2 families.

## Cappadocia adaptation (proposal)
The mood and contrast stay the same. The hue moves from "Japanese green-grey" to "tuff stone and volcanic earth".

| Token | Casa Tori | Sato proposal | Contrast on bg |
|---|---|---|---|
| bg | `#F8F4EF` | `#F6F1EA` tuff cream | — |
| ink | `#303C39` | `#3A322B` volcanic brown-black | **11.2:1** |
| ink-soft (secondary text) | — | `#6E6258` | **5.3:1** (AA body) |
| muted (captions, large text only) | — | `#8A7F75` | 3.5:1 (large text only) |
| accent | `#BDC8C4` sage | `#C9B8A3` sand / pale tuff | decoration only |
| rose (Rose Valley, rare highlights) | `#C9A961` gold | `#9C6B5E` | 4.0:1 (large text, icons) |
| on-photo | `#F3E8DA` | `#F3E8DA` (keep) | 12.8:1 on `#2A231D` |
| overlay | `rgba(20,18,14,.55)` | `rgba(30,22,16,.55)` multiply | — |
| loader paper | `#F4F1EA` | `#F2EBE1` | — |

Option B: keep Casa Tori's green-grey ink `#303C39` (10.2:1 on our bg). Cave stone with sage looks calm too. Decide in the spec.

## Proposed Tailwind 4 `@theme` block (draft)
```css
@theme {
  --color-bg: #F6F1EA;
  --color-bg-alt: #F2EBE1;
  --color-ink: #3A322B;
  --color-ink-soft: #6E6258;
  --color-muted: #8A7F75;
  --color-accent: #C9B8A3;
  --color-rose: #9C6B5E;
  --color-on-photo: #F3E8DA;
  --color-line: rgb(58 50 43 / 0.12);

  --font-display: "Forum", "Cormorant Garamond", serif;
  --font-sans: "Figtree", system-ui, sans-serif;

  --text-display: clamp(3rem, 10vw, 11rem);
  --text-h1: clamp(2.5rem, 5.4vw, 5rem);      /* 80px at 1470 */
  --text-h2: clamp(2rem, 3.1vw, 2.8125rem);   /* 45px */
  --text-h3: clamp(1.5625rem, 1.9vw, 1.75rem);/* 28px */
  --text-body-lg: clamp(0.8125rem, 1.16vw, 1.0625rem); /* 17px */
  --text-body: clamp(0.75rem, 0.95vw, 0.875rem);       /* 14px */
  --text-label: 0.6875rem;                    /* 11px buttons */

  --spacing-gutter: 3vw;
  --spacing-section: 10vw;
  --radius-none: 0;

  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-out-power3: cubic-bezier(0.215, 0.61, 0.355, 1);
  --ease-inout-power3: cubic-bezier(0.645, 0.045, 0.355, 1);
}
```
Plus: map the shadcn tokens (`--background`, `--foreground`, `--primary`, `--border`, `--radius: 0`) to these, so the admin and booking UI pick them up without per-component edits.

## Unknowns
- Body text at exactly 12px on mobile is small. For our audience I suggest 14px as the minimum.
- Font checks for Turkish glyphs must be done in the browser during the build.
