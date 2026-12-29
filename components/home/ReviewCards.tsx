import { Star } from "lucide-react";
import type { Review } from "@/lib/types";
import { commonText } from "@/lib/text";

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={commonText.reviewRatingAria(rating)}>
      {Array.from({ length: 5 }, (_, i) => {
        const filled = i < rating;
        return (
          <Star
            key={i}
            size={16}
            className={filled ? "fill-accent-400 text-accent-400" : "text-slate-300"}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

function initial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "?";
}

const avatarTones = [
  "bg-brand-100 text-brand-900",
  "bg-amber-100 text-amber-800",
  "bg-green-100 text-green-800",
  "bg-sky-100 text-sky-800",
  "bg-rose-100 text-rose-800",
];

export function ReviewCard({ review, index }: { review: Review; index: number }) {
  const tone = avatarTones[index % avatarTones.length];

  return (
    <article className="card flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-4">
        <span
          aria-hidden="true"
          className="font-display text-5xl leading-none text-accent-400/60"
        >
          “
        </span>
        <Stars rating={review.rating} />
      </div>

      <p className="mt-4 flex-1 text-sm leading-relaxed text-muted sm:text-base">
        {review.text}
      </p>

      <div className="mt-6 flex items-center gap-3 border-t border-line pt-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display font-semibold ${tone}`}
          aria-hidden="true"
        >
          {initial(review.name)}
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{review.name}</p>
          {review.role && (
            <p className="truncate text-sm text-muted">{review.role}</p>
          )}
        </div>
      </div>
    </article>
  );
}

type ReviewCardsProps = {
  reviews: Review[];
};

export default function ReviewCards({ reviews }: ReviewCardsProps) {
  return (
    <>
      {/* Mobile: horizontal snap scroll */}
      <div className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:hidden">
        {reviews.map((review, index) => (
          <div
            key={review._id}
            className="w-[85%] max-w-sm shrink-0 snap-start"
          >
            <ReviewCard review={review} index={index} />
          </div>
        ))}
      </div>

      {/* Desktop: grid */}
      <div className="mt-10 hidden gap-6 md:grid md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review, index) => (
          <ReviewCard key={review._id} review={review} index={index} />
        ))}
      </div>
    </>
  );
}
