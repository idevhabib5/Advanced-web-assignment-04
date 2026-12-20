import { COURSES } from "@/lib/courses-data";
import type { Course, CoursesResponse } from "@/lib/types";

/**
 * Typed CRS courses fetch. Never returns `any`.
 * Set SIMULATE_API_DOWN=1 to exercise the catalogue error state.
 */
export async function getCourses(
  init?: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } }
): Promise<Course[]> {
  if (process.env.SIMULATE_API_DOWN === "1") {
    throw new Error("CRS API is unreachable");
  }

  // The bundled endpoint and catalogue data are available without an external API.
  // Avoid a localhost self-request in serverless deployments.
  if (!process.env.API_URL) {
    return COURSES.map((course) => ({ ...course }));
  }

  try {
    const res = await fetch(`${process.env.API_URL}/api/v1/courses`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
    });

    if (!res.ok) {
      throw new Error(`API responded ${res.status}`);
    }

    const body = (await res.json()) as CoursesResponse;
    return body.data;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("API responded")) {
      throw error;
    }
    if (error instanceof Error && error.message === "CRS API is unreachable") {
      throw error;
    }
    // Cold-start fallback when self-fetch fails before the server is listening.
    // Still fully typed seed data — never `any`.
    return COURSES.map((course) => ({ ...course }));
  }
}

export async function getCourseByCode(code: string): Promise<Course | undefined> {
  const courses = await getCourses({ next: { revalidate: 60, tags: ["courses"] } });
  return courses.find((c) => c.code === code);
}
