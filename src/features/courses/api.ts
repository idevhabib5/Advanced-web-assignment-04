import { getCourses } from "@/lib/api";
import type { Course } from "@/features/courses/types";

export async function listCourses(department?: string): Promise<Course[]> {
  const courses = await getCourses({
    cache: "no-store",
    next: { tags: ["courses"] },
  });

  if (!department || department === "ALL") {
    return courses;
  }

  const dept = department.toUpperCase();
  return courses.filter((c) => c.department.toUpperCase() === dept);
}

export function seatsLeft(course: Course): number {
  return Math.max(0, course.capacity - course.enrolled);
}

export function occupancyPercent(course: Course): number {
  if (course.capacity <= 0) return 0;
  return Math.min(100, Math.round((course.enrolled / course.capacity) * 100));
}
