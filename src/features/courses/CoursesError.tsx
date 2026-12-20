import Link from "next/link";
import { AlertTriangle } from "lucide-react";

type CoursesErrorProps = {
  message: string;
};

export default function CoursesError({ message }: CoursesErrorProps) {
  return (
    <div
      role="alert"
      className="page-panel border-destructive/40 bg-destructive/5 p-6 md:p-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">
            Could not load the catalogue
          </h2>
          <p className="text-sm text-muted-foreground">{message}</p>
          <p className="text-sm text-muted-foreground">
            The CRS API appears to be down. Start the API (or clear{" "}
            <code className="rounded bg-muted px-1">SIMULATE_API_DOWN</code>) and try
            again.
          </p>
          <Link
            href="/courses"
            className="mt-2 inline-flex h-9 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Retry catalogue
          </Link>
        </div>
      </div>
    </div>
  );
}
