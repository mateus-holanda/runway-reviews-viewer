"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface PollButtonProps {
  appId?: string;
  label?: string;
}

type Status = "idle" | "polling" | "done" | "error";

export function PollButton({ appId, label = "Poll" }: PollButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  const router = useRouter();

  const handlePoll = async () => {
    setStatus("polling");
    try {
      const res = await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(appId ? { appId } : {}),
      });
      if (!res.ok) throw new Error("Poll failed");
      setStatus("done");
      router.refresh();
    } catch {
      setStatus("error");
    } finally {
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  const baseClass =
    "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-60 disabled:cursor-not-allowed";

  const variantClass =
    status === "done"
      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
      : status === "error"
        ? "bg-red-500/10 text-red-400 border border-red-500/20"
        : "bg-runway-elevated text-runway-text-secondary border border-runway-border hover:border-runway-border-light hover:text-runway-text";

  return (
    <button
      onClick={handlePoll}
      disabled={status === "polling"}
      className={`${baseClass} ${variantClass}`}
    >
      {status === "polling" ? (
        <>
          <svg
            className="animate-spin h-3.5 w-3.5"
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
          Polling…
        </>
      ) : status === "done" ? (
        <>
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Done
        </>
      ) : status === "error" ? (
        "Failed — retry"
      ) : (
        <>
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          {label}
        </>
      )}
    </button>
  );
}
