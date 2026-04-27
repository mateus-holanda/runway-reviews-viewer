import Link from "next/link";
import type { App } from "@/types";
import { DeleteAppButton } from "./DeleteAppButton";

interface AppCardProps {
  app: App;
  recentCount: number;
}

export function AppCard({ app, recentCount }: AppCardProps) {
  return (
    <div className="bg-runway-card border border-runway-border rounded-xl p-6 hover:border-runway-border-light transition-colors flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-runway-text font-semibold text-base truncate">
            {app.name}
          </h3>
          <p className="text-runway-text-muted text-xs mt-0.5">
            ID: {app.id}
          </p>
        </div>
        <DeleteAppButton appId={app.id} />
      </div>

      <div className="flex items-center justify-between">
        {recentCount > 0 ? (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-runway-orange/10 text-runway-orange border border-runway-orange/20">
            {recentCount} new in 48h
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-runway-elevated text-runway-text-muted border border-runway-border">
            No recent activity
          </span>
        )}

        <Link
          href={`/apps/${app.id}`}
          className="text-sm text-runway-orange hover:text-runway-orange-light transition-colors font-medium"
        >
          View all →
        </Link>
      </div>
    </div>
  );
}
