import { z } from "zod";

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters")
    .regex(/^[A-Za-z][A-Za-z .'-]*$/, "Use letters, spaces, apostrophes or hyphens"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .refine((v) => v.toLowerCase().endsWith("@cui.edu.pk"), {
      message: "Use your @cui.edu.pk university email",
    }),
  semester: z
    .number({ error: "Semester is required" })
    .refine((n) => !Number.isNaN(n), { message: "Semester is required" })
    .int("Semester must be a whole number")
    .min(1, "Semester must be between 1 and 8")
    .max(8, "Semester must be between 1 and 8"),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export type ProfileFieldErrors = Partial<Record<keyof ProfileInput, string>>;

export type ProfileActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: ProfileFieldErrors;
  values?: Partial<ProfileInput>;
};
