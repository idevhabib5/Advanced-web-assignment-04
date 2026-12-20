# State ownership table (Lab 11 Graded Task 3)

| State item | Category | Owner file | Why this home |
|------------|----------|------------|---------------|
| Course catalogue rows | Server state | `features/courses/api.ts` → `lib/api.ts` | Fetched on the server; never mirrored into `useState` |
| Department filter | URL state | `DepartmentFilter.tsx` + `searchParams` | Shareable, reload-safe, back-button friendly |
| Profile field values & errors | Form state | `features/profile/ProfileForm.tsx` (react-hook-form) | Ephemeral input + validation UI |
| Sidebar collapsed / mobile sheet | UI state | `components/shell/AppShell.tsx` | Local chrome only |
| Colour theme | UI state | `ThemeToggle.tsx` + `next-themes` | Preference on `<html class>` |
| Auth session / role | Auth state | Lab 12 (Auth.js) — not in this slice | Belongs in session, not ad-hoc context |

Also rendered at runtime on `/state`.
