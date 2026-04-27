import type { App } from "@/types";
import { AppCard } from "./AppCard";

interface AppsListProps {
  apps: App[];
  recentCountByApp: Record<string, number>;
}

export function AppsList({ apps, recentCountByApp }: AppsListProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {apps.map((app) => (
        <AppCard
          key={app.id}
          app={app}
          recentCount={recentCountByApp[app.id] ?? 0}
        />
      ))}
    </div>
  );
}
