import { NextRequest, NextResponse } from "next/server";
import { searchPosts, serializePost } from "@/lib/dal/posts";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const cleanQuery = q.trim();

    if (!cleanQuery) {
      return NextResponse.json({ results: [] });
    }

    const rawPosts = await searchPosts(cleanQuery, 6);
    const results = rawPosts.map(serializePost);

    return NextResponse.json({ results });
  } catch (error) {
    console.error("API error in /api/search:", error);
    return NextResponse.json(
      { error: "Failed to search articles", results: [] },
      { status: 500 }
    );
  }
}
