"use client"

import { useLayoutEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion, useMotionTemplate, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion"
import { useReduceMotion } from "@/components/motion/hooks"
import { RollText } from "@/components/motion/roll-text"
import { EASE, SCRUB_SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

type Panel = { word: string; text: string }
type Props = { label: string; panels: Panel[]; images: string[]; cta: string; lang: string }

const GROW_END = 0.16 // share of the scroll used to grow the frame (about 1 screen of 6)

/**
 * Phase A: a small 16:9 frame with the first photo opens to full screen; it stays for the first word.
 * Phase B: four big words; each step slides the row, swaps the photo and the paragraph.
 */
export function Vision({ label, panels, images, cta, lang }: Props) {
  const ref = useRef<HTMLElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const reduce = useReduceMotion()
  const [step, setStep] = useState(-1) // -1 = still growing
  const [offsets, setOffsets] = useState<number[]>([])

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  const smooth = useSpring(scrollYProgress, SCRUB_SPRING)
  // t: 1 = small frame, 0 = full screen. clip-path keeps the video unscaled.
  const t = useTransform(smooth, [0, GROW_END], [1, 0])
  const clip = useMotionTemplate`inset(calc(${t} * (50svh - var(--fh) / 2)) calc(${t} * (50vw - var(--fw) / 2)))`

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = v < GROW_END * 0.9 ? -1 : Math.min(panels.length - 1, Math.floor(((v - GROW_END) / (1 - GROW_END)) * panels.length))
    setStep((s) => (s === next ? s : next))
  })

  useLayoutEffect(() => {
    const measure = () => {
      const row = rowRef.current
      if (row) setOffsets(Array.from(row.children, (c) => (c as HTMLElement).offsetLeft))
    }
    measure()
    document.fonts.ready.then(measure)
    // re-measure whenever a word changes size (fonts, resize, new text)
    const ro = new ResizeObserver(measure)
    if (rowRef.current) Array.from(rowRef.current.children).forEach((c) => ro.observe(c))
    return () => ro.disconnect()
  }, [panels])

  // Reduced motion: a plain stack, no pin.
  if (reduce) {
    return (
      <section ref={ref} className="bg-ink text-on-photo">
        {panels.map((p, i) => (
          <div key={i} className="relative px-gutter py-section">
            <Image src={images[i] ?? images[0] ?? "/images/home/terrace-wine.jpg"} alt="" fill sizes="100vw" className="object-cover opacity-40" />
            <div className="relative">
              <h3 className="font-display text-h1">{p.word}</h3>
              <p className="mt-6 max-w-[48ch] text-body-lg font-light">{p.text}</p>
            </div>
          </div>
        ))}
      </section>
    )
  }

  const active = Math.max(step, 0)
  return (
    <section ref={ref} className="relative h-[600svh] bg-background">
      <div data-reveal className="sticky top-0 h-svh overflow-hidden [--fh:calc(var(--fw)*9/16)] [--fw:86vw] md:[--fw:32vw]">
        <motion.div className="absolute inset-0 bg-ink" style={{ clipPath: clip }}>
          {images.slice(0, panels.length).map((src, i) => (
            <div key={i} className={cn("absolute inset-0 transition-opacity duration-[600ms] ease-[var(--ease-inout-power3)]", i === active ? "opacity-100" : "opacity-0")}>
              <Image src={src} alt="" fill sizes="100vw" className="object-cover" />
            </div>
          ))}
          <div className="absolute inset-0 bg-overlay" />
        </motion.div>

        <div inert={step < 0} className={cn("relative flex h-full flex-col pt-[5rem] text-on-photo transition-opacity duration-500 md:pt-[9rem]", step < 0 ? "opacity-0" : "opacity-100")}>
          <div className="flex items-center gap-4 px-gutter text-label uppercase">
            {label}
            <span className="h-px flex-1 bg-on-photo/70" aria-hidden />
          </div>

          <motion.div
            ref={rowRef}
            className="mt-8 flex gap-[2rem] whitespace-nowrap pl-gutter md:gap-[6rem]"
            animate={{ x: -(offsets[active] ?? 0) + (offsets[0] ?? 0) }}
            transition={{ duration: 0.8, ease: EASE.outExpo }}
          >
            {panels.map((p, i) => (
              <h3 key={i} className="shrink-0 overflow-hidden font-display text-[clamp(2.25rem,7.5vw,8.5rem)] leading-[1.08]">
                <motion.span
                  className="block"
                  initial={{ y: "100%" }}
                  animate={{ y: step >= 0 ? "0%" : "100%", opacity: i === active ? 1 : 0.32 }}
                  transition={{ y: { duration: 1.1, ease: EASE.outExpo, delay: i * 0.1 }, opacity: { duration: 0.5 } }}
                >
                  {p.word}
                </motion.span>
              </h3>
            ))}
          </motion.div>

          <div className="mt-8 px-gutter lg:ml-[50%] lg:w-1/2">
            <AnimatePresence mode="wait">
              {step >= 0 && (
                <motion.p
                  key={active}
                  className="max-w-[46ch] text-body-lg font-light leading-[1.6]"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE.outExpo } }}
                  exit={{ opacity: 0, transition: { duration: 0.3 } }}
                >
                  {panels[active].text}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <Link
            href={`/${lang}/rooms`}
            className="mb-[max(5rem,10svh)] ml-gutter mt-auto self-start border border-on-photo px-[30px] py-[10px] text-label uppercase transition-colors duration-300 hover:bg-on-photo hover:text-ink md:ml-auto md:mr-gutter"
          >
            <RollText>{cta}</RollText>
          </Link>
        </div>
      </div>
    </section>
  )
}
