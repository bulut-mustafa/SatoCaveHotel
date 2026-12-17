"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

type Labels = { prev: string; next: string }

/**
 * Photo slider inside a room card: a strip that glides with an expo ease. Arrows on hover
 * (always on touch), swipe on touch screens. Only the current photo and its neighbours load.
 */
export function CardPhotos({ images, href, sizes, priority, labels }: { images: string[]; href: string; sizes: string; priority: boolean; labels: Labels }) {
  const [i, setI] = useState(0)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const n = images.length
  const go = (d: number) => setI((v) => (v + d + n) % n)

  if (n === 0) return <div className="aspect-[3/2] bg-bg-alt" />

  const arrow =
    "pointer-events-auto flex h-10 w-10 items-center justify-center border border-on-photo/60 bg-ink/20 text-on-photo backdrop-blur-[2px] transition-[opacity,background-color] duration-300 hover:bg-ink/40 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/photos:opacity-100 focus-visible:opacity-100"

  return (
    <div
      className="group/photos relative aspect-[3/2] overflow-hidden bg-bg-alt"
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        const s = touch.current
        touch.current = null
        if (!s || n < 2) return
        const dx = e.changedTouches[0].clientX - s.x
        const dy = e.changedTouches[0].clientY - s.y
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          e.stopPropagation() // keep the outer rooms slider still
          go(dx < 0 ? 1 : -1)
        }
      }}
    >
      <Link href={href} tabIndex={-1} aria-hidden className="absolute inset-0 block">
        <div
          className="flex h-full transition-transform duration-[1100ms] ease-[var(--ease-out-expo)]"
          style={{ transform: `translateX(${-i * 100}%)` }}
        >
          {images.map((src, k) => {
            const near = Math.abs(k - i) <= 1 || (i === 0 && k === n - 1) || (i === n - 1 && k === 0)
            return (
              <div key={`${src}-${k}`} className="relative h-full w-full shrink-0">
                {near || k < i ? (
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes={sizes}
                    priority={priority && k === 0}
                    loading={near ? "eager" : "lazy"}
                    className="object-cover"
                  />
                ) : null}
              </div>
            )
          })}
        </div>
      </Link>

      {n > 1 && (
        <>
          <div className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
            <button type="button" className={arrow} onClick={() => go(-1)} aria-label={labels.prev}>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.25} />
            </button>
            <button type="button" className={arrow} onClick={() => go(1)} aria-label={labels.next}>
              <ArrowRight className="h-4 w-4" strokeWidth={1.25} />
            </button>
          </div>
          <div className="pointer-events-none absolute bottom-3 left-3 flex gap-1.5 transition-opacity duration-300 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/photos:opacity-100" aria-hidden>
            {images.map((_, k) => (
              <span key={k} className={cn("h-px w-5 bg-on-photo/45 transition-colors duration-500", k === i && "bg-on-photo")} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
