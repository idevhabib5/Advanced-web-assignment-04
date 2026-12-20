import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Course } from "@/features/courses/types";
import { occupancyPercent, seatsLeft } from "@/features/courses/api";
import { BookOpen } from "lucide-react";

type CourseTableProps = {
  courses: Course[];
  departmentLabel: string;
};

function seatVariant(
  left: number
): "default" | "secondary" | "destructive" | "outline" {
  if (left === 0) return "destructive";
  if (left <= 5) return "outline";
  return "secondary";
}

function barColor(pct: number): string {
  if (pct >= 100) return "bg-destructive";
  if (pct >= 85) return "bg-warning";
  return "bg-success";
}

export default function CourseTable({ courses, departmentLabel }: CourseTableProps) {
  if (courses.length === 0) {
    return (
      <div
        role="status"
        className="page-panel flex flex-col items-center justify-center gap-3 p-12 text-center"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <BookOpen className="size-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-base font-semibold text-foreground">No courses found</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Nothing matches the {departmentLabel} filter. Try another department.
          </p>
        </div>
      </div>
    );
  }

  const totalSeats = courses.reduce((sum, c) => sum + seatsLeft(c), 0);
  const avgOccupancy = Math.round(
    courses.reduce((sum, c) => sum + occupancyPercent(c), 0) / courses.length
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="page-panel p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Courses shown
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{courses.length}</p>
        </div>
        <div className="page-panel p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Seats available
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-success">
            {totalSeats}
          </p>
        </div>
        <div className="page-panel p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Avg occupancy
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{avgOccupancy}%</p>
        </div>
      </div>

      <div className="page-panel overflow-hidden">
        <div className="border-b border-border px-4 py-3 md:px-5">
          <h2 className="text-sm font-semibold">Course list</h2>
          <p className="text-xs text-muted-foreground">
            Badge shows seats left; bar shows enrolment fill.
          </p>
        </div>
        <div className="px-1 md:px-2">
          <Table>
            <TableCaption className="px-4 pb-4">
              Showing {courses.length} course{courses.length === 1 ? "" : "s"} (
              {departmentLabel})
            </TableCaption>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead scope="col">Code</TableHead>
                <TableHead scope="col">Title</TableHead>
                <TableHead scope="col">Dept</TableHead>
                <TableHead scope="col">Enrolled</TableHead>
                <TableHead scope="col">Occupancy</TableHead>
                <TableHead scope="col">Seats left</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((course) => {
                const left = seatsLeft(course);
                const pct = occupancyPercent(course);
                return (
                  <TableRow key={course.code}>
                    <TableCell className="font-semibold text-primary">
                      {course.code}
                    </TableCell>
                    <TableCell className="max-w-[220px] whitespace-normal font-medium">
                      {course.title}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{course.department}</Badge>
                    </TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">
                      {course.enrolled}/{course.capacity}
                    </TableCell>
                    <TableCell>
                      <div
                        className="flex min-w-32 items-center gap-2"
                        aria-label={`${pct} percent full`}
                      >
                        <div
                          className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted"
                          role="presentation"
                        >
                          <div
                            className={`h-full rounded-full transition-all ${barColor(pct)}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
                          {pct}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={seatVariant(left)}>
                        {left === 0 ? "Full" : `${left} left`}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
