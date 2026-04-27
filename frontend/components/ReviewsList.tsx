import type { App, Review } from "@/types";
import { ReviewCard } from "./ReviewCard";

interface ReviewsListProps {
  reviews: Review[];
  appsById?: Record<string, App>;
  showAppBadge?: boolean;
}

export function ReviewsList({
  reviews,
  appsById,
  showAppBadge,
}: ReviewsListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {reviews.map((review) => (
        <ReviewCard
          key={review.id}
          review={review}
          appName={appsById?.[review.appId]?.name}
          showAppBadge={showAppBadge}
        />
      ))}
    </div>
  );
}
