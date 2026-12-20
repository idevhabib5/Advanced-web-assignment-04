"use server";

import {
  profileSchema,
  type ProfileActionState,
  type ProfileFieldErrors,
  type ProfileInput,
} from "@/features/profile/schema";

const TAKEN_EMAIL = "taken@cui.edu.pk";

function readValues(formData: FormData): Partial<ProfileInput> {
  const semesterRaw = formData.get("semester");
  const semester =
    semesterRaw === null || String(semesterRaw).trim() === ""
      ? Number.NaN
      : Number(semesterRaw);

  return {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    semester,
  };
}

/**
 * Server Action: validates with zod, maps API-style errors onto fields,
 * never trusts client validation alone.
 */
export async function updateStudentProfile(
  _prev: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const values = readValues(formData);
  const parsed = profileSchema.safeParse(values);

  if (!parsed.success) {
    const fieldErrors: ProfileFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "name" || key === "email" || key === "semester") {
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
    }
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      fieldErrors,
      values,
    };
  }

  // Simulated CRS / identity API failure mapped onto the email field
  if (parsed.data.email.toLowerCase() === TAKEN_EMAIL) {
    return {
      ok: false,
      message: "EMAIL_TAKEN: that address is already registered",
      fieldErrors: {
        email: "EMAIL_TAKEN: that address is already registered",
      },
      values: parsed.data,
    };
  }

  // Simulated transient server error (root, not field)
  if (parsed.data.name.trim().toLowerCase() === "force error") {
    return {
      ok: false,
      message: "SERVER_ERROR: profile service unavailable, try again later",
      values: parsed.data,
    };
  }

  // Success path — in a real CRS this would PATCH the student record
  return {
    ok: true,
    message: `Profile saved for ${parsed.data.name} (semester ${parsed.data.semester}).`,
    values: { name: "", email: "", semester: undefined },
  };
}

