import Link from "next/link"
import { VideoRotator, type Clip } from "@/components/home/video-rotator"
import { RevealText } from "@/components/motion/reveal-text"
import { RollText } from "@/components/motion/roll-text"

type Dict = { cta_eyebrow: string; cta_title: string; explore: string }

// Add a clip here to put it in the rotation.
const CLIPS: Clip[] = [
  { src: "/videos/compressed/hot-air-balloon.mp4", poster: "/images/home/hot-air-balloon-poster.jpg" },
  { src: "/videos/compressed/horse.mp4", poster: "/images/home/horse-poster.jpg" },
]

/** Text left, rotating activity videos right (stacked on mobile). */
export function ActivitiesCta({ dict, text, lang }: { dict: Dict; text: string; lang: string }) {
  return (
    <section className="grid items-center gap-12 px-gutter py-section text-ink md:grid-cols-2 md:gap-[6vw]">
      <div className="md:order-2">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-ink md:ml-auto md:h-[80svh] md:w-auto">
          <VideoRotator clips={CLIPS} />
        </div>
      </div>
      <div>
        <p className="text-label uppercase text-ink-soft">{dict.cta_eyebrow}</p>
        <RevealText as="h2" className="mt-4 font-display text-h1" text={dict.cta_title} />
        <RevealText as="p" by="line" className="mt-6 max-w-[42ch] text-body-lg font-light leading-[1.7] text-ink-soft" text={text} />
        <Link
          href={`/${lang}/activities`}
          className="mt-10 inline-block border border-ink px-[22px] py-[11px] text-label uppercase transition-colors duration-300 hover:bg-ink hover:text-background"
        >
          <RollText>{dict.explore}</RollText>
        </Link>
      </div>
    </section>
  )
}
