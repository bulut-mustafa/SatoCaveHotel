import { RevealText } from "@/components/motion/reveal-text"
import { RollText } from "@/components/motion/roll-text"

interface Review {
  name: string
  location: string
  rating: number
  date: string
  text: string
}

interface GoogleReview {
  author_name: string
  rating: number
  relative_time_description: string
  text: string
  profile_photo_url: string
}

const PLACE_ID =
  process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID || process.env.GOOGLE_PLACE_ID

const reviewUrl = PLACE_ID
  ? `https://search.google.com/local/writereview?placeid=${PLACE_ID}`
  : "#"

async function getGoogleReviews(): Promise<Review[]> {
  const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY || process.env.GOOGLE_API_KEY
  const PLACE_ID = process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID || process.env.GOOGLE_PLACE_ID

  if (!API_KEY || !PLACE_ID) {
    return []
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/place/details/json?place_id=${PLACE_ID}&fields=reviews&key=${API_KEY}`,
      { next: { revalidate: 86400 } }
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch reviews: ${response.statusText}`)
    }

    const data = await response.json()

    if (data.status !== "OK" || !data.result || !data.result.reviews) {
      return []
    }

    return data.result.reviews
      .filter((review: GoogleReview) => review.rating >= 4)
      .map((review: GoogleReview) => ({
        name: review.author_name,
        location: "Google Review",
        rating: review.rating,
        date: review.relative_time_description,
        text: review.text,
      }))
  } catch (error) {
    return []
  }
}

type Dict = { reviews_title: string; reviews_more: string }

/** Real Google reviews only (spec D3). Renders nothing when there are none. */
export async function ReviewsSection({ dict }: { dict: Dict }) {
  const reviews = await getGoogleReviews()
  if (reviews.length === 0) return null

  return (
    <section id="reviews" className="py-section text-ink">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-gutter">
        <RevealText as="h2" className="font-display text-h2" text={dict.reviews_title} />
        {PLACE_ID && (
          <a href={reviewUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 text-label uppercase">
            <RollText>{dict.reviews_more}</RollText>
          </a>
        )}
      </div>

      <ul className="mt-12 flex snap-x snap-mandatory scroll-px-gutter gap-5 overflow-x-auto px-gutter pb-4 [scrollbar-width:none]" data-lenis-prevent-wheel>
        {reviews.map((r, i) => (
          <li key={i} className="flex w-[85vw] shrink-0 snap-start flex-col border-t border-ink/30 pt-6 sm:w-[60vw] lg:w-[38vw]">
            <p className="text-rose" role="img" aria-label={`${r.rating} / 5`}>
              {"★".repeat(r.rating)}
            </p>
            <blockquote className="mt-4 line-clamp-[8] font-display text-[1.25rem] leading-[1.45]">{r.text}</blockquote>
            <p className="mt-auto pt-6 text-label uppercase text-ink-soft">
              {r.name} · {r.date}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
