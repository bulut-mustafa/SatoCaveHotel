"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * Muted looping background video. Loads only near the viewport, pauses off screen.
 * With reduced motion it stays on the poster.
 */
export function LazyVideo({ src, poster, className, eager = false }: { src: string; poster: string; className?: string; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = src
          v.play().catch(() => {})
        } else v.pause()
      },
      { rootMargin: "200px 0px" },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [src])

  return (
    <video
      ref={ref}
      poster={poster}
      muted
      loop
      playsInline
      preload={eager ? "auto" : "none"}
      aria-hidden
      className={cn("h-full w-full object-cover", className)}
    />
  )
}
