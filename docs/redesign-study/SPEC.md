# Sato Cave Hotel — Public-site redesign spec (v1, for approval)

Based on the study notes 01–05 in this folder. Reference: casa-tori.com (Awwwards nominee, Dec 2026).
Rule: we copy **techniques and mood**. We do not copy their logo, text, photos or exact layouts.
Status: **DRAFT — no code until you approve.**

## 0. Decisions (defaults chosen; change any before approval)
| # | Decision | Default | Other option |
|---|---|---|---|
| D1 | Color direction | **Cappadocia stone**: cream tuff bg, volcanic-brown ink | Keep their green-grey ink `#303C39` |
| D2 | Room details | **Own page per room** `/[lang]/rooms/[id]` (SEO, shareable). Delete the modal. | Keep the restyled modal |
| D3 | Reviews with no Google data | **Hide the section.** Delete the 5 made-up reviews. | Show real reviews the hotel collected |
| D4 | Intro motif | Same as theirs: water ripples on paper, ink clouds, a dissolve exit. Sato logo. Greetings: Merhaba · Hello · Bonjour · Hola · Hallo · こんにちは | Later: a cave-light motif |
| D5 | Sound | None | — |
| D6 | Dark mode on public pages | **Off** (light only, same as theirs). Admin keeps its theme. | — |
| D7 | Extras: liquid hero video, WebGL image bend, cursor stamp | **Later phase**, not in v1 | — |

## 1. Scope
- All public pages: home, rooms list, room detail (new), activities, reserve, reserve/[roomId].
- Shared parts: layout, header, mega menu, bottom bar, footer, intro loader.
- **Out of scope**: admin UI (it only takes the new tokens where shadcn variables reach it), booking logic, APIs, KV and DB.

## 2. Design tokens
- **Colors (D1):**
  - bg `#F6F1EA`, bg-alt `#F2EBE1`
  - ink `#3A322B` (11.2:1), ink-soft `#6E6258` (5.3:1), muted `#8A7F75` (large text only)
  - accent sand `#C9B8A3`, rose `#9C6B5E` (rare: stars, small marks)
  - on-photo `#F3E8DA`, photo overlay `rgba(30,22,16,.55)` multiply
  - lines: ink at 10–40%
- **Fonts:**
  - display **Forum** 400. Check Turkish glyphs first. Backup: Cormorant Garamond.
  - body **Figtree** 300/400 (replaces DM Sans and Playfair)
  - 2 families only, both through `next/font/google`
- **Type scale (desktop → mobile):**
  - display `clamp(3rem,10vw,11rem)`
  - h1 80 → 10vw
  - h2 45 → 6.5vw
  - card title 28 → 25
  - body-lg 17
  - body 14 (minimum 14 on mobile, not their 12–13)
  - button 11 uppercase
  - label 12 uppercase, ls .15em
- **Spacing:** side gutter 3vw (min 20px), section padding 10vw (min 64px), widget gap 20px.
- **Shape:** radius 0 everywhere, 1px borders, **no shadows**, no gradients, no rounded pills.
- **Texture:** one fixed grain PNG over the page, about 5% opacity, `pointer-events:none`.
- **Motion tokens:**
  - expo.out `cubic-bezier(.16,1,.3,1)`
  - power3.out `(.215,.61,.355,1)`
  - power3.inOut `(.645,.045,.355,1)`
  - durations: 0.55 (hover), 0.9 (reveal), 1.1 (big titles), 1.6 (line reveal)
- **shadcn mapping:** `--background`, `--foreground`, `--primary`, `--border`, `--radius:0` point to the tokens above in `app/globals.css`. The admin and booking forms pick them up automatically.

