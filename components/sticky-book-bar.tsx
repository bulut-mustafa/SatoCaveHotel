"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MessageCircle } from "lucide-react"
import { LangSwitch } from "@/components/lang-switch"
import { cn } from "@/lib/utils"

const WHATSAPP_PHONE = "905451057999"
const WHATSAPP_TEXT: Record<string, string> = {
  en: "Hello! I would like to ask about room availability.",
  tr: "Merhaba! Oda müsaitliği hakkında bilgi almak istiyorum.",
}

export function StickyBookBar({ lang, dict }: { lang: string; dict: { book_short: string; whatsapp: string; location: string } }) {
  const pathname = usePathname() || ""
  const onReserve = /\/reserve(\/|$)/.test(pathname)
  const [pastHero, setPastHero] = useState(false)
  const [footerInView, setFooterInView] = useState(false)
  const whatsapp = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(WHATSAPP_TEXT[lang] ?? WHATSAPP_TEXT.en)}`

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

  // Booking pages: no bar, but keep a quiet WhatsApp button for questions.
  if (onReserve) {
    return (
      <a
        href={whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={dict.whatsapp}
        className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center border border-ink bg-background text-ink transition-colors hover:bg-ink hover:text-background"
      >
        <MessageCircle className="h-4 w-4" strokeWidth={1.25} />
      </a>
    )
  }

  const visible = pastHero && !footerInView
  return (
    <div
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-background/95 px-gutter py-2 text-ink backdrop-blur-sm transition-[transform,opacity] duration-500 ease-[var(--ease-out-power3)]",
        visible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
      )}
    >
      <span className="hidden text-[12px] tracking-[0.08em] text-ink-soft md:block">Şato Cave Hotel · {dict.location}</span>
      <div className="ml-auto flex items-center gap-5">
        <Link
          href={`/${lang}/reserve`}
          className="whitespace-nowrap border border-ink/40 px-[14px] py-[5px] text-[13px] uppercase tracking-[0.15em] transition-colors duration-300 hover:bg-ink hover:text-background"
        >
          {dict.book_short}
        </Link>
        <LangSwitch lang={lang} />
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={dict.whatsapp} className="p-1 text-ink-soft hover:text-ink">
          <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.25} />
        </a>
      </div>
    </div>
  )
}
