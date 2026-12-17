"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

export type Clip = { src: string; poster: string }

/**
 * Plays each clip once, then crossfades to the next, in a loop. Loads only near the viewport and
 * pauses off screen. Reduced motion: first poster only.
 */
export function VideoRotator({ clips }: { clips: Clip[] }) {
  const refs = useRef<(HTMLVideoElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [on, setOn] = useState(false) // in view and motion allowed

  useEffect(() => {
    const box = refs.current[0]?.parentElement
    if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "200px 0px" })
    io.observe(box)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    refs.current.forEach((v, i) => {
      if (!v) return
      if (i === active && on) {
        if (!v.src) v.src = clips[i].src
        v.play().catch(() => {})
      } else {
        v.pause()
        if (i !== active) v.currentTime = 0
      }
    })
    // warm up the next clip so the crossfade has frames
    const next = refs.current[(active + 1) % clips.length]
    if (on && next && !next.src) {
      next.preload = "auto"
      next.src = clips[(active + 1) % clips.length].src
    }
  }, [active, on, clips])

  return (
    <>
      {clips.map((c, i) => (
        <video
          key={c.src}
          ref={(el) => {
            refs.current[i] = el
          }}
          poster={c.poster}
          muted
          playsInline
          preload="none"
          aria-hidden
          onEnded={() => setActive((a) => (a + 1) % clips.length)}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-[var(--ease-inout-power3)]",
            i === active ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
    </>
  )
}
