"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { RevealText } from "@/components/motion/reveal-text"
import { RollText } from "@/components/motion/roll-text"
import { bookLink } from "@/lib/booking"
import { cn } from "@/lib/utils"
import type { Room } from "@/lib/rooms-data"

type Dict = {
  rooms_title: string
  types: Record<Room["type"], string>
  guests: string
  check_availability: string
  see_more: string
  slide: string
}

/** 2 rooms per view on desktop, 1 on mobile, dot pagination. */
export function RoomsSlider({ rooms, dict, lang }: { rooms: Room[]; dict: Dict; lang: string }) {
  const [api, setApi] = useState<CarouselApi>()
  const [snaps, setSnaps] = useState<number[]>([])
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!api) return
    const sync = () => {
      setSnaps(api.scrollSnapList())
      setCurrent(api.selectedScrollSnap())
    }
    sync()
    api.on("select", sync).on("reInit", sync)
    return () => {
      api.off("select", sync).off("reInit", sync)
    }
  }, [api])

  return (
    <section className="bg-bg-alt px-gutter py-section text-ink">
      <RevealText as="h2" className="mb-12 font-display text-h2" text={dict.rooms_title} />

      <Carousel setApi={setApi} opts={{ align: "start" }}>
        <CarouselContent className="-ml-5">
          {rooms.map((room, i) => (
            <CarouselItem key={room.id} className="pl-5 md:basis-1/2">
              <article>
                <Link href={`/${lang}/rooms/${room.id}`} className="group block overflow-hidden" tabIndex={-1} aria-hidden>
                  <div className="relative aspect-[3/2]">
                    <Image
                      src={room.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 47vw, 94vw"
                      priority={i < 2}
                      className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                    />
                  </div>
                </Link>
                <p className="mt-5 text-label uppercase text-ink-soft">{dict.types[room.type]}</p>
                <h3 className="mt-2 font-display text-h3">{room.name}</h3>
                <p className="mt-2 text-sm font-light text-ink-soft">
                  {[room.size, room.bedType, `${room.capacity} ${dict.guests}`].filter(Boolean).join(" · ")}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-6 text-label uppercase">
                  <Link {...bookLink(lang, room)} className="border border-ink px-[18px] py-[9px] transition-colors duration-300 hover:bg-ink hover:text-background">
                    <RollText>{dict.check_availability}</RollText>
                  </Link>
                  <Link href={`/${lang}/rooms/${room.id}`} className="flex items-center gap-1">
                    <RollText>{dict.see_more}</RollText>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden />
                  </Link>
                </div>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {snaps.length > 1 && (
        <div className="mt-10 flex gap-2">
          {snaps.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => api?.scrollTo(i)}
              aria-label={`${dict.slide} ${i + 1}`}
              aria-current={i === current}
              className="flex h-6 items-center"
            >
              <span className={cn("block h-px w-8 bg-ink/25 transition-colors duration-300", i === current && "bg-ink")} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
