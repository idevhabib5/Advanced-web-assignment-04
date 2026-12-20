import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import ProfileForm from "@/features/profile/ProfileForm";
import { CheckCircle2, ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Student profile",
};

/**
 * Graded Task 2 — student profile form with zod, field-level errors,
 * and server-error mapping (EMAIL_TAKEN / SERVER_ERROR).
 */
export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          Graded Task 2
        </p>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          Student profile
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
          Client validation is a courtesy. The Server Action validates again and maps
          API errors onto fields with accessible alerts.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-border/80 shadow-sm">
          <CardHeader className="border-b border-border/70 pb-4">
            <CardTitle className="text-xl">Edit profile</CardTitle>
            <CardDescription>
              Name, university email, and semester (1–8).
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <ProfileForm />
          </CardContent>
        </Card>

        <aside className="space-y-4">
          <div className="page-panel space-y-3 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
              Try a valid submit
            </div>
            <p className="text-sm text-muted-foreground">
              Name <span className="font-medium text-foreground">Ali Khan</span>, email{" "}
              <span className="font-medium text-foreground">fa23-bcs-001@cui.edu.pk</span>,
              semester <span className="font-medium text-foreground">5</span>.
            </p>
          </div>
          <div className="page-panel space-y-3 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ShieldAlert className="size-4 text-warning" aria-hidden="true" />
              Demo server errors
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                Email <code className="rounded bg-muted px-1">taken@cui.edu.pk</code> →
                field-mapped <strong className="text-foreground">EMAIL_TAKEN</strong>
              </li>
              <li>
                Name <code className="rounded bg-muted px-1">force error</code> → root{" "}
                <strong className="text-foreground">SERVER_ERROR</strong>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
