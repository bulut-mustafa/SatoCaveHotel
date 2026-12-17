"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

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

/** Inset view of the valley below the header. shortcut: still photo until the balloon-view video arrives. */
export function Hero({ dict }: { dict: Dict }) {
  return (
    <section className="px-gutter pt-[75px]">
      <div className="relative h-[calc(77svh-75px)] overflow-hidden bg-ink md:h-[calc(100svh-75px-var(--spacing-gutter))]">
        <Image src="/images/cappadocia-hero-2.jpg" alt="" fill priority sizes="94vw" className="object-cover" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-[max(1.25rem,2.5vw)] text-label uppercase text-on-photo [text-shadow:0_1px_10px_rgb(30_22_16/0.55)]">
          <p>{dict.hero_label}</p>
          <LocalClock label={dict.local_time} />
        </div>
      </div>
    </section>
  )
}
