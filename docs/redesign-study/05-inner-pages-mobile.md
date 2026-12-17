# 05 — Inner pages, mobile, and the Sato page plan

Checked live at 1470px on 2026-12-17: accommodation, a suite (Nagi Loft), gallery, amenities, experiences. Mobile comes from their media-query CSS. The live resize to 390px failed because the Chrome window would not shrink. ⚠ Test our build on a real phone or with devtools.

## Shared page pattern (all inner pages)
- Same header, the bottom bar from 0.8·vh, and the same footer. **No page transition.** The loader runs once per session, so inner pages only run the content reveal.
- Every page opens with an **intro block**, not a big photo hero (except Amenities):
  - left: a Forum h1 (80px) with the word-mask reveal, and a one-line subtitle under it (Circular 300 17px)
  - right (from 50%): a longer paragraph in Circular 300 about 20px, revealed word by word
  - padding-top about 10vw
- Then the content, then the footer. Lots of empty cream space between blocks (10vw).

## Accommodation (all suites)
- Intro block ("Casa Tori Suites" + paragraph).
- A **2-column grid** of the same suite cards as the homepage slider (photo 3:2, label, Forum 28px name, icon specs, CHECK AVAILABILITY + SEE MORE ↗). Gap about 36px. A coming-soon suite is marked in its name.
- Then the footer.

## Single suite (e.g. Nagi Loft)
1. Eyebrow "SUITES & ACCOMMODATION IN CALI" (11px uppercase), Forum h1, then one large photo (full content width).
2. Description + a BOOK outline button.
3. **"Photo gallery"**: a slider, about 2.1 per view, with round grey arrow buttons on the image edges.
4. **Floor-plan sheet**: a left panel with the logo, the suite name in spaced Forum, a spec table (LEVEL / VIEW / AREA in spaced caps vs value) and a small location map. The right side is a large architectural line drawing of the room. (An "architect's sheet" look.)
5. **Amenity rows**: each row has a small photo on the left (about 280px square), then 3 columns, each with a Forum title ("Details", "Bed & Rest", "Bathroom", "Kitchen", "Technology & Connectivity") and a list of 14px items. 1px vertical rules between columns and a 1px rule between rows.

## Gallery
- A centered Forum title "Gallery". Then a free-scroll collage: photos at different sizes and offsets, with small uppercase captions ("WOOD AND STONE") between groups.
- A fixed **"VIEW AS GRID"** toggle button at the bottom center (grid icon + spaced caps). It switches to a regular grid.

## Amenities
- A hero: an inset video ("Explore Our Amenities"), dark, centered Forum title.
- Zig-zag blocks: photo on one side, Forum title + paragraph on the other, with a 1px rule between blocks ("Welcome amenities", …).

## Experiences
- Intro (the title is split into 2 lines and revealed), with a small vertical Japanese side note.
- Staggered photos (left high, right low).
- **Place cards** in a 4-column grid: 1px border, category in the top right (14px grey), Forum name about 28px, address in small uppercase. They read like a guidebook.

## Mobile (from their CSS)
- Type: h1 **10vw**, h2 **6.5vw**, body 13px, small 12px. (We use 14px as our minimum.)
- Side padding about 3–5%. Sections still use vw spacing.
- Header: burger icon (mega-menu burger). The nav becomes a dropdown. Nav item font = h1 size (10vw), so it is a big type menu.
- Bottom bar: the brand text hides. The language list becomes a compact "EN ▾" toggle that opens upward.
- Collage: kept, but in 2 loose columns (widths 26–42vw), grid 200vh, **no mouse parallax and no vertical parallax** (touch). Fade only.
- Grow video + panels: kept. The frame is 86vw wide, the titles are `clamp(2.8rem,10vw,6rem)`, the paragraphs are full width, the floating button moves to the bottom left.
- Hero: min-height 77vh, content aligned to the bottom.
- Reviews: 1.12 cards per view, card padding 30/24, arrows 42px.
- WebGL image bend: off on mobile. The pool water ripples: on.

## Sato page plan
| Sato page | Casa Tori pattern | Sections | Content we lack |
|---|---|---|---|
| `/[lang]` home | home | loader → inset hero video + clocks → intro block → rooms slider → sticky collage → grow video + 4 word panels → curved line → activities CTA → reviews (only if real) → footer | 6–7 detail photos for the collage. 4 panel photos and texts. Room "view" labels. |
| `/[lang]/rooms` | accommodation | intro block → 2-col room cards (from `getRooms`) → footer | Each room needs: view or label, size m², bed type, max guests. Check `RoomData`. |
| room detail | single suite | Now a **modal** (`room-modal.tsx`). Option A: keep the modal, restyled. Option B: a new page `/[lang]/rooms/[id]` with gallery slider + amenity rows (better for SEO and sharing). | Per-room photo sets (some exist in `public/images/rooms`). Floor plans: none, so skip that block. |
| `/[lang]/activities` | experiences + amenities | intro block → zig-zag blocks per activity (photo/video + Forum title + text + button) → footer | We have videos for balloon, horse and Uchisar. Photos for the tours. |
| `/[lang]/reserve`, `/reserve/[roomId]` | (booking pages) | Restyle only: intro block + the same tokens. **No heavy motion**, no bottom bar (same as their booking pages). | — |
| (optional) gallery | gallery | collage + "view as grid" | Needs many good photos. Phase 2. |

## Unknowns
- The live mobile check was not done (the window would not resize). Do it during the build.
- The suite page's booking widget was not opened, on purpose.
