# 01 — Intro loader and hero (Casa Tori)

Source: the inline script `__CT_PRE_V11__` and the inline CSS `.ct-pre` on https://casa-tori.com/en/. Read from the HTML on 2026-12-17.
Shots: `shots/01-loader-t0..t4.jpg`.

## Loader: what it is
- A fixed overlay `.ct-pre` (z 999999) with 3 parts:
  - a full-screen WebGL `<canvas>`
  - a centered UI with the logo and one rotating greeting word
  - a 1px progress bar at the bottom
- `body.ct-lock` sets overflow hidden and cursor wait. While locked, the page content (`.oh-reveal`) is hidden.
- **Only once per session**: `sessionStorage['ct_pre_shown']`. On the next page loads it skips the overlay and runs only the content reveal. Add `?ctpre=1` to force it for testing.
- If WebGL fails, the overlay is a flat cream `#F4F1EA` and fades out (opacity 1→0, 1.0s, power2.inOut).

## Loader: timeline (t = script start)
| t | Event |
|---|---|
| 0 | Overlay shown. Logo set to opacity 0, scale .97, blur 8px. |
| 0.30s | Ink-cloud strength `u_ink` 0→1 over 3.0s (power1.out). |
| 0.35s | Ripple drop at screen center, amplitude 1.0. |
| 0.55s | Logo → opacity 1, scale 1, blur 0, over **1.8s** (power2.out). |
| 0.2s→3.4s | Bar fills 0→**88%** over 3.2s (power2.out). It is a fake timer, not real loading progress. |
| 1.1s | Greeting words start a loop: Hola → Bonjour → Hello → Hej → Ciao → こんにちは. Each word: in 0.55s (opacity 0→1, y 5→0, blur 3→0, power2.out), hold 1.0s, out 0.55s (y→-5, blur 3, power2.in). |
| 1.25s | Second drop at (center +60px, −30px), amplitude 0.45. |
| ≥ **3.4s** (MIN_MS) | Exit starts when ALL of these are true: window `load` fired, `document.fonts.ready` resolved, 2 rAFs passed, and 3.4s have passed since start. Failsafe: exit at 9s. |
| exit +0 | Bar 88→100% over 0.6s. Then the exit timeline below. |
| exit tl 0 | Last drop at center (amp 1.1). Logo → opacity 0, scale 1.04, blur 6px over 0.7s (power2.in). Word and bar fade out over 0.4s. |
| exit tl 0.25 | `u_exit` 0→1 over **1.6s** (power2.inOut): the "paper dissolves like water" from the center outward, with an irregular fbm edge. |
| exit tl 0.55 | Unlock the body and run `revealScope()` (the hero enters while the water opens). |
| end | Stop the rAF loop, remove listeners, call `WEBGL_lose_context`, remove the overlay. |

- The pointer also adds ripples: on `pointermove`, at most one drop every 0.12s, amplitude 0.55, at the cursor. Max 8 ripples are live (FIFO).

## Loader: the shader (fragment, mediump)
- Colors: cream `#F4F1EA` (0.957, 0.945, 0.918), green `#303C39` (0.188, 0.235, 0.224).
- **Water height**: sum over 8 ripples. Each ripple: `front = age*260px/s`, envelope `exp(-|d-front|*0.012) * exp(-age*0.9)`, wave `sin(d*0.055 - age*9.0)`. The normal comes from finite differences (e = 2px).
- **Sumi ink clouds**: domain-warped fbm (5 octaves), time scale 0.035. They are stronger at the screen edges (`smoothstep(.18,.85,len)`). Opacity cap is 0.13. Color mix is cream→green.
- **Light**: dot(normal, light dir (−.5,−.7,.6)). Result: `col += (light-0.6)*0.10`, a soft shine and shade on the ripples.
- **Washi paper grain**: hash noise ±0.022, plus low-freq noise ±0.014.
- **Exit**: `r = length(c) + fbm noise*0.45`, `edge = u_exit*1.55 - 0.08`. The alpha is a smoothstep at the edge. A thin green rim (35%) and a soft glow behind it look like a water meniscus.
- Canvas DPR is capped at **1.5**. The geometry is one full-screen triangle.

## Loader: CSS
- Logo: `width: min(260px, 58vw)`, aspect 260/71. It is drawn as a CSS **mask** over the brand green (`background:#303C39; mask:url(logo.svg)`), so a black SVG becomes brand colored.
- Word: margin-top 30px, system-ui, 10px, letter-spacing .28em, uppercase, `rgba(48,60,57,.62)`.
- Bar: bottom 36px, centered, `width: min(420px, 72vw)`, height 1px, track `rgba(48,60,57,.12)`, fill `rgba(48,60,57,.6)`.

## Content reveal after the loader (`revealScope`)
- Scope `.oh-reveal`, the hero container. Its children are revealed. Children marked `.oh-no-reveal` are skipped.
- Background video container: from opacity 0, scale 1.03 → 1, over **1.1s** (power3.out).
- Other children: from opacity 0, y 24 → 0, over **0.9s**, **stagger 0.07**, starting at **0.28s** (power3.out).

## Hero
- An inset video (Elementor background video) with a margin around it. It does not reach the screen edges. Header above it.
- Clocks in the bottom-left corner: Colombia / 日本 / Denmark with local time (HH:MM).
- **"Video Líquido" (WebGL flow map)** on the hero video:
  - The cursor leaves a liquid trail that bends the video, with a slight chromatic split.
  - The flow map runs at 1/10 resolution as a ping-pong texture. The video frame is copied with `requestVideoFrameCallback`, and only while there is movement. When the water is calm, the canvas hides and the plain `<video>` shows.
  - Defaults: amount 50, chroma 12, persist 60, size 22, sens 50, quality 1.
- Header: logo in the center. Left: Accommodation +, Experiences, Amenities, Gallery, Food & Drink. Right: CONTACT ↗ (underlined), BOOK NOW (1px outline), and the language links.

## How to rebuild in Next.js
- `components/intro/intro-loader.tsx` (client). Mount it in `app/[lang]/layout.tsx`.
- Session gate: an inline `<script>` in `<head>` reads `sessionStorage` before paint and sets `html.intro-done`. This stops a flash of the loader on repeat visits.
- WebGL: plain WebGL1 in a `useEffect`, our own shader with the same structure (ripples, ink fbm, light, grain, dissolve). No three.js. Cap DPR at 1.5. Lose the context on exit.
- Timeline: framer-motion `animate()` for logo, word, bar and `u_exit` (one value drives a uniform each frame). Easing map: power2.out ≈ `[0.25,1,0.5,1]`, power2.in ≈ `[0.5,0,0.75,0]`, power2.inOut ≈ `[0.45,0,0.55,1]`, power3.out ≈ `[0.215,0.61,0.355,1]`.
- Exit gate: `Promise.all([document.fonts.ready, windowLoad])` + a minimum of 3.4s + a failsafe at 9s.
- Logo: our `Sato-logo-transparent.png` as a CSS mask over the brand color. A PNG works as a mask. An SVG is sharper, so ask for an SVG logo.
- Greetings for Sato: Merhaba, Hello, Bonjour, Hola, こんにちは, Hallo, plus others if wanted.
- `prefers-reduced-motion`: skip the canvas, show the logo, then fade out (0.6s).
- Hero liquid video: a phase-2 extra. The same flow-map technique, desktop only, `(hover:hover) and (pointer:fine)`.

## Unknowns
- The exact hero layout values (inset size, clock font). Measure them in the browser during the build.
- Their logo SVG source is not needed. We use our own logo.
