import type { Metadata } from "next";
import { Suspense } from "react";
import CourseTable from "@/features/courses/CourseTable";
import CoursesError from "@/features/courses/CoursesError";
import DepartmentFilter from "@/features/courses/DepartmentFilter";
import { listCourses } from "@/features/courses/api";

export const metadata: Metadata = {
  title: "Catalogue",
};

export const dynamic = "force-dynamic";

type CoursesPageProps = {
  searchParams: Promise<{ department?: string }>;
};

async function Catalogue({ department }: { department?: string }) {
  let courses;
  let label;
  try {
    courses = await listCourses(department);
    label =
      !department || department === "ALL"
        ? "all departments"
        : `department ${department.toUpperCase()}`;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown catalogue failure";
    return <CoursesError message={message} />;
  }
  return <CourseTable courses={courses} departmentLabel={label} />;
}

/**
 * Graded Task 1 — course catalogue in the app shell:
 * Table, URL department filter, loading / empty / error, Badge for seats left.
 */
export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const params = await searchParams;
  const department = params.department;

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-br from-primary to-primary/80 p-6 text-primary-foreground shadow-sm md:p-8">
        <div className="relative z-10 max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground/80">
            Graded Task 1
          </p>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Course catalogue
          </h1>
          <p className="text-sm text-primary-foreground/90 md:text-base">
            Browse offerings, check seat availability, and filter by department. The
            filter is stored in the URL so it survives reloads and is shareable.
          </p>
        </div>
        <div
          className="pointer-events-none absolute -right-8 -top-8 size-40 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-10 right-16 size-32 rounded-full bg-white/5"
          aria-hidden="true"
        />
      </header>

      <Suspense
        fallback={
          <div className="page-panel h-28 animate-pulse" role="status">
            <span className="sr-only">Loading filter…</span>
          </div>
        }
      >
        <DepartmentFilter />
      </Suspense>

      <Suspense
        fallback={
          <div className="page-panel h-64 animate-pulse" role="status">
            <span className="sr-only">Loading courses…</span>
          </div>
        }
      >
        <Catalogue department={department} />
      </Suspense>
    </div>
  );
}
