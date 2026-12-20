import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-semibold">404: nothing here</h1>
      <p className="text-muted-foreground">That route does not exist in CRS.</p>
      <Link
        href="/courses"
        className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
      >
        Back to catalogue
      </Link>
    </main>
  );
}
