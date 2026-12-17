import type { MetadataRoute } from 'next'
import { getRooms } from '@/lib/content'
import { i18n } from '@/i18n-config'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://satocavehotel.com'
  const routes = ['', '/rooms', '/activities']
  const pages = await Promise.all(
    i18n.locales.map(async (lang) => {
      const rooms = await getRooms(lang)
      return [
        ...routes.map((route) => ({
          url: `${base}/${lang}${route}`,
          lastModified: new Date(),
          changeFrequency: (route === '' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
          priority: route === '' ? 1.0 : route === '/rooms' ? 0.9 : 0.8,
        })),
        ...rooms.map((room) => ({
          url: `${base}/${lang}/rooms/${room.id}`,
          lastModified: new Date(),
          changeFrequency: 'monthly' as const,
          priority: 0.8,
        })),
      ]
    }),
  )
  return pages.flat()
}
