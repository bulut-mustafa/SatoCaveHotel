"use client"

import { createElement, useEffect, useRef, useState, type ElementType } from "react"
import { motion, useInView, useReducedMotion } from "framer-motion"
import { EASE, groupLines } from "@/lib/motion"

type Props = {
  text: string
  as?: ElementType
  /** word: each word rises in turn (Casa Tori titles). line: all words of a line rise together (paragraphs). */
  by?: "word" | "line"
  delay?: number
  className?: string
}

const CONFIG = {
  word: { duration: 0.9, stagger: 0.06, ease: EASE.outPower3, fade: true },
  line: { duration: 1.6, stagger: 0.08, ease: EASE.outPower3, fade: false },
}

/**
 * Masked text reveal. Words are split at render time, so the text is in the server HTML.
 * Use "\n" in `text` for a forced line break.
 */
export function RevealText({ text, as = "span", by = "word", delay = 0, className }: Props) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" })
  const reduce = useReducedMotion()
  const [lineOf, setLineOf] = useState<number[] | null>(null)
  const cfg = CONFIG[by]

  // Line mode: measure where the browser wrapped the words, after the web fonts are in.
  useEffect(() => {
    if (by !== "line" || !ref.current) return
    let alive = true
    document.fonts.ready.then(() => {
      if (!alive || !ref.current) return
      const words = ref.current.querySelectorAll<HTMLElement>("[data-w]")
      setLineOf(groupLines(Array.from(words, (w) => w.offsetTop)))
    })
    return () => {
      alive = false
    }
  }, [by, text])

  let i = 0
  const lines = text.split("\n")
  const children = lines.map((line, li) => {
    const words = line.split(/\s+/).filter(Boolean)
    return (
      <span key={li}>
        {words.map((word, wi) => {
          const idx = i++
          const step = by === "line" ? (lineOf?.[idx] ?? 0) : idx
          const ready = inView && (by === "word" || lineOf !== null || !!reduce)
          return (
            <span key={wi}>
              <span className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-top">
                <motion.span
                  data-w
                  className="inline-block will-change-transform"
                  initial={{ y: "105%", opacity: cfg.fade ? 0 : 1 }}
                  animate={ready ? { y: "0%", opacity: 1 } : undefined}
                  transition={reduce ? { duration: 0 } : { duration: cfg.duration, ease: cfg.ease, delay: delay + step * cfg.stagger }}
                >
                  {word}
                </motion.span>
              </span>
              {wi < words.length - 1 ? " " : null}
            </span>
          )
        })}
        {li < lines.length - 1 ? <br /> : null}
      </span>
    )
  })

  // aria-label is ignored on p/span, so screen readers get a hidden plain copy instead
  return createElement(
    as,
    { ref, className, "data-reveal": "" },
    <span className="sr-only">{text.replace(/\n/g, " ")}</span>,
    <span aria-hidden>{children}</span>,
  )
}
