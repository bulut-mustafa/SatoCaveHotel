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
      : "Şato Cave Hotel | Göreme, Kapadokya'da Otantik Mağara Oteli",
    description: lang === 'en'
      ? 'Experience authentic cave living at Sato Cave Hotel in Göreme, Cappadocia. Cave rooms from $100/night, hot air balloon views, panoramic terrace breakfast.'
      : "Göreme, Kapadokya'da Şato Cave Hotel'de otantik mağara yaşamını deneyimleyin. Gecelik 100$'dan başlayan mağara odaları, sıcak hava balonu manzarası.",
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

  return (
    <main>
      <Header dict={dict.header} lang={lang} />
      <Hero dict={dict.home} />
      <IntroBlock dict={dict.home} text={dict.about.description} lang={lang} />
      <RoomsSlider rooms={rooms} dict={dict.home} lang={lang} />
      <ActivitiesCta dict={dict.home} text={dict.activities.description} lang={lang} />
      <ReviewsSection dict={dict.home} />
      <Footer dict={dict.footer} lang={lang} contact={contact} />
    </main>
  )
}
