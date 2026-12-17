import type { Metadata } from 'next'
import { getDictionary } from "@/lib/dictionary"
import { getRooms, getContact } from "@/lib/content"
import type { Locale } from "@/i18n-config"

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://satocavehotel.com'
  return {
    title: lang === 'en'
      ? 'Sato Cave Hotel | Authentic Cave Hotel in Göreme, Cappadocia'
      : "Sato Cave Hotel | Göreme, Kapadokya'da Otantik Mağara Oteli",
    description: lang === 'en'
      ? 'Experience authentic cave living at Sato Cave Hotel in Göreme, Cappadocia. Cave rooms from $100/night, hot air balloon views, panoramic terrace breakfast.'
      : "Göreme, Kapadokya'da Sato Cave Hotel'de otantik mağara yaşamını deneyimleyin. Gecelik 100$'dan başlayan mağara odaları, sıcak hava balonu manzarası.",
    alternates: {
      canonical: `${base}/${lang}`,
      languages: { en: `${base}/en`, tr: `${base}/tr` },
    },
    openGraph: { url: `${base}/${lang}` },
  }
}
import { Header } from "@/components/header"
import { Hero } from "@/components/home/hero"
import { IntroBlock } from "@/components/home/intro-block"
import { RoomsSlider } from "@/components/home/rooms-slider"
import { Collage } from "@/components/home/collage"
import { Vision } from "@/components/home/vision"
import { CurvedLine } from "@/components/home/curved-line"
import { ActivitiesCta } from "@/components/home/activities-cta"
import { ReviewsSection } from "@/components/reviews-section"
import { Footer } from "@/components/footer"

export default async function HomePage({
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

  // Detail photos: a second photo from each room, mixed with house photos. shortcut: placeholders until real detail shots exist.
  const pick = (i: number, n: number) => rooms[i % rooms.length]?.images[n] ?? rooms[i % rooms.length]?.image
  const collage = [pick(0, 2), "/images/breakfast/window-balloons.jpg", pick(2, 1), "/images/breakfast/table-top.jpg", pick(4, 3), "/images/breakfast/table-window.jpg", pick(6, 1)].filter(Boolean) as string[]
  // Panel photos; the first one is also the frame that opens to full screen.
  const panels = ["https://4iorsoaoffjfsha6.public.blob.vercel-storage.com/rooms/moon-cave/room-6-2.jpg", "https://4iorsoaoffjfsha6.public.blob.vercel-storage.com/rooms/almond-cave-bathtub/room-8-12.jpg", "https://4iorsoaoffjfsha6.public.blob.vercel-storage.com/rooms/black-stone-room-bathtub/room-5-4.jpg", "/images/breakfast/couple-window.jpg"].filter(Boolean) as string[]

  return (
    <main>
      <Header dict={dict.header} lang={lang} />
      <Hero dict={dict.home} />
      <IntroBlock dict={dict.home} text={dict.about.description} lang={lang} />
      <RoomsSlider title={dict.home.rooms_title} note={dict.home.rooms_note} rooms={rooms} dict={dict.home} lang={lang} />
      <Collage title={dict.home.collage_title} photos={collage} />
      <Vision label={dict.home.vision_label} panels={dict.home.panels} images={panels} cta={dict.home.explore_rooms} lang={lang} />
      <CurvedLine text={dict.home.curved} />
      <ActivitiesCta dict={dict.home} text={dict.activities.description} lang={lang} />
      <ReviewsSection dict={dict.home} />
      <Footer dict={dict.footer} lang={lang} contact={contact} />
    </main>
  )
}
