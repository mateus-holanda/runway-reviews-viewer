"use server";

import { revalidatePath } from "next/cache";
import { createApp, deleteApp } from "@/lib/api";
import type { ActionResult } from "@/types";

export async function addAppAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const appId = formData.get("appId");
  const name = formData.get("name");

  if (typeof appId !== "string" || !appId.trim()) {
    return { error: "App ID is required" };
  }
  if (typeof name !== "string" || !name.trim()) {
    return { error: "App name is required" };
  }

  try {
    await createApp(appId.trim(), name.trim());
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to add app";
    if (message.includes("409") || message.toLowerCase().includes("conflict")) {
      return { error: "This app is already being tracked" };
    }
    return { error: message };
  }
}

export async function removeAppAction(appId: string): Promise<ActionResult> {
  try {
    await deleteApp(appId);
    revalidatePath("/");
    revalidatePath(`/apps/${appId}`);
    return { success: true };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to remove app",
    };
  }
}
