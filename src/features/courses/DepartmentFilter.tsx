"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { DEPARTMENTS } from "@/lib/courses-data";
import { Label } from "@/components/ui/label";

/**
 * URL state owner: writes ?department= into the address bar via router.replace.
 * Survives reload and is shareable — must not live in useState.
 */
export default function DepartmentFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("department") ?? "ALL";

  function onChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "ALL") {
      params.delete("department");
    } else {
      params.set("department", value);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  const options = ["ALL", ...DEPARTMENTS] as const;

  return (
    <div className="page-panel space-y-3 p-4 md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Label htmlFor="department-filter" className="text-sm font-semibold">
            Filter by department
          </Label>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Stored as <code className="rounded bg-muted px-1 py-0.5">?department=</code> in
            the URL
          </p>
        </div>
        <select
          id="department-filter"
          name="department"
          value={current}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 min-w-44 rounded-xl border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-label="Filter courses by department"
        >
          <option value="ALL">All departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Quick department filters">
        {options.map((value) => {
          const active = current === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange(value)}
              aria-pressed={active}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {value === "ALL" ? "All" : value}
            </button>
          );
        })}
      </div>
    </div>
  );
}
