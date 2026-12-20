import { NextResponse } from "next/server";
import { COURSES } from "@/lib/courses-data";
import { z } from "zod";

const querySchema = z.object({
  department: z.enum(["CS", "EE", "MS", "HU", "SE"]).optional(),
});
const WINDOW_MS = 60_000;
const LIMIT = 20;
const buckets = new Map<string, { count: number; resetAt: number }>();

/** Minimal CRS-compatible courses endpoint for the graded zip. */
export async function GET(request: Request) {
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "local";
  const now = Date.now();
  if (buckets.size > 1000) {
    for (const [key, value] of buckets) if (value.resetAt <= now) buckets.delete(key);
  }
  const bucket = buckets.get(ip);
  const current = !bucket || bucket.resetAt <= now
    ? { count: 1, resetAt: now + WINDOW_MS }
    : { count: bucket.count + 1, resetAt: bucket.resetAt };
  buckets.set(ip, current);
  if (current.count > LIMIT) {
    return NextResponse.json({ error: "Rate limit exceeded" }, {
      status: 429,
      headers: { "Retry-After": String(Math.ceil((current.resetAt - now) / 1000)) },
    });
  }

  const url = new URL(request.url);
  const parsed = querySchema.safeParse({ department: url.searchParams.get("department") ?? undefined });
  if (!parsed.success || [...url.searchParams.keys()].some((key) => key !== "department")) {
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });
  }
  if (process.env.SIMULATE_API_DOWN === "1") {
    return NextResponse.json(
      { error: "CRS API is unreachable" },
      { status: 503 }
    );
  }

  const data = parsed.data.department
    ? COURSES.filter((course) => course.department === parsed.data.department)
    : COURSES;
  return NextResponse.json({ data });
}
