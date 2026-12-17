"use client"

import { useRef, type ReactNode } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

/** Horizontal snap row with square arrows. The mouse wheel keeps scrolling the page. */
export function ReviewsRow({ children, labels }: { children: ReactNode; labels: { prev: string; next: string } }) {
  const ref = useRef<HTMLUListElement>(null)
  const go = (dir: 1 | -1) => {
    const el = ref.current
    const card = el?.querySelector("li")
    if (el && card) el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 20), behavior: "smooth" })
  }
  const arrow = "flex h-11 w-11 items-center justify-center border border-ink/40 transition-colors duration-300 hover:bg-ink hover:text-background"
  return (
    <>
      <ul ref={ref} className="mt-12 flex snap-x snap-mandatory scroll-px-gutter gap-5 overflow-x-auto px-gutter pb-4 [scrollbar-width:none]">
        {children}
      </ul>
      <div className="mt-6 flex gap-3 px-gutter">
        <button type="button" className={arrow} onClick={() => go(-1)} aria-label={labels.prev}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.25} />
        </button>
        <button type="button" className={arrow} onClick={() => go(1)} aria-label={labels.next}>
          <ArrowRight className="h-4 w-4" strokeWidth={1.25} />
        </button>
      </div>
    </>
  )
}
