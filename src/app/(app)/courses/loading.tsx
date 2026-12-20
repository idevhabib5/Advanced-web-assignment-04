export default function CoursesLoading() {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <div className="h-40 animate-pulse rounded-2xl bg-primary/20" />
      <div className="h-28 animate-pulse rounded-2xl bg-muted" />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-2xl bg-muted" />
        <div className="h-24 animate-pulse rounded-2xl bg-muted" />
        <div className="h-24 animate-pulse rounded-2xl bg-muted" />
      </div>
      <div className="h-72 animate-pulse rounded-2xl bg-muted" />
      <p className="sr-only">Loading course catalogue…</p>
    </div>
  );
}
