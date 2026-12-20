# CSC 337 Assignment 4 — CUI Registration security

This is the secured copy of Habib Ur Rehman's Assignment 3 app. The report is [A4_FA23-BCS-116.pdf](A4_FA23-BCS-116.pdf). The secured app is deployed at [assignment4-five-black.vercel.app](https://assignment4-five-black.vercel.app/), while the original is at [cui-registration.vercel.app](https://cui-registration.vercel.app/).

Implemented controls include response security headers and CSP, Zod validation of the courses API query, a 20-request-per-minute per-instance rate limit, and dependency updates. The `evidence` directory holds raw before and after command output and Chrome DevTools Network screenshots. `docs/build_report.py` creates the PDF and its evidence figures from those saved results. The rate limit uses process memory, so it does not provide a global limit across Vercel instances. The app serves public seed data and has no authentication system.

To verify, run `npm ci`, `npm run build`, and `npm audit`. Start the app with `npm run start`, then request `/api/v1/courses?department=INVALID` and expect HTTP 400. Repeated requests to `/api/v1/courses` eventually return HTTP 429 with `Retry-After`.

## Original Assignment 3 notes

A responsive course registration interface built with Next.js and TypeScript for CUI Assignment 03. It demonstrates a course catalogue, a validated student profile form, and an accessible light and dark interface.

> **Project scope:** This is a coursework demo. Course data is bundled with the app, and profile submissions are validated but are not saved to a database. The project does not include student authentication or live registration.

## Features

| Area | What it does |
| --- | --- |
| Course catalogue | Displays courses and seat availability, with a department filter stored in the URL so results can be bookmarked and shared. |
| Profile form | Validates name, CUI email, and semester on the client and again in a Server Action. Shows field and server errors. |
| Interface | Responsive navigation, loading and empty states, error feedback, and a light/dark theme toggle. |
| Accessibility | Skip link, semantic landmarks, labelled controls, keyboard-friendly components, and described form errors. |

The home page redirects to `/courses`. The `/state` page documents how the app assigns server, URL, form, and UI state.

## Tech stack

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS 4 and shadcn-style UI components
- React Hook Form and Zod for form handling and validation
- `next-themes` for theme selection

## Getting started

Requires Node.js 20 or later and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3001](http://localhost:3001). No environment variables are required for the bundled catalogue.

To check a production build locally:

```bash
npm run lint
npm run build
npm run start
```

## Configuration

Copy `.env.example` to `.env.local` only when you need optional local settings. `.env.local` is ignored by Git.

| Variable | Purpose |
| --- | --- |
| `API_URL` | Optional base URL for an external CRS API. Leave unset to use bundled course data. |
| `SIMULATE_API_DOWN` | Set to `1` to demonstrate the catalogue error state. |

The profile form uses simulated success and failure responses. `taken@cui.edu.pk` demonstrates a field error; entering `force error` as the name demonstrates a server error.

## Project layout

```text
src/
  app/                 Routes, layouts, loading and error views, API endpoint
  components/          Shared UI components and application shell
  features/courses/    Catalogue and department filtering
  features/profile/    Profile form, schema, and Server Action
  lib/                 Typed API access, sample data, and utilities
docs/                  Accessibility notes and Lighthouse results
```

The bundled courses are also available from `GET /api/v1/courses` as `{ "data": [...] }`.

## Deploy to Vercel

Import this repository into Vercel. The included `vercel.json` selects the Next.js framework, and Vercel uses the project's `build` script. The bundled catalogue needs no environment variables. If connecting a separate CRS API, set `API_URL` to its publicly reachable base URL in Vercel; a localhost URL will not work in a deployed app.

## Assignment evidence

- [Accessibility implementation notes](docs/ACCESSIBILITY.md)
- [Lighthouse results](docs/LIGHTHOUSE.md)
- [State ownership table](STATE.md)

To reproduce the catalogue error state locally, set `SIMULATE_API_DOWN=1` in `.env.local`, restart the dev server, and open `/courses`. To inspect the URL filter, open `/courses?department=CS` and reload the page.
