import { cn } from "@/lib/cn";

type StarRatingProps = {
  rating: number;
  /** Accessible label (`4 / 5`); omitted when the rating is also written next to it. */
  label?: string;
  className?: string;
  starClassName?: string;
};

/** Five-star display (rounded to whole stars). Decorative unless `label` is given. */
export function StarRating({ rating, label, className, starClassName }: StarRatingProps) {
  const clamped = Math.min(5, Math.max(0, Math.round(rating)));
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {Array.from({ length: 5 }, (_, i) => {
        const filled = i < clamped;
        return (
          <svg
            key={i}
            viewBox="0 0 20 20"
            className={cn("size-4", filled ? "text-amber-500" : "text-muted-foreground/40", starClassName)}
            aria-hidden
          >
            <path
              fill="currentColor"
              d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.9 5.06 16.7l.94-5.5-4-3.9 5.53-.8L10 1.5z"
            />
          </svg>
        );
      })}
    </span>
  );
}
