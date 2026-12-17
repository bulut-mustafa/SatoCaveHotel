# 04 — Components and functions (Casa Tori) → mapping to Sato

Sources: the homepage HTML and scripts, live hover checks on 2026-12-17.

## Header
- Height 75px. Plugin "Sticky Header Effects": **transparent** on all devices, **shrinks to 50px**, **hides on scroll down** after **60px** and shows again on scroll up.
- Layout: 3 columns. Left: Accommodation + · Experiences · Amenities · Gallery · Food & Drink (Circular 300 14px). Center: the logo (about 125px wide). Right: CONTACT ↗ (11px uppercase, 1px underline), BOOK NOW (outline 11px, padding 10/30), and the language names as text (Español, Français, 日本語, 中文).
- Hover on links and buttons: rolling letters (02 §7). BOOK NOW hover fills with the ink color and the text turns cream.
- **Mega menu "Accommodation +"** (opens on hover, the "+" turns to "^"):
  - A full-width cream panel under the header.
  - Left half: a list of suite names in Forum about 40px, separated by 1px lines. The hovered item moves slightly to the left (about 6–8px).
  - Right half: a photo, about 16:9.
  - Shot: live check only (it was not saved).

## Sticky bottom bar (`.ct-fixed-footer`)
- Shows when `scrollY > 0.8·vh`. It hides again while the footer section (`.seccion3`) is in view. Class `is-visible` (opacity and translate transition).
- Left: "Casa Tori · Cali Colombia" (12px, ls 0.08em, ink at 45%). Hidden on mobile.
- Right: small outline **BOOK** button, language switch "ES | EN | FR | JA" (the current one is underlined), and the sound wave toggle.
- **Not shown** on booking or checkout pages.
- For Sato: keep the brand, BOOK, and the EN | TR switch. **No sound.** Do not show it on `/reserve`.

## Suites slider ("Suites at Casa Tori, Cali")
- Swiper (JetEngine listing). **2 per view** on desktop, **1** on tablet and mobile. Dot pagination below: a black active dot, grey dots, about 8px.
- Card parts, from top to bottom:
  - photo, about 3:2. The WebGL bend and ripple on hover (02 §8) is optional for us.
  - label (Circular 300 14px, e.g. "Terrace view")
  - name (Forum 28px)
  - a row of specs with thin icons (Area · Kitchen · Max guests · Bed)
  - 2 buttons: outline **CHECK AVAILABILITY**, and a text link **SEE MORE ↗**.
- CHECK AVAILABILITY only links to the accommodation page. There is no modal.

## "A new hotel concept" block
- A section inside a 1px-bordered frame that runs the full page height. Vertical lines at 3vw from each side, joined at the top.
- A centered Forum title and a short paragraph, then the reviews slider inside the frame.

## Reviews slider (custom "Reseñas Slider")
- **2.5 cards per view** on desktop, **1.6** on tablet, **1.12** on mobile, gap 24px. Optional autoplay and shuffle.
- Controls on the top right: counter "01 / 02" and 2 square arrow buttons (about 48px, 1px border; the disabled one is faded). Under the track: a thin progress line (ink 1px on a light track).
- Card parts:
  - 1px border, padding about 36px
  - a large grey quote mark
  - 5 small stars
  - text, cut at 120–260 characters
  - **READ MORE**: expands the card in place (no modal), and the label changes to "Read less"
  - a divider
  - NAME (uppercase 11px), then the place, then "Source · Year"
- The labels are translated for each language.

## CTA block "Explore Our Amenities"
- A full-width video or photo with an inset margin, dark grade. A centered Forum heading (about 50px) that reveals word by word. A small light outline button EXPLORE.
- The pool photo uses the water ripple effect with drops every 1.2s (02 §8).

## Footer
- Logo on the left (large, about 250px). Contact row with thin icons: email, 2 phones, location, WhatsApp. All 11px uppercase.
- A full-width 1px rule, the centered address in Forum about 26px, the tagline "Luxury Accommodation in Cali, Colombia", then another rule.
- 4 columns (Links · Experiences · Social · Legal). The heads are Forum 28px with the line reveal (02 §2). The links are Circular 300 14px. Google Reviews and TripAdvisor badges.
- A centered Japanese tagline with dots on both sides, and "Created by" with the agency logo.

