"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"

type Dict = { prev: string; next: string; photo: string }

/** About two photos per view on desktop, square thin arrows, counter. */
export function RoomGallery({ images, name, dict }: { images: string[]; name: string; dict: Dict }) {
  const [api, setApi] = useState<CarouselApi>()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!api) return
    const sync = () => setIndex(api.selectedScrollSnap())
    api.on("select", sync)
    return () => {
      api.off("select", sync)
    }
  }, [api])

  if (images.length === 0) return null
  const arrow = "flex h-11 w-11 items-center justify-center border border-ink/40 transition-colors duration-300 hover:bg-ink hover:text-background disabled:opacity-30"

  return (
    <section className="py-section text-ink">
      <Carousel setApi={setApi} opts={{ align: "start" }} className="pl-gutter">
        <CarouselContent className="-ml-5 mr-gutter">
          {images.map((src, i) => (
            <CarouselItem key={src} className="basis-[85%] pl-5 md:basis-[47%]">
              <div className="relative aspect-[4/3] bg-bg-alt">
                <Image src={src} alt={`${name} · ${dict.photo} ${i + 1}`} fill sizes="(min-width: 768px) 47vw, 85vw" className="object-cover" />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <div className="mt-8 flex items-center gap-3 px-gutter">
        <button type="button" className={arrow} onClick={() => api?.scrollPrev()} disabled={index === 0} aria-label={dict.prev}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.25} />
        </button>
        <button type="button" className={arrow} onClick={() => api?.scrollNext()} disabled={index >= images.length - 1} aria-label={dict.next}>
          <ArrowRight className="h-4 w-4" strokeWidth={1.25} />
        </button>
        <span className="ml-3 text-label tabular-nums text-ink-soft" aria-live="polite">
          {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
      </div>
    </section>
  )
}
