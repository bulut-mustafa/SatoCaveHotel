import type { Metadata } from 'next'
import { getDictionary } from "@/lib/dictionary"
import { getActivities, getContact } from "@/lib/content"
import type { Locale } from "@/i18n-config"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import Image from "next/image"
import { LazyVideo } from "@/components/motion/lazy-video"
import { RevealText } from "@/components/motion/reveal-text"
import { RollText } from "@/components/motion/roll-text"
import { whatsappHref } from "@/lib/booking"
import { cn } from "@/lib/utils"

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://satocavehotel.com'
  return {
    title: lang === 'en' ? 'Activities & Tours' : 'Aktiviteler',
    description: lang === 'en'
      ? 'Discover Cappadocia activities from Sato Cave Hotel — hot air balloon rides, horseback riding, green tours, underground cities, and more.'
      : "Sato Cave Hotel'den Kapadokya aktivitelerini keşfedin — sıcak hava balonu turları, at binme, yeşil turlar, yeraltı şehirleri ve daha fazlası.",
    alternates: {
      canonical: `${base}/${lang}/activities`,
      languages: { en: `${base}/en/activities`, tr: `${base}/tr/activities` },
    },
    openGraph: { url: `${base}/${lang}/activities` },
  }
}

export default async function ActivitiesPage({
  params,
}: {
  params: Promise<{ lang: Locale }>
}) {
  const { lang } = await params
  const [dict, activities, contact] = await Promise.all([
    getDictionary(lang),
    getActivities(lang),
    getContact(),
  ])

  return (
    <main>
      <Header dict={dict.header} lang={lang} />

      <section className="grid gap-8 px-gutter pb-16 pt-[calc(75px+8vw)] text-ink md:grid-cols-[5fr_6fr] md:gap-[6vw]">
        <div>
          <p className="text-label uppercase text-ink-soft">{dict.home.cta_eyebrow}</p>
          <RevealText as="h1" className="mt-4 font-display text-h1" text={`${dict.activities.title_line_1} ${dict.activities.title_line_2}`} />
        </div>
        <RevealText as="p" by="line" className="self-end text-body-lg font-light leading-[1.7] text-ink-soft" text={dict.activities.description} />
      </section>

      <div className="pb-section">
        {activities.map((a, i) => {
          const still = a.localImage ?? a.image_url
          return (
            <section key={a.id} className="grid items-center gap-10 border-t border-line px-gutter py-16 text-ink md:grid-cols-2 md:gap-[6vw] md:py-24">
              <div className={cn("relative aspect-[4/5] overflow-hidden bg-bg-alt md:aspect-[4/3]", i % 2 === 1 && "md:order-2")}>
                {a.video ? (
                  <LazyVideo src={a.video} poster={a.poster ?? still ?? ""} />
                ) : still ? (
                  <Image src={still} alt="" fill sizes="(min-width: 768px) 47vw, 94vw" className="object-cover" />
                ) : null}
              </div>
              <div>
                <p className="text-label tabular-nums text-ink-soft">{String(i + 1).padStart(2, "0")}</p>
                <RevealText as="h2" className="mt-4 font-display text-h2" text={a.title ?? ""} />
                {a.short_text && <p className="mt-4 font-display text-h3 text-ink-soft">{a.short_text}</p>}
                <RevealText as="p" by="line" className="mt-6 max-w-[48ch] text-body-lg font-light leading-[1.7] text-ink-soft" text={a.description ?? ""} />
                <a
                  href={whatsappHref(lang, a.title ?? "")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-block border border-ink px-[22px] py-[11px] text-label uppercase transition-colors duration-300 hover:bg-ink hover:text-background"
                >
                  <RollText>{dict.activities.ask}</RollText>
                </a>
              </div>
            </section>
          )
        })}
      </div>

      <Footer dict={dict.footer} lang={lang} contact={contact} />
    </main>
  )
}
