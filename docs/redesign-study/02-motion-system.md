# 02 — Motion system (Casa Tori homepage)

Source: inline scripts and CSS in the homepage HTML. Read 2026-12-17.
Stack: GSAP 3.12.5 + ScrollTrigger + SplitType. Swiper for the sliders.
**No smooth-scroll library**: native scroll, no Lenis or ScrollSmoother. Scrubs use `scrub: true` or `scrub: 0.4` for the soft feel.
**No `prefers-reduced-motion` handling** anywhere. We must add it.
Touch check used everywhere: `isTouch = !matchMedia('(hover: hover) and (pointer: fine)').matches`. Mouse-only effects are off on touch.

## Easing vocabulary (GSAP → cubic-bezier for framer-motion)
- power2.out `[0.25,1,0.5,1]` · power2.in `[0.5,0,0.75,0]` · power2.inOut `[0.45,0,0.55,1]`
- power3.out `[0.215,0.61,0.355,1]` · power3.inOut `[0.645,0.045,0.355,1]`
- expo.out `[0.16,1,0.3,1]`
- `ease:'none'` for all scroll scrubs (linear mapping to scroll).

## 1. Word-mask title reveal ("Título revelado por palabras", class `trps`)
- Used on the main section titles: 7 instances on the homepage, all with default settings.
- Each word is wrapped in `span.trps-word-mask` (overflow hidden, inline-block) > `span.trps-word`.
- From `yPercent: 100, opacity: 0` → `0, 1`. **duration 0.9**, **stagger 0.06**, **power3.out**.
- Trigger `top 85%`, plays **once** (`play none none none`).
- `<br>` forces a line break. Spaces are real text nodes, so a line never starts with a gap.
- a11y: `aria-label` holds the full text, `role="text"`.

## 2. Line-mask reveal (`.gsap-splittext`, SplitType lines)
- Used on the body intro paragraph and the 4 footer column headings.
- Lines are wrapped in `.mask` (overflow hidden). From `y: 100%` → `0%`. **duration 1.6**, **stagger 0.08**, **power3.out**.
- Trigger `top 85%` / end `bottom 15%`, `toggleActions: play reverse play reverse` (it replays when scrolling back).
- Init runs on `load` + `fonts.ready` + 500ms, so the line breaks are measured with the real fonts.

## 3. Sticky title + floating photo collage (`#ct-works-section`)
- Title "A residence shaped by stillness.":
  - Position sticky, top 0, height 100vh, centered, `margin-bottom: -100vh`, z 10.
  - Forum **110px**, lh 1.05, ls −0.02em, color `#2C3B2D`. Mobile: 13vw.
- Grid: height **240vh** (iPad 220vh, phone 200vh), z 2, so the photos pass OVER the title.
- 7 items, sizes `large / medium / small` (L M S M L S L). They are placed loosely, left and right.
- Images are oversized by 120px (margin −60px), 60px/−30px on iPad, 30px/−15px on phone, to give room for the mouse parallax.
- **Fade**: each image goes opacity 0→1, scrubbed from `top-=rand(10..50)% bottom` to `top+=rand(0..10)% top`. `scrub 0.4` on desktop, `true` on touch. The random offsets make them appear at different moments.
- **Vertical parallax** (desktop only): small y from −0.25·vh to +0.25·vh, medium ±0.15·vh, large 0. Scrubbed over the item's pass (`scrub:true`).
- **Mouse parallax** (desktop only): lerp 0.09. Large ±60px, medium ±30px, small ±20px, `translate3d`. The rAF loop runs only while the section is in view (IntersectionObserver, rootMargin 100px). It pauses when the tab is hidden.
- Title: scale 1 → **0.6** from `top-=35vh` to `top+=10vh` of the section (scrub 0.4). Then it fades out as the next section enters (`top 80%` → `top 30%`).
- Seen live: the title text color goes from light grey to full dark as the section comes in.

## 4. Video that grows → horizontal word panels (`#ct-vision-section`)
- Structure:
  - sticky bg (100vh) with a small framed image/video `#ct-vision-image`: **32vw** wide, 16:9 (iPad 60vw, phone 86vw), black bg.
  - A scroll space of **100vh × 5.75**, margin-top −100vh.
  - A sticky text wrapper, padding-top **14rem** (iPad 8rem, phone 5rem).
- Phase A, first 100vh of scroll (`scrub 0.4`):
  - The frame scales to cover the viewport + 40px (`scaleN = max((ww+40)/w, (wh+40)/h)`), with transform-origin 50% 0 and a y offset to center it.
  - The inner image counter-scales 1.45 → 1, so the content does not look zoomed.
  - The line row fades in at 40%.
- At progress > 0.5, going down: the 4 big titles rise (yPercent 100 → 0, **1.1s expo.out**, delay i×0.1). Title 1 at full color, the others at 32%.
- Phase B, 4 steps, each **0.75 × vh** of scroll (normal triggers, not scrubs). For step i:
  - The title row slides left to put title i at the start: `x: -offset`, **0.8s expo.out**.
  - Title colors: active `rgba(243,232,218,1)`, others **0.32**, 0.5s.
  - Background slides crossfade over **0.6s** (power2.inOut).
  - Paragraph panel: the old one fades out in 0.3s. The new lines go yPercent 100 → 0, **0.7s expo.out**, stagger 0.1.
