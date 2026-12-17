"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { LazyVideo } from "@/components/motion/lazy-video"
import { useIntroReady } from "@/components/intro/use-intro"
import { EASE } from "@/lib/motion"
import { useReduceMotion } from "@/components/motion/hooks"

type Dict = { hero_label: string; hero_title: string; local_time: string; scroll: string }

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

/** Inset video below the header; the title rises when the intro loader is gone. */
export function Hero({ dict }: { dict: Dict }) {
  const ready = useIntroReady()
  const reduce = useReduceMotion()
  const lines = dict.hero_title.split("\n")
  const rise = (i: number) => ({
    initial: { y: "105%" },
    animate: ready ? { y: "0%" } : undefined,
    transition: reduce ? { duration: 0 } : { duration: 1.1, ease: EASE.outExpo, delay: 0.1 + i * 0.07 },
  })

  return (
    <section className="px-gutter pt-[75px]">
      <div className="relative h-[calc(77svh-75px)] overflow-hidden bg-ink md:h-[calc(100svh-75px-var(--spacing-gutter))]">
        <LazyVideo eager src="/videos/compressed/uchisar-castle.mp4" poster="/images/home/uchisar-castle-poster.jpg" />
        <div className="absolute inset-0 bg-overlay/50" aria-hidden />

        <div className="absolute inset-0 flex flex-col justify-between p-[max(1.25rem,2.5vw)] text-on-photo" data-reveal>
          <p className="text-label uppercase">{dict.hero_label}</p>

          <h1 className="font-display text-display leading-[0.95]">
            {lines.map((line, i) => (
              <span key={i} className="block overflow-hidden pb-[0.08em]">
                <motion.span className="block" {...rise(i)}>
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <div className="flex items-end justify-between text-label uppercase">
            <LocalClock label={dict.local_time} />
            <a href="#about" className="flex items-center gap-3">
              {dict.scroll}
              <span className="block h-8 w-px bg-on-photo/60" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
