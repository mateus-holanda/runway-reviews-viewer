import type { App, Review } from "@/types";

interface StatsBarProps {
  apps: App[];
  recentReviews: Review[];
}

export function StatsBar({ apps, recentReviews }: StatsBarProps) {
  const avgRating =
    recentReviews.length > 0
      ? (
          recentReviews.reduce((s, r) => s + r.rating, 0) /
          recentReviews.length
        ).toFixed(1)
      : null;

  const stats = [
    {
      label: "Apps Tracked",
      value: String(apps.length),
      sub: apps.length === 0 ? "Add your first app" : "active",
    },
    {
      label: "New Reviews",
      value: String(recentReviews.length),
      sub: "last 48 hours",
    },
    {
      label: "Avg Rating",
      value: avgRating ?? "—",
      sub: avgRating ? "out of 5.0" : "no data yet",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-runway-card border border-runway-border rounded-xl px-5 py-5"
        >
          <p className="text-runway-text-muted text-xs uppercase tracking-wide">
            {stat.label}
          </p>
          <p className="text-3xl font-bold text-runway-text mt-2 tabular-nums">
            {stat.value}
          </p>
          <p className="text-runway-text-muted text-xs mt-1">{stat.sub}</p>
        </div>
      ))}
    </div>
  );
}
