import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:3001";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const appId =
      typeof body.appId === "string" && body.appId ? body.appId : undefined;

    const backendPath = appId
      ? `/reviews/poll/${encodeURIComponent(appId)}`
      : "/reviews/poll";

    const upstream = await fetch(`${BACKEND_URL}${backendPath}`, {
      method: "POST",
    });

    if (!upstream.ok) {
      const text = await upstream.text().catch(() => "Poll failed");
      return NextResponse.json({ error: text }, { status: upstream.status });
    }

    const data = await upstream.json();

    revalidatePath("/");
    if (appId) revalidatePath(`/apps/${appId}`);

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Poll failed" },
      { status: 500 }
    );
  }
}
