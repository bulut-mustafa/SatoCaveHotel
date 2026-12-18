"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

export type Clip = { src: string; poster: string }

const FADE_S = 1.2 // crossfade length; the next clip starts this long before the current one ends

/**
 * Plays the clips in turn with a crossfade. The next clip is loaded ahead and starts playing
 * before the current one ends, and the fade begins only once it really plays, so nothing freezes.
 * Loads near the viewport, pauses off screen. Reduced motion: first poster only.
 */
export function VideoRotator({ clips }: { clips: Clip[] }) {
  const refs = useRef<(HTMLVideoElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [on, setOn] = useState(false) // in view and motion allowed
  const switching = useRef(false)

  useEffect(() => {
    const box = refs.current[0]?.parentElement
    if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "200px 0px" })
    io.observe(box)
    return () => io.disconnect()
  }, [])

  // Play the active clip while in view; load the next one ahead so it is ready to decode.
  useEffect(() => {
    const v = refs.current[active]
    if (!v) return
    if (!on) {
      v.pause()
      return
    }
    if (!v.getAttribute("src")) v.src = clips[active].src
    v.play().catch(() => document.addEventListener("touchend", () => v.play().catch(() => {}), { once: true })) // iOS Low Power Mode: a tap starts it
    const next = refs.current[(active + 1) % clips.length]
    if (next && next !== v && !next.getAttribute("src")) {
      next.preload = "auto"
      next.src = clips[(active + 1) % clips.length].src
    }
  }, [active, on, clips])

  const handOver = (from: number) => {
    if (switching.current || clips.length < 2) return
    switching.current = true
    const to = (from + 1) % clips.length
    const next = refs.current[to]
    const prev = refs.current[from]
    if (!next) return
    if (!next.getAttribute("src")) next.src = clips[to].src
    next.currentTime = 0
    const go = () => {
      setActive(to)
      // reset the old clip only when it is fully hidden
      setTimeout(() => {
        prev?.pause()
        if (prev) prev.currentTime = 0
        switching.current = false
      }, FADE_S * 1000 + 100)
    }
    next.addEventListener("playing", go, { once: true })
    next.play().catch(() => {
      next.removeEventListener("playing", go)
      go()
    })
  }

  return (
    <>
      {clips.map((c, i) => (
        <video
          key={c.src}
          ref={(el) => {
            refs.current[i] = el
          }}
          style={{ backgroundImage: `url(${c.poster})`, backgroundSize: "cover", backgroundPosition: "center", transitionDuration: `${FADE_S}s` }}
          muted
          loop={clips.length < 2}
          playsInline
          preload="none"
          aria-hidden
          onTimeUpdate={(e) => {
            const v = e.currentTarget
            if (i === active && v.duration && v.duration - v.currentTime < FADE_S) handOver(i)
          }}
          onEnded={() => i === active && handOver(i)}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity ease-[var(--ease-inout-power3)]",
            i === active ? "z-[1] opacity-100" : "z-0 opacity-0",
          )}
        />
      ))}
    </>
  )
}
