// Online booking was hidden on purpose (commit eded87c). While it is off, every BOOK link opens WhatsApp.
// Set to true to send BOOK links back to /[lang]/reserve.
export const BOOKING_ENABLED = false

export const WHATSAPP_PHONE = "905465008775" // +90 546 500 87 75
const WHATSAPP_TEXT: Record<string, string> = {
  en: "Hello! I would like to ask about room availability.",
  tr: "Merhaba! Oda müsaitliği hakkında bilgi almak istiyorum.",
}

export function whatsappHref(lang: string, room?: string) {
  const text = (WHATSAPP_TEXT[lang] ?? WHATSAPP_TEXT.en) + (room ? ` (${room})` : "")
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`
}

/** Props for a BOOK link: spread onto <Link> or <a>. */
export function bookLink(lang: string, room?: { id: string; name: string }) {
  if (BOOKING_ENABLED) return { href: `/${lang}/reserve${room ? `/${room.id}` : ""}` }
  return { href: whatsappHref(lang, room?.name), target: "_blank", rel: "noopener noreferrer" }
}
