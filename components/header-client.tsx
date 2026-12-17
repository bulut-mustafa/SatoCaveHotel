"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import * as Dialog from "@radix-ui/react-dialog"
import { AnimatePresence, motion } from "framer-motion"
import { BrandLogo } from "@/components/brand-logo"
import { LangSwitch } from "@/components/lang-switch"
import { RollText } from "@/components/motion/roll-text"
import { EASE } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { bookLink } from "@/lib/booking"

type NavRoom = { id: string; name: string; image: string }

export function HeaderClient({ dict, lang, rooms }: { dict: any; lang: string; rooms: NavRoom[] }) {
  const [compact, setCompact] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Shrink after 60px; hide while scrolling down, show again on scroll up (Casa Tori header).
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setCompact(y > 60)
      if (y > 60 && y > last + 4) setHidden(true)
      else if (y < last - 4 || y <= 60) setHidden(false)
      last = y
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!megaOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMegaOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [megaOpen])

  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setMegaOpen(true)
  }
  const closeMegaSoon = () => {
    closeTimer.current = setTimeout(() => setMegaOpen(false), 160)
  }

  const roomHref = (id: string) => `/${lang}/rooms/${id}`
  const mobileLinks = [
    { href: `/${lang}`, label: dict.nav_home },
    { href: `/${lang}/rooms`, label: dict.nav_rooms },
    { href: `/${lang}/activities`, label: dict.nav_activities },
    { ...bookLink(lang), label: dict.book_now },
    { href: `/${lang}#site-footer`, label: dict.nav_contact },
  ]

  return (
    <header
      onMouseLeave={closeMegaSoon}
      className={cn(
        "fixed inset-x-0 top-0 z-50 text-ink transition-[transform,background-color] duration-500 ease-[var(--ease-out-power3)]",
        hidden && !megaOpen && "-translate-y-full",
        compact || megaOpen ? "bg-background" : "bg-transparent",
        compact && !megaOpen && "border-b border-line",
      )}
    >
      <div
        className={cn(
          "grid grid-cols-[1fr_auto_1fr] items-center px-gutter transition-[height] duration-500 ease-[var(--ease-out-power3)]",
          compact ? "h-[54px]" : "h-[75px]",
        )}
      >
        {/* Left: desktop nav / mobile burger */}
        <nav aria-label={dict.menu} className="hidden items-center gap-7 text-[14px] font-light leading-none lg:flex [&>*]:inline-flex [&>*]:items-center">
          <button
            type="button"
            aria-expanded={megaOpen}
            aria-controls="mega-rooms"
            onClick={() => setMegaOpen((o) => !o)}
            onMouseEnter={openMega}
            className="gap-1.5"
          >
            <RollText>{dict.nav_rooms}</RollText>
            <span aria-hidden className={cn("inline-block leading-none transition-transform duration-500", megaOpen && "rotate-45")}>
              +
            </span>
          </button>
          <Link href={`/${lang}/activities`} onMouseEnter={closeMegaSoon}>
            <RollText>{dict.nav_activities}</RollText>
          </Link>
          <a href={`/${lang}#site-footer`} onMouseEnter={closeMegaSoon}>
            <RollText>{dict.nav_contact}</RollText>
          </a>
        </nav>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex h-10 w-10 flex-col items-start justify-center gap-[7px] lg:hidden"
          aria-label={dict.menu}
          aria-expanded={mobileOpen}
        >
          <span className="block h-px w-7 bg-current" />
          <span className="block h-px w-5 bg-current" />
        </button>

        {/* Center: logo */}
        <Link href={`/${lang}`} className="flex items-center gap-3" aria-label="Sato Cave Hotel">
          <BrandLogo variant="mark" className={cn("w-auto transition-[height] duration-500", compact ? "h-7" : "h-9")} />
          <span aria-hidden className="whitespace-nowrap font-display text-[22px] leading-none tracking-[0.2em]">
            SATO CAVE
          </span>
        </Link>

        {/* Right: book + language */}
        <div className="flex items-center justify-end gap-6">
          <Link
            {...bookLink(lang)}
            className="hidden border border-ink px-[22px] py-[9px] text-label uppercase transition-colors duration-300 hover:bg-ink hover:text-background sm:inline-block"
          >
            <RollText>{dict.book_now}</RollText>
          </Link>
          <LangSwitch lang={lang} className="hidden lg:flex" />
        </div>
      </div>

      {/* Mega menu: room names left, photo of the hovered room right */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            id="mega-rooms"
            onMouseEnter={openMega}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: EASE.outPower3 }}
            className="hidden grid-cols-2 gap-[3vw] border-b border-line bg-background px-gutter pb-10 pt-4 lg:grid"
          >
            <ul>
              {rooms.map((r, i) => (
                <li key={r.id} className="border-b border-line">
                  <Link
                    href={roomHref(r.id)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setMegaOpen(false)}
                    className={cn(
                      "block py-2.5 font-display text-[clamp(1.75rem,2.5vw,2.5rem)] leading-tight transition-[transform,color] duration-500 ease-[var(--ease-out-expo)]",
                      i === active ? "translate-x-2 text-ink" : "text-ink/70",
                    )}
                  >
                    {r.name}
                  </Link>
                </li>
              ))}
              <li className="pt-5">
                <Link
                  href={`/${lang}/rooms`}
                  onClick={() => setMegaOpen(false)}
                  className="text-label uppercase underline decoration-1 underline-offset-[6px]"
                >
                  <RollText>{dict.all_rooms}</RollText>
                </Link>
              </li>
            </ul>
            <div className="relative aspect-[16/10] self-start overflow-hidden bg-bg-alt">
              {rooms.map((r, i) =>
                r.image ? (
                  <Image
                    key={r.id}
                    src={r.image}
                    alt=""
                    fill
                    sizes="45vw"
                    className={cn(
                      "object-cover transition-opacity duration-700",
                      i === active ? "opacity-100" : "opacity-0",
                    )}
                  />
                ) : null,
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile: full-screen type menu (Radix gives focus trap, Escape, scroll lock) */}
      <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <Dialog.Portal>
          <Dialog.Content
            data-lenis-prevent
            aria-describedby={undefined}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-background px-gutter pb-8 text-ink"
          >
            <div className="flex h-[75px] shrink-0 items-center justify-between">
              <Dialog.Title className="sr-only">{dict.menu}</Dialog.Title>
              <BrandLogo variant="mark" className="h-9 w-auto" />
              <Dialog.Close className="text-label uppercase tracking-[0.15em]">{dict.close}</Dialog.Close>
            </div>
            <nav aria-label={dict.menu} className="mt-6 flex flex-col">
              {mobileLinks.map(({ label, ...link }, i) => (
                <motion.div
                  key={link.href}
                  initial={{ y: 28, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, ease: EASE.outExpo, delay: 0.08 + i * 0.06 }}
                  className="border-b border-line"
                >
                  <Link
                    {...link}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2 font-display text-[clamp(2.25rem,10vw,3.5rem)] leading-[1.15]"
                  >
                    {label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <LangSwitch lang={lang} className="mt-auto pt-10" />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  )
}
