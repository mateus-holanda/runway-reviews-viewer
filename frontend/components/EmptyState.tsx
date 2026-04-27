interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="bg-runway-card border border-dashed border-runway-border rounded-xl px-8 py-14 text-center">
      <div className="w-12 h-12 rounded-full bg-runway-elevated mx-auto flex items-center justify-center mb-4">
        <svg
          className="w-6 h-6 text-runway-text-muted"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
          />
        </svg>
      </div>
      <p className="text-runway-text font-medium">{title}</p>
      <p className="text-runway-text-muted text-sm mt-1.5 max-w-sm mx-auto">
        {description}
      </p>
    </div>
  );
}
