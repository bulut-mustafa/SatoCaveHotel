"use client"

import { useEffect, useState } from "react"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { RevealText } from "@/components/motion/reveal-text"
import { RoomCard, type RoomCardDict } from "@/components/rooms/room-card"
import { cn } from "@/lib/utils"
import type { Room } from "@/lib/rooms-data"

type Dict = RoomCardDict & { slide: string }

/** 2 rooms per view on desktop, 1 on mobile, dot pagination. */
export function RoomsSlider({ title, note, rooms, dict, lang, priority = false }: { title: string; note?: string; rooms: Room[]; dict: Dict; lang: string; priority?: boolean }) {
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
      <RevealText as="h2" className={note ? "font-display text-h2" : "mb-12 font-display text-h2"} text={title} />
      {note && <p className="mb-12 mt-4 max-w-[46ch] text-body-lg font-light text-ink-soft">{note}</p>}

      <Carousel setApi={setApi} opts={{ align: "start", watchDrag: (_, evt) => !(evt.target as Element | null)?.closest?.("[data-photos]") }}>
        <CarouselContent className="-ml-5">
          {rooms.map((room, i) => (
            <CarouselItem key={room.id} className="pl-5 md:basis-1/2">
              <RoomCard room={room} dict={dict} lang={lang} priority={priority && i === 0} sizes="(min-width: 768px) 47vw, 94vw" />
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
