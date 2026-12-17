"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useReduceMotion } from "@/components/motion/hooks"
import { cn } from "@/lib/utils"

const BLOB = "https://4iorsoaoffjfsha6.public.blob.vercel-storage.com/rooms"
// Each slide drifts its own way (Ken Burns), so the hero never sits still.
const SLIDES = [
  { src: "/images/home/hero-night-exterior.jpg", from: "scale(1.12) translate(-1.5%, 1%)", to: "scale(1.02) translate(1%, -1%)" },
  { src: "/images/home/hero-room-8.jpg", from: "scale(1.02) translate(0, 0)", to: "scale(1.13) translate(-1.5%, -1%)" },
  { src: "/images/home/hero-room-1-bath.jpg", from: "scale(1.1) translate(2%, 0)", to: "scale(1.03) translate(-1.5%, 0.5%)" },
  { src: "/images/home/hero-room-5-window.jpg", from: "scale(1.03) translate(-1%, 1%)", to: "scale(1.12) translate(1.5%, -0.5%)" },
  { src: "/images/home/terrace-wine.jpg", from: "scale(1.12) translate(0, -1.5%)", to: "scale(1.02) translate(0, 1%)" },
  { src: "/images/home/hero-room-5-arch.jpg", from: "scale(1.02) translate(1%, 0)", to: "scale(1.12) translate(-1%, -1.5%)" },
  { src: "/images/home/hero-room-7-bath.jpg", from: "scale(1.12) translate(-1.5%, 1%)", to: "scale(1.02) translate(1%, -1%)" },
  { src: `${BLOB}/arena-stone-room-bathtub/room-2-6.jpg`, from: "scale(1.02) translate(0, 0)", to: "scale(1.13) translate(-1.5%, -1%)" },
  { src: "/images/home/hero-room-5-bath.jpg", from: "scale(1.1) translate(2%, 0)", to: "scale(1.03) translate(-1.5%, 0.5%)" },
  { src: `${BLOB}/almond-cave-bathtub/room-8-6.jpg`, from: "scale(1.03) translate(-1%, 1%)", to: "scale(1.12) translate(1.5%, -0.5%)" },
]
const HOLD_MS = 5500 // time per slide; the crossfade (1.6s) and drift (HOLD + fade) overlap it

export function HeroSlides() {
  const reduce = useReduceMotion()
  const [i, setI] = useState(0)
  const [seen, setSeen] = useState(1) // mount slides lazily: current + next
  const [go, setGo] = useState(false) // first frame paints the start pose, then the drift begins

  useEffect(() => {
    if (reduce) return
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setGo(true)))
    const id = setInterval(() => {
      setI((v) => (v + 1) % SLIDES.length)
      setSeen((n) => Math.min(SLIDES.length, n + 1))
    }, HOLD_MS)
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(id)
    }
  }, [reduce])

  return (
    <>
      {SLIDES.map((s, k) => {
        if (k > seen) return null
        const on = k === i
        return (
          <div
            key={s.src}
            aria-hidden
            className={cn("absolute inset-0 transition-opacity duration-[1600ms] ease-[var(--ease-inout-power3)]", on ? "z-[1] opacity-100" : "z-0 opacity-0")}
          >
            <div
              className="absolute inset-0 will-change-transform"
              style={
                reduce
                  ? undefined
                  : {
                      transform: on && go ? s.to : s.from,
                      transition: on ? `transform ${HOLD_MS + 1600}ms linear` : "transform 0s 1.6s",
                    }
              }
            >
              <Image src={s.src} alt="" fill priority={k === 0} sizes="94vw" className="object-cover" />
            </div>
          </div>
        )
      })}
    </>
  )
}