## 3. Motion system (shared building blocks)
| Block | Does | Tech |
|---|---|---|
| `RevealText` | Word mask: yPercent 100→0 + fade, 0.9s, stagger 0.06, once at 85% in view. Line mode: 1.6s, stagger 0.08. | framer-motion `whileInView`. Words split in render (SSR-safe). `aria-label` holds the full text. |
| `RollText` | Hover: the letters roll up, 0.55s, 25ms per letter | CSS only |
| `Parallax` / `useScrub` | Scroll-linked transforms with a soft lag (like scrub 0.4) | `useScroll` + `useTransform` + `useSpring` |
| `SmoothScroll` | Soft wheel scroll on desktop only | Lenis (about 3 KB). Off on touch and with reduced motion. |
| Reduced motion | Every reveal shows at once. No scrub, no pin, no WebGL. The loader becomes a 0.6s fade. | `useReducedMotion` + CSS media query |

## 4. Shared components
- **Intro loader** (`components/intro/intro-loader.tsx`, D4)
  - Timeline per 01:
    - logo: blur 8→0 over 1.8s
    - drops at 0.35s and 1.25s
    - ink clouds fade in
    - greeting words loop
    - bar to 88%, then 100%
    - exit: water dissolve, 1.6s
  - The exit starts after `load` + `fonts.ready` + at least 3.4s (failsafe 9s).
  - Our own WebGL1 shader, DPR max 1.5. The context is released on exit.
  - Once per session. An inline head script prevents a flash on repeat visits.
  - When it ends, the hero content enters (0.9s, stagger 0.07).
  - Logo: CSS mask in ink color. **Asset needed: an SVG logo** (the PNG works, but is less sharp).
- **Header**
  - Transparent, 75px. It shrinks to 50px and hides on scroll down after 60px, and shows again on scroll up.
  - Left: Rooms +, Activities, Gallery*, Contact.
  - Center: logo.
  - Right: BOOK NOW (outline), EN / TR.
  - Rolling-letter hover.
  - **Mega menu "Rooms +"**: room names in Forum (about 40px) with 1px dividers. The room photo on the right changes on hover. The header receives `rooms`.
  - **Mobile**: burger → full-screen cream menu with big Forum links (10vw), staggered in.
- **Bottom bar**
  - Fixed. It appears after 0.8·vh of scroll and hides over the footer.
  - Content: "Sato Cave Hotel · Göreme" (hidden on mobile), a small BOOK button, EN | TR.
  - Not on `/reserve*`.
  - The **WhatsApp button moves into this bar** as a thin icon, so the corners stay calm.
- **Footer**
  - Logo + contact row with thin icons (from KV `contact`).
  - A rule, the centered address in Forum, a tagline, a rule.
  - 4 columns: Links · Rooms · Activities · Legal/Social. The column heads use the line reveal.
  - A closing line: a Turkish tagline in Forum (in place of their Japanese tagline).
- **Grain layer** and **SmoothScroll** go in `app/[lang]/layout.tsx`.

## 5. Pages
### Home `/[lang]`
1. **Hero**
   - An inset video (3vw margin) using `hot-air-balloon.mp4`, with a poster image.
   - Bottom left: local clocks (Göreme + 2 guest cities, or Göreme only).
   - min-height 100vh (77vh on mobile).
2. **Intro block**
   - Left: h1 "Sato Cave Hotel" + a one-line subtitle.
   - Right: a paragraph with the word reveal, and a vertical side note ("KAPADOKYA", spaced letters).
   - OUR ROOMS button.
3. **Rooms slider**
   - "Rooms at Sato, Göreme". 2 per view (1 on mobile), embla, dot pagination.
   - Card: photo 3:2, type label, name, specs row (size · bed · guests), CHECK AVAILABILITY (→ reserve with the room) + SEE MORE ↗ (→ room page).
4. **Pinned collage**
   - The title "A home carved by stillness." (wording to be decided) stays pinned in the center.
   - 7 detail photos float past it: 240vh, random fade, size-based parallax, mouse parallax on desktop.
   - The title scales to 0.6 and fades out.
5. **Grow video → 4 word panels**
   - A 16:9 frame (32vw) grows to full screen. Then 4 big words slide sideways, each with its own photo and paragraph.
   - Proposed words: *Carved Stillness · Timeless Stone · Intimate Caves · Quiet Luxury*.
   - A floating EXPLORE ROOMS button.
