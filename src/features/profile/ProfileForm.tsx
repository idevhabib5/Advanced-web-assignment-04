"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  profileSchema,
  type ProfileInput,
} from "@/features/profile/schema";
import { updateStudentProfile } from "@/features/profile/actions";

/**
 * Form state (values + field errors) lives in react-hook-form.
 * Client zod is a courtesy; the Server Action validates again and we map
 * EMAIL_TAKEN / SERVER_ERROR back onto the form with setError.
 */
export default function ProfileForm() {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      email: "",
      semester: undefined,
    },
  });

  const onSubmit = async (values: ProfileInput) => {
    setSuccessMessage(null);
    const formData = new FormData();
    formData.set("name", values.name);
    formData.set("email", values.email);
    formData.set("semester", String(values.semester));

    const result = await updateStudentProfile({ ok: false }, formData);

    if (!result.ok) {
      if (result.fieldErrors) {
        (Object.keys(result.fieldErrors) as (keyof ProfileInput)[]).forEach(
          (key) => {
            const message = result.fieldErrors?.[key];
            if (message) {
              setError(key, { type: "server", message });
            }
          }
        );
      }
      if (result.message) {
        setError("root", { type: "server", message: result.message });
      }
      return;
    }

    reset({ name: "", email: "", semester: undefined });
    setSuccessMessage(result.message ?? "Profile saved.");
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="max-w-md space-y-5"
    >
      <div className="space-y-1.5">
        <Label htmlFor="name">Full name</Label>
        <Input
          id="name"
          autoComplete="name"
          placeholder="Ali Khan"
          className="h-10"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-err" : undefined}
          {...register("name")}
        />
        {errors.name && (
          <p id="name-err" role="alert" className="text-sm text-destructive">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">University email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="fa23-bcs-001@cui.edu.pk"
          className="h-10"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-err" : "email-hint"}
          {...register("email")}
        />
        <p id="email-hint" className="text-xs text-muted-foreground">
          Must end with @cui.edu.pk.
        </p>
        {errors.email && (
          <p id="email-err" role="alert" className="text-sm text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="semester">Semester</Label>
        <Input
          id="semester"
          type="number"
          inputMode="numeric"
          min={1}
          max={8}
          placeholder="1–8"
          className="h-10"
          aria-invalid={!!errors.semester}
          aria-describedby={errors.semester ? "semester-err" : undefined}
          {...register("semester", { valueAsNumber: true })}
        />
        {errors.semester && (
          <p id="semester-err" role="alert" className="text-sm text-destructive">
            {errors.semester.message}
          </p>
        )}
      </div>

      {errors.root && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {errors.root.message}
        </p>
      )}

      {successMessage && (
        <p
          role="status"
          className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-foreground"
        >
          {successMessage}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting} className="h-10 w-full sm:w-auto">
        {isSubmitting ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
