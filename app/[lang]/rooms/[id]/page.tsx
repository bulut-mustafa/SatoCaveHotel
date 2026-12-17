import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RevealText } from "@/components/motion/reveal-text"
import { RollText } from "@/components/motion/roll-text"
import { RoomGallery } from "@/components/rooms/room-gallery"
import { RoomsSlider } from "@/components/home/rooms-slider"
import { getDictionary } from "@/lib/dictionary"
import { getRooms, getContact } from "@/lib/content"
import { bookLink } from "@/lib/booking"
import type { Locale } from "@/i18n-config"

type Params = { params: Promise<{ lang: Locale; id: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang, id } = await params
  const room = (await getRooms(lang)).find((r) => r.id === id)
  if (!room) return {}
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://satocavehotel.com"
  return {
    title: room.name,
    description: room.tagline || room.description.slice(0, 155),
    alternates: {
      canonical: `${base}/${lang}/rooms/${id}`,
      languages: { en: `${base}/en/rooms/${id}`, tr: `${base}/tr/rooms/${id}` },
    },
    openGraph: { type: "website", title: room.name, url: `${base}/${lang}/rooms/${id}`, images: room.image ? [room.image] : undefined },
  }
}

export default async function RoomPage({ params }: Params) {
  const { lang, id } = await params
  const [dict, rooms, contact] = await Promise.all([getDictionary(lang), getRooms(lang), getContact()])
  const room = rooms.find((r) => r.id === id)
  if (!room) notFound()

  const t = dict.rooms_page
  const gallery = [...new Set(room.images)].filter((src) => src && src !== room.image)
  const specs = [
    [t.size, room.size],
    [t.bed, room.bedType],
    [t.guests, String(room.capacity)],
    [t.from, `€${room.price} / ${t.night}`],
  ].filter(([, v]) => v)
  const lists = [
    [t.highlights, room.highlights],
    [t.amenities, room.amenities],
  ] as const

  return (
    <main>
      <Header dict={dict.header} lang={lang} />

      <section className="px-gutter pt-[calc(75px+6vw)] text-ink">
        <p className="text-label uppercase text-ink-soft">
          <Link href={`/${lang}/rooms`}>
            <RollText>{t.all_rooms}</RollText>
          </Link>
          <span className="mx-3" aria-hidden>/</span>
          {dict.home.types[room.type]}
        </p>
        <RevealText as="h1" className="mt-5 max-w-[18ch] font-display text-h1" text={room.name} />
      </section>

      <div className="relative mx-gutter mt-12 aspect-[4/5] overflow-hidden bg-bg-alt md:aspect-[21/9]">
        {room.image && <Image src={room.image} alt={room.name} fill priority sizes="94vw" className="object-cover" />}
      </div>

      <section className="grid gap-12 px-gutter py-section text-ink md:grid-cols-[5fr_6fr] md:gap-[6vw]">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 self-start border-t border-line pt-6">
          {specs.map(([k, v]) => (
            <div key={k}>
              <dt className="text-label uppercase text-ink-soft">{k}</dt>
              <dd className="mt-2 font-display text-h3">{v}</dd>
            </div>
          ))}
        </dl>
        <div>
          {room.tagline && <p className="font-display text-h3">{room.tagline}</p>}
          <RevealText as="p" by="line" className="mt-6 text-body-lg font-light leading-[1.7] text-ink-soft" text={room.description} />
          <Link
            {...bookLink(lang, room)}
            className="mt-10 inline-block border border-ink px-[22px] py-[11px] text-label uppercase transition-colors duration-300 hover:bg-ink hover:text-background"
          >
            <RollText>{t.book}</RollText>
          </Link>
        </div>
      </section>

      <RoomGallery images={gallery} name={room.name} dict={t} />

      <section className="px-gutter pb-section text-ink">
        {lists.map(([title, items]) =>
          items.length ? (
            <div key={title} className="grid gap-6 border-t border-line py-10 md:grid-cols-[5fr_6fr] md:gap-[6vw]">
              <h2 className="font-display text-h2">{title}</h2>
              <ul className="grid gap-x-8 gap-y-3 text-sm font-light sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <li key={item} className="border-b border-line pb-3">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
      </section>

      <RoomsSlider title={t.other_rooms} rooms={rooms.filter((r) => r.id !== room.id)} dict={dict.home} lang={lang} />
      <Footer dict={dict.footer} lang={lang} contact={contact} />
    </main>
  )
}
