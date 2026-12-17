"use client"

import { useEffect, useState, type RefObject } from "react"
import { useScroll, useSpring, type UseScrollOptions } from "framer-motion"
import { SCRUB_SPRING } from "@/lib/motion"

/** Scroll progress (0→1) of `target`, with a short lag like GSAP scrub 0.4. */
export function useScrub(target: RefObject<HTMLElement | null>, offset: UseScrollOptions["offset"] = ["start end", "end start"]) {
  const { scrollYProgress } = useScroll({ target, offset })
  return useSpring(scrollYProgress, SCRUB_SPRING)
}

/** Reduced-motion preference, false until mounted so server and first client render match. */
export function useReduceMotion() {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduce(mq.matches)
    const on = () => setReduce(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return reduce
}

/** True on devices with a real mouse/trackpad. False during SSR and on touch. */
export function useFinePointer() {
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)")
    setFine(mq.matches)
    const on = () => setFine(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return fine
}
