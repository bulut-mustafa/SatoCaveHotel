"use client"

import { useEffect, useState } from "react"

// <html data-intro>: unset = loader running, "skip" = already seen this session, "done" = loader finished.
export const INTRO_EVENT = "sato:intro-done"
export const INTRO_KEY = "sato_intro_seen"

export function introFinished() {
  const s = document.documentElement.dataset.intro
  return s === "skip" || s === "done"
}

/** True once the page may play its entrance (loader gone or skipped). */
export function useIntroReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (introFinished()) return setReady(true)
    const on = () => setReady(true)
    window.addEventListener(INTRO_EVENT, on, { once: true })
    return () => window.removeEventListener(INTRO_EVENT, on)
  }, [])
  return ready
}

// Runs in <head> before paint, so a repeat visit never flashes the loader.
export const INTRO_HEAD_SCRIPT = `try{if(sessionStorage.getItem("${INTRO_KEY}"))document.documentElement.dataset.intro="skip"}catch(e){document.documentElement.dataset.intro="skip"}`
