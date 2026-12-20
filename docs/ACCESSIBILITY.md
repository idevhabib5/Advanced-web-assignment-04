# Accessibility notes (Lab 11 Task 2 / 11.6)

Target: Lighthouse accessibility **≥ 90** on `/profile` and `/courses`.

## Built-in fixes

- `html lang="en"`
- Skip link “Skip to content” → `#main`
- Main landmark (`<main id="main">`) and labelled nav (`aria-label="Main"`)
- Icon buttons have `aria-label` (menu, theme)
- Form fields: `Label htmlFor`, `aria-invalid`, `aria-describedby`, `role="alert"` on errors
- `role="status"` on success / loading
- Sheet close control includes visually hidden “Close”
- Theme toggle exposes `aria-pressed`

## How to measure

```bash
npm run build && npm run start
npx lighthouse http://localhost:3001/profile --only-categories=accessibility --chrome-flags="--headless=new" --view
npx lighthouse http://localhost:3001/courses --only-categories=accessibility --chrome-flags="--headless=new" --view
```

## Dark mode

Contrast tokens for light and dark are defined in `src/app/globals.css`. Re-run Lighthouse (or axe) after toggling the theme control.
