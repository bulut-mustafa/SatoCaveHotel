"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LangSwitch } from "@/components/lang-switch"
import { cn } from "@/lib/utils"
import { bookLink, whatsappHref } from "@/lib/booking"

export function StickyBookBar({ lang, dict }: { lang: string; dict: { book_short: string; whatsapp: string; location: string } }) {
  const pathname = usePathname() || ""
  const onReserve = /\/reserve(\/|$)/.test(pathname)
  const [pastHero, setPastHero] = useState(false)
  const [footerInView, setFooterInView] = useState(false)
  const whatsapp = whatsappHref(lang)

  // Show after 80% of the first screen; hide while the footer is on screen.
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    const footer = document.getElementById("site-footer")
    const io = footer ? new IntersectionObserver(([e]) => setFooterInView(e.isIntersecting)) : null
    if (footer && io) io.observe(footer)
    return () => {
      window.removeEventListener("scroll", onScroll)
      io?.disconnect()
    }
  }, [pathname])

  const visible = pastHero && !footerInView && !onReserve
  return (
    <>
    <WhatsAppButton href={whatsapp} label={dict.whatsapp} raised={visible} />
    <div
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-background/95 px-gutter py-2 text-ink backdrop-blur-sm transition-[transform,opacity] duration-500 ease-[var(--ease-out-power3)]",
        visible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
      )}
    >
      <span className="hidden text-[12px] tracking-[0.08em] text-ink-soft md:block">Sato Cave Hotel · {dict.location}</span>
      <div className="ml-auto flex items-center gap-5">
        <Link
          {...bookLink(lang)}
          className="whitespace-nowrap border border-ink/40 px-[14px] py-[5px] text-[13px] uppercase tracking-[0.15em] transition-colors duration-300 hover:bg-ink hover:text-background"
        >
          {dict.book_short}
        </Link>
        <LangSwitch lang={lang} />
      </div>
    </div>
    </>
  )
}

/**
 * Floating WhatsApp contact, bottom right. A paper square with a hairline glyph; on hover it
 * turns ink and the label slides out to the left. It lifts above the bottom bar when the bar shows.
 */
function WhatsAppButton({ href, label, raised }: { href: string; label: string; raised: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={cn(
        "group fixed right-gutter z-50 flex h-12 items-center border border-ink/50 bg-background/90 text-ink backdrop-blur-sm transition-[bottom,background-color,color,border-color] duration-500 ease-[var(--ease-out-power3)] hover:border-ink hover:bg-ink hover:text-background",
        raised ? "bottom-[64px]" : "bottom-5",
      )}
    >
      <span className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-500 ease-[var(--ease-out-power3)] group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr]">
        <span className="overflow-hidden whitespace-nowrap text-label uppercase">
          <span className="pl-5 pr-1">{label}</span>
        </span>
      </span>
      <span className="flex h-12 w-12 items-center justify-center">
        <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden>
          <path d="M3.5 20.5l1.2-4.3A8.6 8.6 0 1 1 8 19.4l-4.5 1.1z" strokeLinejoin="round" />
          <path d="M9 8.2c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.3 0 .5-.1.7l-.5.6c-.1.1-.2.3 0 .6.6 1.1 1.5 2 2.7 2.6.3.1.5.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .9-.6 1.6-1.4 1.7-.7.1-1.6 0-3.1-.7-1.9-.9-3.3-2.6-3.9-3.9-.5-1-.6-2.2-.1-3z" />
        </svg>
      </span>
    </a>
  )
}
