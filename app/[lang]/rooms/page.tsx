import type { Metadata } from 'next'
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { getDictionary } from "@/lib/dictionary"
import { getRooms, getContact } from "@/lib/content"
import { languageAlternates, type Locale } from "@/i18n-config"
import { RoomCard } from "@/components/rooms/room-card"
import { RevealText } from "@/components/motion/reveal-text"

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://satocavehotel.com'
  const dict = await getDictionary(lang)
  return {
    title: dict.meta.rooms_title,
    description: dict.meta.rooms_description,
    alternates: {
      canonical: `${base}/${lang}/rooms`,
      languages: languageAlternates(base, "/rooms"),
    },
    openGraph: { url: `${base}/${lang}/rooms` },
  }
}

export default async function RoomsPage({
  params,
}: {
  params: Promise<{ lang: Locale }>
}) {
  const { lang } = await params
  const [dict, rooms, contact] = await Promise.all([
    getDictionary(lang),
    getRooms(lang),
    getContact(),
  ])

  return (
    <main>
      <Header dict={dict.header} lang={lang} />

      <section className="grid gap-8 px-gutter pb-16 pt-[calc(75px+8vw)] text-ink md:grid-cols-[5fr_6fr] md:gap-[6vw]">
        <div>
          <p className="text-label uppercase text-ink-soft">{dict.rooms_page.eyebrow}</p>
          <RevealText as="h1" className="mt-4 font-display text-h1" text={dict.rooms_page.title} />
        </div>
        <RevealText as="p" by="line" className="self-end text-body-lg font-light leading-[1.7] text-ink-soft" text={dict.rooms_page.description} />
      </section>

      <section className="grid gap-x-5 gap-y-20 px-gutter pb-section md:grid-cols-2">
        {rooms.map((room, i) => (
          <RoomCard key={room.id} room={room} dict={dict.home} lang={lang} priority={i < 2} sizes="(min-width: 768px) 47vw, 94vw" />
        ))}
      </section>

      <Footer dict={dict.footer} lang={lang} contact={contact} />
    </main>
  )
}
