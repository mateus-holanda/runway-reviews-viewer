import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getApp, getAllReviews, getRecentReviews } from "@/lib/api";
import { ReviewsList } from "@/components/ReviewsList";
import { StarRating } from "@/components/StarRating";
import { PollButton } from "@/components/PollButton";
import { DeleteAppButton } from "@/components/DeleteAppButton";
import { EmptyState } from "@/components/EmptyState";
import { formatRelativeTime } from "@/lib/utils";
import type { Review } from "@/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ appId: string }>;
}): Promise<Metadata> {
  const { appId } = await params;
  try {
    const app = await getApp(appId);
    return { title: `${app.name} Reviews – Runway Reviews` };
  } catch {
    return { title: "App Reviews – Runway Reviews" };
  }
}

async function ReviewsContent({ appId }: { appId: string }) {
  const [allReviews, recentReviews] = await Promise.all([
    getAllReviews(appId).catch((): Review[] => []),
    getRecentReviews(48, appId).catch((): Review[] => []),
  ]);

  const avgRating =
    allReviews.length > 0
      ? allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length
      : 0;

  return (
    <>
      <div className="grid grid-cols-3 gap-4 mb-10">
        <div className="bg-runway-card border border-runway-border rounded-xl px-5 py-4">
          <p className="text-runway-text-muted text-xs uppercase tracking-wide">
            Total Reviews
          </p>
          <p className="text-2xl font-bold text-runway-text mt-1.5">
            {allReviews.length}
          </p>
        </div>
        <div className="bg-runway-card border border-runway-border rounded-xl px-5 py-4">
          <p className="text-runway-text-muted text-xs uppercase tracking-wide">
            Avg Rating
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <p className="text-2xl font-bold text-runway-text">
              {avgRating > 0 ? avgRating.toFixed(1) : "—"}
            </p>
            {avgRating > 0 && (
              <StarRating rating={Math.round(avgRating)} size="sm" />
            )}
          </div>
        </div>
        <div className="bg-runway-card border border-runway-border rounded-xl px-5 py-4">
          <p className="text-runway-text-muted text-xs uppercase tracking-wide">
            New in 48h
          </p>
          <p className="text-2xl font-bold text-runway-text mt-1.5">
            {recentReviews.length}
          </p>
        </div>
      </div>

      {allReviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="Use the Poll Now button to fetch the latest reviews from the App Store."
        />
      ) : (
        <ReviewsList reviews={allReviews} />
      )}
    </>
  );
}

export default async function AppPage({
  params,
}: {
  params: Promise<{ appId: string }>;
}) {
  const { appId } = await params;
  const app = await getApp(appId).catch(() => null);

  if (!app) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-runway-text-secondary hover:text-runway-text text-sm mb-8 transition-colors"
      >
        ← Back to all apps
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-runway-text tracking-tight">
            {app.name}
          </h1>
          <p className="text-runway-text-muted text-sm mt-1.5">
            App ID: {app.id} · Added {formatRelativeTime(app.addedAt)}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <PollButton appId={app.id} label="Poll Now" />
          <DeleteAppButton appId={app.id} redirectTo="/" />
        </div>
      </div>

      {/* Streaming: reviews load independently, page shell renders immediately */}
      <Suspense
        fallback={
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-runway-card border border-runway-border rounded-xl p-5 animate-pulse"
              >
                <div className="h-3.5 bg-runway-elevated rounded w-24 mb-4" />
                <div className="h-5 bg-runway-elevated rounded w-3/4 mb-3" />
                <div className="h-4 bg-runway-elevated rounded w-full mb-1.5" />
                <div className="h-4 bg-runway-elevated rounded w-5/6" />
              </div>
            ))}
          </div>
        }
      >
        <ReviewsContent appId={appId} />
      </Suspense>
    </div>
  );
}
