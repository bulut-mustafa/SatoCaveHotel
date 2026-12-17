import type { Metadata } from 'next'
import { Figtree, Forum } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import Script from 'next/script'
import '../globals.css'
import { StickyBookBar } from '@/components/sticky-book-bar'
import { getDictionary } from '@/lib/dictionary'
import { OG_LOCALE, type Locale } from '@/i18n-config'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
import { IntroLoader } from '@/components/intro/intro-loader'
import { INTRO_HEAD_SCRIPT } from '@/components/intro/use-intro'
const figtree = Figtree({ subsets: ['latin', 'latin-ext'], weight: ['300', '400', '500', '600'], variable: '--font-figtree', display: 'swap' })
const forum = Forum({ subsets: ['latin', 'latin-ext', 'cyrillic'], weight: '400', variable: '--font-forum', display: 'swap' })

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  "name": "Sato Cave Hotel",
  "url": "https://satocavehotel.com",
  "telephone": "+90 546 500 87 75",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Orta Mah, Konak Sk. No:9",
    "addressLocality": "Göreme",
    "addressRegion": "Nevşehir",
    "postalCode": "50180",
    "addressCountry": "TR"
  },
  "image": "https://satocavehotel.com/images/cappadocia-hero-1.webp",
  "priceRange": "$100–$180"
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://satocavehotel.com'
  const dict = await getDictionary(lang as Locale)
  return {
    metadataBase: new URL(base),
    title: {
      default: dict.meta.site_title,
      template: '%s | Sato Cave Hotel',
    },
    description: dict.meta.site_description,
    openGraph: {
      type: 'website',
      siteName: 'Sato Cave Hotel',
      locale: OG_LOCALE[lang as Locale] ?? 'en_US',
      images: [{ url: '/images/cappadocia-hero-1.webp', width: 1920, height: 1080, alt: 'Sato Cave Hotel panoramic view' }],
    },
    twitter: { card: 'summary_large_image', images: ['/images/cappadocia-hero-1.webp'] },
  }
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ lang: string }>
}>) {
  const { lang } = await params
  const dict = await getDictionary(lang as Locale)
  return (
    <html lang={lang} className={`${figtree.variable} ${forum.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <Script id="intro-gate" strategy="beforeInteractive">{INTRO_HEAD_SCRIPT}</Script>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {/* Without JS, reveal text must still be readable */}
        <noscript><style>{'[data-reveal] *{transform:none!important;opacity:1!important}.intro{display:none!important}html{overflow:auto!important}'}</style></noscript>
        <IntroLoader />
        <SmoothScroll />
        {children}
        <StickyBookBar lang={lang} dict={dict.footer} />
        <Analytics />
      </body>
    </html>
  )
}
