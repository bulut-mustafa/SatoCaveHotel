"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * Muted looping background video. Loads only near the viewport, pauses off screen.
 * With reduced motion it stays on the poster.
 */
// iOS Low Power Mode blocks autoplay; a tap is allowed to start it.
const play = (v: HTMLVideoElement) =>
  v.play().catch(() => document.addEventListener("touchend", () => v.play().catch(() => {}), { once: true }))

export function LazyVideo({ src, poster, className, eager = false, paused = false, start = 0 }: { src: string; poster: string; className?: string; eager?: boolean; paused?: boolean; start?: number }) {
  const ref = useRef<HTMLVideoElement>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  // Covered by something else: stop decoding; resume when uncovered and visible.
  useEffect(() => {
    const v = ref.current
    if (!v?.src) return
    if (paused) v.pause()
    else play(v)
  }, [paused])

  useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) {
            v.src = src
            if (start) v.addEventListener("loadedmetadata", () => (v.currentTime = start), { once: true }) // first play only; loop restarts at 0
          }
          if (!pausedRef.current) play(v)
        } else v.pause()
      },
      { rootMargin: "200px 0px" },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [src, start])

  return (
    <video
      ref={ref}
      // Poster as a CSS background: iOS Safari letterboxes the poster attribute instead of covering the box.
      style={{ backgroundImage: `url(${poster})`, backgroundSize: "cover", backgroundPosition: "center" }}
      autoPlay
      muted
      loop
      playsInline
      preload={eager ? "auto" : "none"}
      aria-hidden
      className={cn("h-full w-full object-cover", className)}
    />
  )
}
