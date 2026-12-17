import Link from "next/link"
import { RevealText } from "@/components/motion/reveal-text"
import { RollText } from "@/components/motion/roll-text"

type Dict = { intro_title: string; intro_sub: string; side_note: string; our_rooms: string }

export function IntroBlock({ dict, text, lang }: { dict: Dict; text: string; lang: string }) {
  return (
    <section id="about" className="relative grid gap-12 px-gutter py-section text-ink md:grid-cols-[5fr_6fr] md:gap-[6vw]">
      <div>
        <RevealText as="h2" className="font-display text-h1" text={dict.intro_title} />
        <p className="mt-5 max-w-[26ch] text-body-lg font-light text-ink-soft">{dict.intro_sub}</p>
      </div>

      <div className="md:pr-[4vw]">
        <RevealText as="p" by="line" className="text-body-lg font-light leading-[1.7]" text={text} />
        <Link
          href={`/${lang}/rooms`}
          className="mt-10 inline-block border border-ink px-[22px] py-[11px] text-label uppercase transition-colors duration-300 hover:bg-ink hover:text-background"
        >
          <RollText>{dict.our_rooms}</RollText>
        </Link>
      </div>

      {/* Vertical side note */}
      <p
        aria-hidden
        className="absolute right-gutter top-section hidden text-label uppercase tracking-[0.6em] text-ink-soft [writing-mode:vertical-rl] md:block"
      >
        {dict.side_note}
      </p>
    </section>
  )
}
