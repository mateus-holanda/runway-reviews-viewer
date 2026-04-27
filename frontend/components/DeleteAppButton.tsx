"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { removeAppAction } from "@/app/actions";

interface DeleteAppButtonProps {
  appId: string;
  redirectTo?: string;
}

export function DeleteAppButton({ appId, redirectTo }: DeleteAppButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    if (!confirm("Remove this app from tracking? All its reviews will also be deleted.")) {
      return;
    }
    startTransition(async () => {
      const result = await removeAppAction(appId);
      if (result?.success && redirectTo) {
        router.push(redirectTo);
      }
    });
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      aria-label="Remove app"
      className="p-1.5 rounded-lg text-runway-text-muted hover:text-red-400 hover:bg-red-400/10 transition-colors disabled:opacity-50 shrink-0"
    >
      {isPending ? (
        <svg
          className="animate-spin h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      )}
    </button>
  );
}
