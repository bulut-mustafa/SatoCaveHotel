import Link from "next/link"
import { Globe, Mail, MapPin, Phone } from "lucide-react"
import type { ContactField, ContactInfo } from "@/types/content"
import { getDefaultContact } from "@/lib/default-contact"
import { getDictionary } from "@/lib/dictionary"
import type { Locale } from "@/i18n-config"
import { BrandLogo } from "@/components/brand-logo"
import { RevealText } from "@/components/motion/reveal-text"
import { RollText } from "@/components/motion/roll-text"
import { bookLink } from "@/lib/booking"

const ICONS: Record<ContactField["type"], React.ElementType> = {
  address: MapPin,
  phone: Phone,
  email: Mail,
  social: Globe,
  custom: Globe,
}

function fieldHref(f: ContactField) {
  if (f.type === "phone") return `tel:${f.value.replace(/\s/g, "")}`
  if (f.type === "email") return `mailto:${f.value}`
  return f.href
}

export async function Footer({ dict, lang, contact }: { dict: any; lang: string; contact?: ContactInfo }) {
  const nav = (await getDictionary(lang as Locale)).header
  const c = contact ?? getDefaultContact()
  const info = c.fields.filter((f) => f.type !== "social" && f.type !== "address")
  const social = c.fields.filter((f) => f.type === "social")
  const address = c.fields.find((f) => f.type === "address")

  const explore = [
    { href: `/${lang}`, label: nav.nav_home },
    { href: `/${lang}/rooms`, label: nav.nav_rooms },
    { href: `/${lang}/activities`, label: nav.nav_activities },
    { ...bookLink(lang), label: dict.book },
  ]

  return (
    <footer id="site-footer" className="bg-background px-gutter pb-12 pt-section text-ink">
      {/* Logo + contact row */}
      <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
        <Link href={`/${lang}`} aria-label="Şato Cave Hotel" className="self-start">
          <BrandLogo className="h-28 w-auto" />
        </Link>
        <ul className="flex flex-wrap gap-x-7 gap-y-3 text-label uppercase">
          {info.map((f) => {
            const Icon = ICONS[f.type]
            const href = fieldHref(f)
            const body = (
              <>
                <Icon aria-hidden className="h-3.5 w-3.5 shrink-0" strokeWidth={1.25} />
                <span>{f.value}</span>
              </>
            )
            return (
              <li key={f.id}>
                {href ? (
                  <a href={href} className="flex items-center gap-2 hover:text-ink-soft">
                    {body}
                  </a>
                ) : (
                  <span className="flex items-center gap-2">{body}</span>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      {/* Address band */}
      <div className="mt-14 border-y border-line py-10 text-center">
        {address ? (
          <a href={address.href} target="_blank" rel="noopener noreferrer" className="font-display text-h3 hover:text-ink-soft">
            {address.value}
          </a>
        ) : (
          <p className="font-display text-h3">{dict.location}</p>
        )}
        <p className="mt-3 text-sm font-light text-ink-soft">{dict.tagline}</p>
      </div>

      {/* Columns */}
      <div className="mt-14 grid grid-cols-2 gap-10 lg:grid-cols-4">
        <div>
          <RevealText as="h3" by="line" className="font-display text-[1.5rem]" text={dict.explore} />
          <ul className="mt-4 space-y-1.5 text-sm font-light">
            {explore.map(({ label, ...link }) => (
              <li key={link.href}>
                <Link {...link}>
                  <RollText>{label}</RollText>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <RevealText as="h3" by="line" className="font-display text-[1.5rem]" text={dict.contact} />
          <ul className="mt-4 space-y-1.5 text-sm font-light">
            {info.map((f) => (
              <li key={f.id}>
                <a href={fieldHref(f)}>{f.value}</a>
              </li>
            ))}
          </ul>
        </div>
        {social.length > 0 && (
          <div>
            <RevealText as="h3" by="line" className="font-display text-[1.5rem]" text={dict.social} />
            <ul className="mt-4 space-y-1.5 text-sm font-light">
              {social.map((f) => (
                <li key={f.id}>
                  <a href={f.href || f.value} target="_blank" rel="noopener noreferrer">
                    <RollText>{f.label}</RollText>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Closing line */}
      <p className="mt-24 flex items-center justify-center gap-5 text-center font-display text-[clamp(1.75rem,3vw,2.75rem)]">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
        {dict.closing}
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      </p>
      <p className="mt-6 text-center text-xs font-light text-ink-soft">
        © {new Date().getFullYear()} {dict.rights}
      </p>
    </footer>
  )
}
