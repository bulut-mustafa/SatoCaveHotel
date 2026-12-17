export const i18n = {
  defaultLocale: "en",
  locales: ["en", "tr", "es", "ru", "zh"],
} as const

export type Locale = (typeof i18n)["locales"][number]

/** Open Graph locale codes. */
export const OG_LOCALE: Record<Locale, string> = { en: "en_US", tr: "tr_TR", es: "es_ES", ru: "ru_RU", zh: "zh_CN" }

/** hreflang links for a path such as "/rooms" (empty string for home). */
export function languageAlternates(base: string, path: string) {
  return Object.fromEntries(i18n.locales.map((l) => [l, `${base}/${l}${path}`]))
}