6. **Curved line**: one sentence on an SVG wave that moves with the scroll.
7. **Activities CTA**: an inset video ("Explore Cappadocia"), a word-reveal title, an EXPLORE button → activities.
8. **Reviews** (D3): only real reviews. 2.5 / 1.6 / 1.12 per view. Expands in place. Counter + square arrows + progress line.
9. Footer.

### Rooms `/[lang]/rooms`
- Intro block ("Our Cave Rooms" + paragraph).
- A 2-column grid of the same room cards (1 column on mobile).

### Room detail `/[lang]/rooms/[id]` (new, D2)
- Eyebrow + Forum h1 + a large photo.
- Description + BOOK (→ `/[lang]/reserve/[id]`).
- Photo gallery slider (about 2.1 per view, thin square arrows).
- Amenity rows: a small photo + 3 columns of lists from `RoomContent.amenities` and `highlights`, with 1px rules.
- "Other rooms" slider.
- `generateMetadata` with the room name and photo (SEO).
- Then delete `room-modal.tsx` and `gallery-modal.tsx` if nothing else uses them.

### Activities `/[lang]/activities`
- Intro block.
- Zig-zag blocks, one per activity: video if it has one (balloon, horse, Uchisar), else a photo. Forum title, text, then a "Book with us / Ask on WhatsApp" link.
- Later (optional): guide-style place cards for nearby sights (reuse `sights-section.tsx` data).

### Reserve `/[lang]/reserve`, `/reserve/[roomId]`
- **Restyle only**: intro block + tokens. Forms use the square 1px inputs.
- No pins, no parallax, no bottom bar.
- The booking logic stays as it is.

## 6. Content and assets we need (from you)
| Item | For | Have? |
|---|---|---|
| SVG logo | loader, header, footer | PNG only |
| 7 detail photos (stone, niche, lamp, linen, breakfast, rug, window light) | home collage | partly (`public/images`) |
| 4 wide photos + 4 short texts (en + tr) | word panels | no |
| Photos per room (3–8 each) | room pages, mega menu | in KV/Blob for some. The local folders are mostly empty. |
| Copy (en + tr): intro paragraph, collage title, curved sentence, Turkish closing line | home | no. I can draft them for you to edit. |
| Real reviews or a working Google API key | reviews | unknown |

## 7. Performance and accessibility rules
- LCP target < 2.5s on 4G. The hero video uses `preload="metadata"` + a poster. The loader never blocks the HTML.
- WebGL: only in the loader (v1). One canvas, released after use.
- All motion follows `prefers-reduced-motion`. All text stays readable without JS (SSR).
- Keyboard: the mega menu and mobile menu can be opened with Enter/Escape, with visible focus and a focus trap in the mobile menu.
- Contrast: body text ≥ 4.5:1 (ink-soft and darker). Muted only for text ≥ 18px.
- Images: `next/image`, the existing Blob/Unsplash remotePatterns.

## 8. Build order (after approval; one commit per step, each checked in the browser on desktop and phone)
1. Tokens, fonts, grain, shadcn mapping, light-only public pages.
2. Motion blocks (`RevealText`, `RollText`, scrub hooks, Lenis, reduced motion).
3. Header + mega menu + mobile menu, bottom bar, footer.
4. Intro loader.
5. Home sections 1–3, then 4–5 (collage, panels), then 6–8.
6. Rooms list + room detail page (+ remove the modal).
7. Activities page.
8. Reserve restyle.
9. Fixes from the review pass: mobile, reduced motion, Lighthouse.

## 9. Risks
- **Fake reviews** are live now (`components/reviews-section.tsx:85`). Fix in step 5 (D3), or earlier as a hotfix.
- Forum may not have all Turkish glyphs. Check in step 1, and use the backup font if needed.
- The pinned and sideways sections are the hardest on iOS Safari (address-bar resize). Use `svh` units and test on a real iPhone.
- The room pages need good photos. Without them the new layout looks empty.
