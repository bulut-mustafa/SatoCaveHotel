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
// Only pages that render the loader get this script, so the scroll lock (data-intro-pending) never reaches /admin.
export const INTRO_HEAD_SCRIPT = `(function(d){try{if(sessionStorage.getItem("${INTRO_KEY}")){d.dataset.intro="skip";return}}catch(e){d.dataset.intro="skip";return}d.dataset.introPending=""})(document.documentElement)`
