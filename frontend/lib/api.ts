import type { App, Review } from "@/types";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:3001";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    cache: "no-store",
    ...options,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${text}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function getApps(): Promise<App[]> {
  return apiFetch<App[]>("/apps");
}

export async function getApp(appId: string): Promise<App> {
  return apiFetch<App>(`/apps/${appId}`);
}

export async function getAllReviews(appId?: string): Promise<Review[]> {
  const q = appId ? `?appId=${encodeURIComponent(appId)}` : "";
  return apiFetch<Review[]>(`/reviews${q}`);
}

export async function getRecentReviews(
  hours = 48,
  appId?: string
): Promise<Review[]> {
  const params = new URLSearchParams({ hours: String(hours) });
  if (appId) params.set("appId", appId);
  return apiFetch<Review[]>(`/reviews/recent?${params}`);
}

export async function createApp(appId: string, name: string): Promise<App> {
  return apiFetch<App>("/apps", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appId, name }),
  });
}

export async function deleteApp(appId: string): Promise<void> {
  return apiFetch<void>(`/apps/${appId}`, { method: "DELETE" });
}

export async function triggerPoll(
  appId?: string
): Promise<{ message: string }> {
  const path = appId ? `/reviews/poll/${appId}` : "/reviews/poll";
  return apiFetch<{ message: string }>(path, { method: "POST" });
}
