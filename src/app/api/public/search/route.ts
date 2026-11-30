import { NextResponse } from "next/server";
import { getQuickPublicNotices } from "@/lib/public-notices";

export async function GET(request: Request) {
  const query = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 120);
  if (!query) return NextResponse.json([]);

  try {
    const results = await getQuickPublicNotices(query);
    return NextResponse.json(results, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Public notice search failed", error);
    return NextResponse.json([], { status: 503 });
  }
}
