"use client"

import { useEffect } from "react"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { INTRO_EVENT, introFinished } from "@/components/intro/use-intro"

/** Soft wheel scrolling on desktop only. Off on touch screens and with reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!fine || reduce) return
    const lenis = new Lenis({ lerp: 0.1, autoRaf: true, anchors: true })
    // Lenis scrolls with scrollTo, which ignores overflow:hidden — hold it while the intro runs.
    const start = () => lenis.start()
    if (!introFinished()) {
      lenis.stop()
      window.addEventListener(INTRO_EVENT, start, { once: true })
    }
    return () => {
      window.removeEventListener(INTRO_EVENT, start)
      lenis.destroy()
    }
  }, [])
  return null
}
