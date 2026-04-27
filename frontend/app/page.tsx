import { getApps, getRecentReviews } from "@/lib/api";
import { StatsBar } from "@/components/StatsBar";
import { AppsList } from "@/components/AppsList";
import { ReviewsList } from "@/components/ReviewsList";
import { AddAppModal } from "@/components/AddAppModal";
import { PollButton } from "@/components/PollButton";
import { EmptyState } from "@/components/EmptyState";
import type { App, Review } from "@/types";

export default async function Home() {
  const [apps, recentReviews] = await Promise.all([
    getApps().catch((): App[] => []),
    getRecentReviews(48).catch((): Review[] => []),
  ]);

  const recentCountByApp = recentReviews.reduce<Record<string, number>>(
    (acc, r) => ({ ...acc, [r.appId]: (acc[r.appId] ?? 0) + 1 }),
    {}
  );

  const appsById = Object.fromEntries(apps.map((a) => [a.id, a]));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Hero */}
      <section className="mb-10 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            App Store{" "}
            <span className="text-runway-orange">Reviews</span>
          </h1>
          <p className="mt-3 text-runway-text-secondary text-lg max-w-xl">
            Monitor iOS reviews across all your apps in real&#8209;time.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <PollButton label="Refresh All" />
          <AddAppModal />
        </div>
      </section>

      {/* Stats */}
      <StatsBar apps={apps} recentReviews={recentReviews} />

      {/* Tracked Apps */}
      <section className="mt-14">
        <h2 className="text-lg font-semibold text-runway-text mb-5">
          Tracked Apps
          <span className="ml-2 text-sm font-normal text-runway-text-muted">
            ({apps.length})
          </span>
        </h2>
        {apps.length === 0 ? (
          <EmptyState
            title="No apps tracked yet"
            description={"Click \"Add App\" to start monitoring an iOS app's reviews."}
          />
        ) : (
          <AppsList apps={apps} recentCountByApp={recentCountByApp} />
        )}
      </section>

      {/* Recent Reviews */}
      <section className="mt-16">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-runway-text">
            New Reviews
            <span className="ml-2 text-sm font-normal text-runway-text-muted">
              Last 48 hours
            </span>
          </h2>
          <p className="text-sm text-runway-text-muted mt-1">
            {recentReviews.length === 0
              ? "No new reviews found — try polling to fetch the latest"
              : `${recentReviews.length} review${recentReviews.length !== 1 ? "s" : ""} across all tracked apps`}
          </p>
        </div>
        {recentReviews.length === 0 ? (
          <EmptyState
            title="No recent reviews"
            description="New reviews from the last 48 hours will appear here automatically after polling."
          />
        ) : (
          <ReviewsList
            reviews={recentReviews}
            appsById={appsById}
            showAppBadge
          />
        )}
      </section>
    </div>
  );
}
