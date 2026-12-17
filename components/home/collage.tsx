"use client"

import { useRef } from "react"
import Image from "next/image"
import { motion, useScroll, useSpring, useTransform } from "framer-motion"
import { SCRUB_SPRING } from "@/lib/motion"
import { useReduceMotion, useScrub } from "@/components/motion/hooks"

// Our own loose two-side layout: top % of the tall grid, left %, width (desktop vw / mobile vw), drift (vh).
const SLOTS = [
  { t: 6, l: 5, w: 18, wm: 44, ml: 4, drift: 0, ratio: "5/4" },
  { t: 14, l: 70, w: 13, wm: 36, ml: 60, drift: 0.15, ratio: "4/3" },
  { t: 27, l: 41, w: 11, wm: 32, ml: 8, drift: 0.25, ratio: "4/3" },
  { t: 38, l: 11, w: 14, wm: 38, ml: 56, drift: 0.15, ratio: "5/4" },
  { t: 48, l: 62, w: 19, wm: 42, ml: 6, drift: 0, ratio: "3/2" },
  { t: 63, l: 30, w: 12, wm: 32, ml: 62, drift: 0.25, ratio: "4/3" },
  { t: 73, l: 72, w: 15, wm: 40, ml: 10, drift: 0.15, ratio: "4/3" },
  { t: 27, l: 24, w: 12, wm: 30, ml: 64, drift: 0.1, ratio: "4/3" },
  { t: 60, l: 84, w: 12, wm: 30, ml: 8, drift: 0.1, ratio: "5/4" },
  { t: 84, l: 20, w: 15, wm: 36, ml: 54, drift: 0.1, ratio: "3/2" },
]

function Photo({ src, slot, index, reduce }: { src: string; slot: (typeof SLOTS)[number]; index: number; reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  // Each photo fades in at a slightly different moment (fixed per slot, so SSR and client agree).
  const start = ["start 95%", "start 85%", "start 100%", "start 90%", "start 80%", "start 95%", "start 88%", "start 92%", "start 86%", "start 94%"][index]
  const { scrollYProgress: fade } = useScroll({ target: ref, offset: [start as "start end", "start 45%"] })
  const opacity = useSpring(fade, SCRUB_SPRING)
  const pass = useScrub(ref)
  const y = useTransform(pass, [0, 1], [`${slot.drift * 100}vh`, `${-slot.drift * 100}vh`])

  return (
    <motion.div
      ref={ref}
      className="absolute left-[var(--ml)] top-[var(--t)] w-[var(--wm)] md:left-[var(--l)] md:w-[var(--w)]"
      style={{
        "--t": `${slot.t}%`,
        "--l": `${slot.l}%`,
        "--ml": `${slot.ml}%`,
        "--w": `${slot.w}vw`,
        "--wm": `${slot.wm}vw`,
        opacity: reduce ? 1 : opacity,
        y: reduce ? 0 : y,
      } as React.CSSProperties}
    >
      <div className="relative overflow-hidden" style={{ aspectRatio: slot.ratio }}>
        <Image src={src} alt="" fill sizes="(min-width: 768px) 20vw, 45vw" className="object-cover" />
      </div>
    </motion.div>
  )
}

/** Sticky title in the middle while ten detail photos drift past over it. */
export function Collage({ title, photos }: { title: string; photos: string[] }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReduceMotion()
  const p = useScrub(ref, ["start 35%", "end end"])
  const scale = useTransform(p, [0, 0.3], [1, 0.6])
  const opacity = useTransform(p, [0.75, 1], [1, 0])

  return (
    <section ref={ref} className="relative text-ink">
      <div className="sticky top-0 -mb-[100svh] flex h-svh items-center justify-center px-gutter">
        <motion.h2
          className="whitespace-pre-line text-center font-display text-[clamp(2.75rem,8vw,7rem)] leading-[1.05] tracking-[-0.02em]"
          style={reduce ? undefined : { scale, opacity }}
        >
          {title}
        </motion.h2>
      </div>
      <div className="relative z-10 h-[200svh] md:h-[240svh]" aria-hidden>
        {photos.slice(0, SLOTS.length).map((src, i) => (
          <Photo key={i} src={src} slot={SLOTS[i]} index={i} reduce={reduce} />
        ))}
      </div>
    </section>
  )
}
