# Backend Integration Contract

<!-- TODO: Backend team — fill in request/response shapes, auth headers, error codes, and pagination contracts for each endpoint below. -->

This document describes every API endpoint the frontend expects. All calls are currently stubbed in [`lib/api.ts`](../lib/api.ts) and throw `'not implemented'`. Replace each stub body with a real `fetch` call once the endpoint is live.

---

## Auth

| Function | Method | Endpoint |
|----------|--------|----------|
| `signInWithGoogle()` | `POST` | `/api/auth/google` |
| `signOut()` | `POST` | `/api/auth/signout` |

---

## User

| Function | Method | Endpoint |
|----------|--------|----------|
| `getCurrentUser()` | `GET` | `/api/user/me` |

---

## Calendar events

| Function | Method | Endpoint |
|----------|--------|----------|
| `getCalendarEvents(weekStart)` | `GET` | `/api/events?weekStart=<ISO date>` |
| `createCalendarEvent(event)` | `POST` | `/api/events` |
| `deleteCalendarEvent(id)` | `DELETE` | `/api/events/:id` |

---

## Document upload & extraction

| Function | Method | Endpoint |
|----------|--------|----------|
| `uploadDocument(file)` | `POST` | `/api/documents/upload` |
| `extractDatesFromDocument(fileId)` | `POST` | `/api/documents/:id/extract` |
| `confirmExtractedEvents(ids)` | `POST` | `/api/events/bulk` |
| `updateExtractedEvent(id, updates)` | `PATCH` | `/api/extracted/:id` |
| `skipExtractedEvent(id)` | `DELETE` | `/api/extracted/:id` |

---

## AI suggestions

| Function | Method | Endpoint |
|----------|--------|----------|
| `getAISuggestions()` | `GET` | `/api/suggestions` |
| `acceptAISuggestion(id)` | `POST` | `/api/suggestions/:id/accept` |
| `dismissAISuggestion(id)` | `DELETE` | `/api/suggestions/:id` |
