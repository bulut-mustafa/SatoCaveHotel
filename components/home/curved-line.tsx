"use client"

import { useEffect, useRef } from "react"
import { useMotionValueEvent, useScroll, useTransform } from "framer-motion"
import { useReduceMotion } from "@/components/motion/hooks"

/** One sentence riding a gentle wave; it slides along the path as the page scrolls. */
export function CurvedLine({ text }: { text: string }) {
  const ref = useRef<HTMLElement>(null)
  const pathText = useRef<SVGTextPathElement>(null)
  const reduce = useReduceMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const offset = useTransform(scrollYProgress, [0, 1], [300, -300])
  useMotionValueEvent(offset, "change", (v) => {
    if (!reduce) pathText.current?.setAttribute("startOffset", String(v))
  })
  useEffect(() => {
    if (reduce) pathText.current?.setAttribute("startOffset", "40")
  }, [reduce])

  return (
    <section ref={ref} className="overflow-hidden py-[6vw] text-ink">
      <svg viewBox="0 0 1000 200" className="w-[160%] -translate-x-[18%] md:w-full md:translate-x-0" role="img" aria-label={text}>
        <path id="curved-line-path" d="M-20,130 C160,40 330,40 500,110 S840,190 1020,80" fill="none" />
        <text className="fill-current font-display" fontSize="44">
          <textPath ref={pathText} href="#curved-line-path" startOffset={300}>
            {text}
          </textPath>
        </text>
      </svg>
    </section>
  )
}
