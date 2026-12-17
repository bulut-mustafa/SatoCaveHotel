import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { RollText } from "@/components/motion/roll-text"
import { bookLink } from "@/lib/booking"
import type { Room } from "@/lib/rooms-data"

export type RoomCardDict = {
  types: Record<Room["type"], string>
  guests: string
  check_availability: string
  see_more: string
}

/** Photo 3:2, type, name, specs, two actions. Used by the home slider, the rooms list and "other rooms". */
export function RoomCard({ room, dict, lang, priority = false, sizes }: { room: Room; dict: RoomCardDict; lang: string; priority?: boolean; sizes: string }) {
  const href = `/${lang}/rooms/${room.id}`
  return (
    <article className="text-ink">
      <Link href={href} className="group block overflow-hidden" tabIndex={-1} aria-hidden>
        <div className="relative aspect-[3/2] bg-bg-alt">
          {room.image && <Image
            src={room.image}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
          />}
        </div>
      </Link>
      <p className="mt-5 text-label uppercase text-ink-soft">{dict.types[room.type]}</p>
      <h3 className="mt-2 font-display text-h3">
        <Link href={href}>{room.name}</Link>
      </h3>
      <p className="mt-2 text-sm font-light text-ink-soft">
        {[room.size, room.bedType, `${room.capacity} ${dict.guests}`].filter(Boolean).join(" · ")}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-6 text-label uppercase">
        <Link {...bookLink(lang, room)} className="border border-ink px-[18px] py-[9px] transition-colors duration-300 hover:bg-ink hover:text-background">
          <RollText>{dict.check_availability}</RollText>
        </Link>
        <Link href={href} className="flex items-center gap-1">
          <RollText>{dict.see_more}</RollText>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden />
        </Link>
      </div>
    </article>
  )
}
