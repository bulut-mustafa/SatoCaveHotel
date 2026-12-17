"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { i18n } from "@/i18n-config"
import { cn } from "@/lib/utils"

/** "EN | TR | ES | RU | ZH" — the current language is underlined; links keep the current page. */
export function LangSwitch({ lang, className }: { lang: string; className?: string }) {
  const pathname = usePathname() || `/${lang}`
  const rest = pathname.replace(new RegExp(`^/(${i18n.locales.join("|")})(?=/|$)`), "")
  return (
    <div className={cn("flex items-center gap-2 text-[12px] tracking-[0.15em]", className)}>
      {i18n.locales.map((l, i) => (
        <span key={l} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden className="text-ink-soft/50">|</span>}
          <Link
            href={`/${l}${rest}`}
            hrefLang={l}
            aria-current={l === lang ? "true" : undefined}
            className={cn(
              "uppercase underline-offset-[6px] transition-colors",
              l === lang ? "underline decoration-1" : "text-ink-soft hover:text-ink",
            )}
          >
            {l}
          </Link>
        </span>
      ))}
    </div>
  )
}
