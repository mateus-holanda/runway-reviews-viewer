import type { Review } from "@/types";
import { StarRating } from "./StarRating";
import { formatRelativeTime, formatFullDate } from "@/lib/utils";

interface ReviewCardProps {
  review: Review;
  appName?: string;
  showAppBadge?: boolean;
}

export function ReviewCard({
  review,
  appName,
  showAppBadge,
}: ReviewCardProps) {
  return (
    <article className="bg-runway-card border border-runway-border rounded-xl p-5 hover:border-runway-border-light transition-colors">
      <div className="flex items-start justify-between gap-3">
        <StarRating rating={review.rating} />
        <time
          className="text-runway-text-muted text-xs shrink-0 mt-0.5"
          dateTime={review.submittedAt}
          title={formatFullDate(review.submittedAt)}
        >
          {formatRelativeTime(review.submittedAt)}
        </time>
      </div>

      <h3 className="text-runway-text font-medium mt-3 leading-snug line-clamp-1">
        {review.title || "(no title)"}
      </h3>

      <p className="text-runway-text-secondary text-sm mt-2 leading-relaxed line-clamp-3">
        {review.content}
      </p>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-runway-border">
        <span className="text-runway-text-muted text-xs">
          by {review.author}
        </span>
        {showAppBadge && (
          <span className="text-xs px-2 py-0.5 rounded-md bg-runway-elevated text-runway-text-secondary border border-runway-border">
            {appName ?? review.appId}
          </span>
        )}
      </div>
    </article>
  );
}