- Background slides have an overlay `rgba(20,18,14,.55)` with multiply blend. Slow parallax: yPercent 0 → −8 over the rest of the section.
- Titles: Forum `clamp(3rem,10vw,11rem)`, lh 1.08. Title row gap 8rem (≥1024px), 4rem, 3rem (iPad), 2rem (phone).
- Line row: "HOTEL ——— CASA TORI · CALI". 0.875rem uppercase, ls 0.15em, BeausiteG 300, line 1px `rgba(243,232,218,.85)`.
- Paragraph column: `margin-left: 50%; width: 50%` (full width under 1024px). Circular STD 300 14px/1.55.
- Floating button "EXPLORE THE SUITES": `position: fixed`, bottom 2.5rem, right 3rem (phone: left 1.25rem). It shows only while in this section (0.5s expo.out). Style: 1px `#F3E8DA` border, padding 10px 30px; hover fills `#2C3B2D`.

## 5. Curved scrolling text ("Texto en Curva", `tcs`)
- SVG `viewBox 0 0 1000 200` with a wave path. The text sits on a `<textPath>`.
- `startOffset` goes from **300 → −300** (ease none), trigger `top bottom` → `bottom top`, `scrub: true`.
- Font: Circular STD, large.

## 6. Section fade handoff (`.seccion2` → `.seccion3`)
- When seccion3 is 8% in view: seccion3 opacity 0→1 (0.9s ease), and seccion2 fades to 0.3 (0.6s). It reverses only when scrolling back up past it.

## 7. Hover: rolling letters (`mt-roll`)
- On nav items, mega-menu titles, and all `.botontori` buttons (mouse only).
- The text is split into chars in 2 stacked lines. On hover the line rolls up and the copy rolls in. **0.55s**, **stagger 0.025**, **power3.inOut**. Hover-out runs 1.4× faster.
- The mega-menu "+" icon rotates.

## 8. WebGL extras (only where marked)
- **Images that bend with scroll speed + ripple on hover** (`bvr`, on the suites slider images):
  - A 24-segment mesh. The vertices bend by smoothed scroll velocity × bend (50).
  - Hover: a radial ripple from the cursor (amp 45, radius 140px) and a small zoom (4%). Off on mobile.
- **Water ripples on an image** (jquery.ripples, the pool photo): drop radius 20, perturbance 0.03, resolution 256, auto drops every 1.2s, strength 0.06. On for mobile too.
- **Liquid hero video**: see 01.
- **Cinematic grain layer** (`cgl`): a canvas noise at 20fps, opacity 6%, detail 10, size 1, vignette 5, no scanlines, blend normal. This gives the whole page its "film" feel.
- **Custom cursor "luxury seal"** (`bcl`):
  - A 124px circle stamp with rotating text "Explore" (spin 16s), color `#BDC8C4`, glass 0.04.
  - It shows on links and buttons. Magnetic pull 0.15, lerp 0.16. The center icon is arrow, dot or none, per element.
  - Off on forms and booking pages.

## How to rebuild in Next.js + framer-motion (+ Lenis)
- **Lenis**: optional. They do not use it. The heavy feel comes from `scrub 0.4` and the expo/power3 easings. Recommendation: add Lenis (lerp ~0.1) for the soft feel on desktop, OFF on touch. Then the framer `useScroll` values follow the Lenis scroll.
- **1, 2 (text reveals)**: one `<RevealText as="h2" by="word|line">` component.
  - Word mode: split on spaces in render (SSR-safe). Each word sits in a mask span. `motion.span` with `whileInView`, `viewport={{ once:true, margin:'0px 0px -15% 0px' }}`.
  - Line mode needs measured lines: split words, then group them by `offsetTop` after `document.fonts.ready`. Or simpler: animate per word with a line-like stagger.
- **3 (collage)**: a CSS sticky title + `useScroll({ target, offset })` per image → `useTransform` for opacity and y. `useSpring` (stiffness ~120, damping 30) to copy `scrub 0.4`. Mouse parallax: a `useMotionValue` + `useSpring` per size, desktop only.
- **4 (grow + panels)**: a sticky container. `useScroll` over the section. Phase A maps progress 0..k to scale and inner counter-scale. Phase B uses `useMotionValueEvent(scrollYProgress)` to set `activeIndex` (0..3), then `animate()` for the row x, colors and crossfades (time-based, like theirs).
- **5 (curved text)**: an SVG `<textPath>` with `startOffset` from `useTransform(scrollYProgress, [0,1], [300,-300])`.
- **7 (rolling letters)**: a CSS-only `<RollText>` (two stacked spans, per-char `transition-delay: calc(var(--i)*25ms)`, 550ms). No JS.
- **8**: grain as one small canvas or a static noise PNG at 6% opacity (much cheaper; recommended). Cursor seal and WebGL image bend: phase 2 extras, desktop only.
- **Reduced motion**: all reveals show at once, no scrub transforms, no pin effects (the sections stack normally), no WebGL.

## Unknowns
- Collage positions (absolute, % of the 240vh grid). The 3 sets appear in this order in their CSS: desktop, a wider second set (probably the iPad rule), and phone:
  - desktop `.gi-1..7` (top/left/width): 18%/3%/17vw · 22%/60%/11vw · 34%/80%/8vw · 44%/26%/13vw · 52%/66%/15vw · 64%/6%/10vw · 72%/46%/16vw
  - second set: 16/3/26vw · 22/62/18vw · 36/78/14vw · 46/20/20vw · 56/64/22vw · 68/6/16vw · 76/44/24vw
  - phone: 12/2/40vw · 22/55/32vw · 34/4/26vw · 44/54/36vw · 56/6/34vw · 67/58/28vw · 78/3/42vw (2 loose columns)
- The curved path `d` value (not captured). We draw our own gentle wave.
