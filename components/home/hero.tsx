"use client"

import { useEffect, useState } from "react"
import { LazyVideo } from "@/components/motion/lazy-video"

type Dict = { hero_label: string; local_time: string }

// Göreme time, rendered after mount only (server and browser clocks never match).
function LocalClock({ label }: { label: string }) {
  const [time, setTime] = useState("")
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 15_000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="tabular-nums">
      {label} {time || "--:--"}
    </span>
  )
}

/** Inset looping video of the hotel below the header, with Göreme time on top. */
export function Hero({ dict }: { dict: Dict }) {
  return (
    <section className="px-gutter pt-[75px]">
      <div className="relative h-[calc(77svh-75px)] overflow-hidden bg-ink md:h-[calc(100svh-75px-var(--spacing-gutter))]">
        <LazyVideo eager start={18} src="/videos/compressed/hero.mp4" poster="/images/home/hero-video-poster.jpg" />
        <div aria-hidden className="absolute inset-x-0 top-0 z-[2] h-32 bg-gradient-to-b from-[rgb(30_22_16/0.45)] to-transparent" />
        <div className="absolute inset-x-0 top-0 z-[2] flex items-start justify-between p-[max(1.25rem,2.5vw)] text-label uppercase text-on-photo [text-shadow:0_1px_10px_rgb(30_22_16/0.55)]">
          <p>{dict.hero_label}</p>
          <LocalClock label={dict.local_time} />
        </div>
      </div>
    </section>
  )
}