## Custom cursor (desktop)
- A 124px ring that follows the cursor (lerp 0.16). It is visible on links and buttons, with rotating text "EXPLORE" (spin 16s) and a center dot or arrow. It is pulled toward targets (0.15). Off on forms.

## Page transitions
- **None.** Each link does a normal full page load. The loader does not repeat (only once per session). Each page has its own content reveal.
- Awwwards entry: nominee, Dec 7, 2026. Tags: Architecture, Hotel/Restaurant, Luxury, Fullscreen, Scrolling, Gallery, Sound-Audio, GSAP, React, Elementor. The jury gave 6.0–7.8 (overall about 6.9). Their summary: "a digital retreat inspired by Japanese minimalism … immersive storytelling … stillness".

## Mapping to Sato
| Casa Tori | Sato component | Notes |
|---|---|---|
| Loader | **new** `components/intro/intro-loader.tsx` | Mount once in `app/[lang]/layout.tsx`. |
| Header + mega menu | `components/header.tsx` (169 lines) | Rebuild: transparent, shrink and hide, a "Rooms +" mega menu with room names and a photo. Rooms come from `getRooms(lang)`, so the header needs `rooms` as a prop. |
| Hero (inset video + clocks) | `components/hero-section.tsx` (52 lines) | Replace the full-bleed photo and pill button. Use `public/videos/compressed/hot-air-balloon.mp4` (or Uchisar). Clocks: Göreme plus 2 cities, or remove them. |
| Intro text + side note | `components/about-section.tsx` | Word reveal title + line-reveal paragraph. A vertical side note (e.g. "Kapadokya" in small spaced letters). |
| Suites slider | `components/rooms-preview.tsx` | Now 3 hard-coded featured IDs. It becomes a 2-up slider of all rooms (embla is installed: `components/ui/carousel`). The specs row needs size, beds, max guests and bathtub from `RoomData`. |
| Sticky collage | **new** `components/home/stillness-collage.tsx` | Needs 6–7 detail photos (stone, niche, lamp, linen, breakfast, balloons). |
| Grow video + 4 word panels | **new** `components/home/vision-panels.tsx` | 4 words (e.g. "Carved Stillness", "Timeless Stone", "Intimate Caves", "Quiet Luxury") + 4 photos + 4 paragraphs. Text goes in the en/tr dictionaries. |
| Curved text | **new** `components/home/curved-line.tsx` | One sentence from the dictionary. |
| Activities | `components/activities-section.tsx` (215 lines) | Restyle into the "Explore" CTA style or a horizontal list. Data from `getActivities(lang)`. |
| Reviews slider | `components/reviews-section.tsx` | Rebuild with embla, 2.5/1.6/1.12 per view, expand in place. ⚠ See the risk below. |
| Bottom bar | **new** `components/sticky-book-bar.tsx` | BOOK → `/[lang]/reserve`. EN/TR switch. Hidden on `/reserve*` and on the footer. |
| Footer | `components/footer.tsx` | Same structure. Uses the `contact` prop from KV. |
| WhatsApp button | `components/whatsapp-button.tsx` | Keep it, restyled square and thin, or move it into the bottom bar so the corners stay calm. |
| Rolling-letter hover | **new** `components/ui/roll-text.tsx` | CSS only. |
| Grain layer | in `app/[lang]/layout.tsx` | Fixed noise PNG at about 5% opacity. |
| Cursor seal | optional, phase 2 | Desktop only. |

## ⚠ Risk found in our code
- `components/reviews-section.tsx:85-91`: when the Google API key or place ID is missing, the site shows **5 made-up reviews** with real-sounding names. They mention a spa, a kids' club, multiple pools and conference rooms, which Sato does not have. Visitors can read these as real guest reviews.
- Fix in the redesign: hide the section when there are no real reviews, or use real reviews the hotel collected (with permission).

## Unknowns
- The mega-menu image change on hover was not clear in the test (it may stay one image). For Sato we change the photo per room.
- The mobile burger menu is covered in 05.
