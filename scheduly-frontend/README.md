# Scheduly Frontend

Scheduly frontend — demo-grade Next.js app. Backend is handled separately; this repo mocks all data via `lib/mock-data.ts` and stubs all API calls in `lib/api.ts`.

---

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

The full onboarding flow runs from `/` → `/onboarding` → `/onboarding/walkthrough` → `/dashboard`. Use the Upload button in the navbar to reach `/upload`.

---

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v3 with custom design tokens |
| Icons | Lucide React (via `components/Icon.tsx` wrapper) |
| Font | Inter (Google Fonts, self-hosted via `next/font`) |
| Data | Fully mocked — `lib/mock-data.ts` |
| API | Typed stubs — `lib/api.ts` |

---

## Project structure

```
app/
  page.tsx                      Landing / sign-in
  onboarding/page.tsx           Calendar permission grant
  onboarding/walkthrough/       3-step feature walkthrough
  dashboard/page.tsx            Main calendar week view
  upload/page.tsx               Document upload & date extraction
  not-found.tsx                 404 page
  error.tsx                     Error boundary
  layout.tsx                    Root layout (Inter font, global CSS)
  globals.css                   Tailwind directives + CSS variables

components/
  Navbar.tsx                    Top navigation bar
  Sidebar.tsx                   Left sidebar with MiniMonth + calendar list
  Composer.tsx                  Natural-language event input bar
  WeekView.tsx                  7-column calendar grid
  EventDetail.tsx               Event detail modal
  AIPanel.tsx                   AI suggestions right panel
  GoogleSignInButton.tsx        Client island for Google OAuth button
  AllowCalendarButton.tsx       Client island for calendar permission button
  Icon.tsx                      Typed Lucide icon wrapper
  ui/Button.tsx                 Design-system button (variants + sizes)
  ui/Input.tsx                  Design-system input (label + helper text)
  ui/Card.tsx                   Design-system card

lib/
  types.ts                      Shared TypeScript types
  api.ts                        Typed API stubs (not implemented)
  mock-data.ts                  Seed data for all UI states

docs/
  BACKEND_INTEGRATION.md        Full API contract for the backend team
```

---

## Backend integration

All backend integration points are in `lib/api.ts`. Each function throws `'not implemented'` until the backend team wires it up. See [docs/BACKEND_INTEGRATION.md](docs/BACKEND_INTEGRATION.md) for the full contract.

---

## Known limitations

- **All data is mocked.** Events, suggestions, and extracted dates come from `lib/mock-data.ts`.
- **No authentication.** A `localStorage` flag (`scheduly_onboarded`) gates the dashboard for demo purposes only.
- **No persistence.** Adding, moving, or deleting events resets on page refresh.
- **Week view is pinned.** The demo week is pinned to Apr 12–18 2026 and the "now" indicator to 1:18 PM Thursday.
- **Scan progress is simulated.** The upload scanning animation is a fixed-duration mock.
