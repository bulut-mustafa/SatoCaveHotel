"use client"

import { useEffect } from "react"
import Lenis from "lenis"
import "lenis/dist/lenis.css"

/** Soft wheel scrolling on desktop only. Off on touch screens and with reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!fine || reduce) return
    const lenis = new Lenis({ lerp: 0.1, autoRaf: true, anchors: true })
    return () => lenis.destroy()
  }, [])
  return null
}
