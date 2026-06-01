# Preproute — Test Management Application

A test management web app built for the Preproute Frontend Developer assignment. Users can log in, create and edit tests, add MCQ questions, track progress, and publish tests to live status.

**Live demo:** _(deploy and add your URL here)_

## Features

| Page | Route | Description |
|------|-------|-------------|
| Login | `/login` | JWT auth with form validation |
| Dashboard | `/dashboard` | Test list with search, edit, view, delete |
| Test Tracking | `/tracking` | Status filters, progress bars, quick actions to continue or publish |
| Create/Edit Test | `/tests/new`, `/tests/:id/edit` | Test form with tabs (Chapter Wise / PYQ / Mock) and cascading selects |
| Add Questions | `/tests/:id/questions` | Slot-based MCQ editor with sidebar navigation (Figma flow) |
| Preview & Publish | `/tests/:id/preview` | Test summary, publish options, confirm to set status `live` |

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **React Router** — client-side routing and protected routes
- **Zustand** — auth persistence and multi-step test wizard state
- **React Hook Form** + **Zod** — form validation
- **Axios** — API client with JWT interceptors
- **Tailwind CSS v4** — UI aligned with Figma
- **Lucide React** — icons

## Getting Started

```bash
npm install
cp .env.example .env   # API URL is pre-configured for staging
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Test Credentials

- **User ID:** `vedant-admin`
- **Password:** `vedant123`

### API Base URL

```
https://admin-moderator-backend-staging.up.railway.app/api
```

Set in `.env` as `VITE_API_BASE_URL`.

## Technical Decisions

### State management (Zustand)

**Zustand** was chosen over Redux for two small global stores: `authStore` (token + user, persisted to `localStorage`) and `testWizardStore` (current test metadata, question slots, active question index). The assignment does not need complex middleware or devtools; Zustand keeps the wizard data available across route changes without prop drilling.

### API layer and auth

- A single **Axios** instance (`apiClient`) centralizes the base URL, JSON headers, and interceptors.
- **Request interceptor:** attaches `Authorization: Bearer <token>` from `localStorage`.
- **Response interceptor:** on `401`, clears auth and redirects to `/login`.
- API functions live in `src/api/index.ts` as thin wrappers returning `data.data` from the backend’s `{ status, message, data }` envelope.

### Name ↔ UUID resolution

`GET /tests/:id` returns human-readable **names** for subject and topics, while `POST`/`PUT` expect **UUIDs**. `src/utils/resolveIds.ts` maps between names and IDs using lists from `/subjects`, `/topics/subject/:id`, and `/sub-topics/multi-topics`. This avoids duplicating mapping logic in every form.

### Question workflow

- Questions are edited in **indexed slots** (`questionSlots[]`) matching `total_questions` from the test.
- Each slot holds a local draft (`localId`) until **Next** on the questions page runs `POST /questions/bulk` for new items and `PUT /tests/:id` with question IDs.
- Existing questions are loaded via `POST /questions/fetchBulk` when returning to a test.
- **+ MCQ** saves the current slot and moves to the next; if the test has no free slot, `total_questions` is incremented via the API.

### Dual layouts (Figma)

- **`AppLayout`:** sidebar navigation for Dashboard, Test Creation form, and Test Tracking.
- **`TestCreationShell`:** icon rail + question sidebar + full-width editor for the questions and publish steps, matching the Figma test-creation screens.

Shared **`UserProfileMenu`** in the header provides logout from a dropdown on both layouts.

### Forms and validation

- **React Hook Form + Zod** for login, test create/edit, and per-question MCQ forms.
- Numeric fields use `valueAsNumber` with explicit Zod number schemas (avoids `z.coerce` resolver quirks).
- **API errors** are surfaced via `getApiErrorMessage()` (e.g. duplicate test name per subject) instead of a generic alert only.

### Test Tracking vs Dashboard

- **Dashboard** focuses on CRUD: list, search, edit, delete.
- **Test Tracking** reuses `GET /tests` but adds summary cards, status filters (All / Live / In Progress / Draft), progress bars (`questions.length / total_questions`), and contextual actions (Add Questions, Continue, Publish, View).

### UI and routing

- **Tailwind CSS v4** with a consistent palette (`#4b8bf4` primary, light borders `#e8ecf1`) per Figma.
- **Protected routes** wrap authenticated pages; public login is outside the layout.
- **`vercel.json`** rewrites all paths to `index.html` for SPA hosting.

### Out of scope / UI-only

- Rich text toolbar, CSV import, and scheduled publish “Live Until” fields are **visual** only where the API does not expose matching endpoints; **Confirm** publish calls `PUT /tests/:id` with `{ status: 'live' }`.

## Project Structure

```
src/
├── api/                    # Axios client + API functions
├── components/
│   ├── layout/             # AppLayout, UserProfileMenu
│   ├── test-creation/      # Shell, sidebar, summary card, edit modal
│   └── ui/                 # Button, Input, Select, Badge, etc.
├── pages/                  # Route-level pages
├── store/                  # authStore, testWizardStore
├── types/                  # TypeScript interfaces
└── utils/                  # formatters, resolveIds, apiError, testTracking
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (port 3000) |
| `npm run build` | Typecheck + production build |
| `npm run preview` | Preview production build |

## Deployment

```bash
npm run build
```

Deploy the `dist` folder to Vercel, Netlify, or Railway. SPA routing is configured in `vercel.json`.

## Figma

Design reference: [Preproute Figma](https://www.figma.com/design/Ij7iKSIRH8berG6BJpU5Hh/Preproute-Assignment)
