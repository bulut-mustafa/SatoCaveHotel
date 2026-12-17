import { getRooms } from "@/lib/content"
import type { Locale } from "@/i18n-config"
import { HeaderClient } from "./header-client"

// Server wrapper: the "Rooms +" mega menu needs the room list.
export async function Header({ dict, lang }: { dict: any; lang: string }) {
  const rooms = await getRooms(lang as Locale)
  return (
    <HeaderClient dict={dict} lang={lang} rooms={rooms.map((r) => ({ id: r.id, name: r.name, image: r.image }))} />
  )
}
