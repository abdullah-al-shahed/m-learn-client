"use client";

import { Star } from "lucide-react";

type StarRatingProps = {
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  label?: string;
};

export default function StarRating({
  value,
  onChange,
  max = 5,
  label = "Rating",
}: StarRatingProps) {
  const editable = typeof onChange === "function";
  const stars = Array.from({ length: max }, (_, index) => index + 1);

  return (
    <div>
      <p className="mb-1.5 block text-sm font-medium text-ink">{label}</p>
      <div className="flex items-center gap-1" aria-label={`${value} out of ${max} stars`}>
        {stars.map((star) => {
          const filled = star <= value;
          if (!editable) {
            return (
              <Star
                key={star}
                size={20}
                className={filled ? "fill-accent-400 text-accent-400" : "text-slate-300"}
                aria-hidden="true"
              />
            );
          }
          return (
            <button
              key={star}
              type="button"
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              aria-pressed={filled && star === value}
              onClick={() => onChange(star)}
              className="rounded-md p-1 transition hover:bg-brand-50"
            >
              <Star
                size={24}
                className={filled ? "fill-accent-400 text-accent-400" : "text-slate-300"}
              />
            </button>
          );
        })}
        {editable && <span className="ml-2 text-sm text-muted">{value} / {max}</span>}
      </div>
    </div>
  );
}
