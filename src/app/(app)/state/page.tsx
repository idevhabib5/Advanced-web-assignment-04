import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Moon } from "lucide-react";

export const metadata: Metadata = {
  title: "State table",
};

const ROWS = [
  {
    item: "Course list / catalogue rows",
    category: "Server state",
    owner: "features/courses/api.ts → lib/api.ts",
    why: "Fetched on the server; never copied into useState",
  },
  {
    item: "Department filter",
    category: "URL state",
    owner: "DepartmentFilter.tsx + searchParams",
    why: "Shareable, reload-safe, back-button friendly",
  },
  {
    item: "Profile field values & errors",
    category: "Form state",
    owner: "ProfileForm.tsx (react-hook-form)",
    why: "Ephemeral input + validation UI belongs in RHF",
  },
  {
    item: "Sidebar collapsed / mobile sheet open",
    category: "UI state",
    owner: "AppShell.tsx (useState)",
    why: "Local chrome only — not worth a URL or server round-trip",
  },
  {
    item: "Colour theme (light / dark / system)",
    category: "UI state",
    owner: "ThemeToggle.tsx + next-themes",
    why: "Persisted preference; class toggled on <html>",
  },
  {
    item: "Auth session / role",
    category: "Auth state",
    owner: "Deferred to Auth.js (Lab 12)",
    why: "Not implemented in this lab slice",
  },
] as const;

const CATEGORY_VARIANT: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  "Server state": "default",
  "URL state": "secondary",
  "Form state": "outline",
  "UI state": "secondary",
  "Auth state": "outline",
};

/**
 * Graded Task 3 — document where each kind of state lives.
 * Dark mode contrast is implemented via ThemeToggle + CSS variables in globals.css.
 */
export default function StatePage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          Graded Task 3
        </p>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          State ownership table
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
          Every piece of state has one home. Putting it in the wrong layer is the main
          source of UI bugs (Lab 11).
        </p>
      </header>

      <div className="page-panel overflow-hidden">
        <div className="border-b border-border px-4 py-3 md:px-5">
          <h2 className="text-sm font-semibold">Application state map</h2>
        </div>
        <div className="px-1 md:px-2">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead scope="col">State item</TableHead>
                <TableHead scope="col">Category</TableHead>
                <TableHead scope="col">Owner file</TableHead>
                <TableHead scope="col">Why here</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ROWS.map((row) => (
                <TableRow key={row.item}>
                  <TableCell className="font-medium">{row.item}</TableCell>
                  <TableCell>
                    <Badge variant={CATEGORY_VARIANT[row.category] ?? "outline"}>
                      {row.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[220px] whitespace-normal font-mono text-xs text-muted-foreground">
                    {row.owner}
                  </TableCell>
                  <TableCell className="max-w-[260px] whitespace-normal text-muted-foreground">
                    {row.why}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <section className="page-panel space-y-3 p-5 md:p-6">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Moon className="size-4" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-semibold">Dark mode contrast notes</h2>
        </div>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>
            Themes use semantic tokens (`background`, `foreground`, `muted-foreground`,
            `destructive`, `success`) tuned for AA contrast in light and dark.
          </li>
          <li>
            Icon-only ThemeToggle exposes an accessible name via `aria-label` and
            `aria-pressed`.
          </li>
          <li>
            Toggle the sun/moon control in the top bar and re-check text, borders, and
            alerts in both themes.
          </li>
        </ul>
      </section>
    </div>
  );
}
