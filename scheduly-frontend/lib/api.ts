/* eslint-disable @typescript-eslint/no-unused-vars */
import type {
  User,
  CalendarEvent,
  AISuggestion,
  ExtractedEvent,
} from './types'

/**
 * GET /api/user/me
 * Returns the currently authenticated user.
 * Backend: hook this up after Google OAuth is implemented.
 */
export async function getCurrentUser(): Promise<User> {
  throw new Error('api.getCurrentUser not implemented — backend team')
}

/**
 * POST /api/auth/google
 * Initiates the Google OAuth sign-in flow.
 * Backend: redirect to Google consent screen; handle callback at /api/auth/google/callback.
 */
export async function signInWithGoogle(): Promise<void> {
  throw new Error('api.signInWithGoogle not implemented — backend team')
}

/**
 * POST /api/auth/signout
 * Clears the session and signs the user out.
 * Backend: invalidate the server-side session / clear cookie.
 */
export async function signOut(): Promise<void> {
  throw new Error('api.signOut not implemented — backend team')
}

/**
 * GET /api/events?weekStart=<ISO date>
 * Returns all calendar events for the week starting on weekStart.
 * Backend: proxy to Google Calendar API with the user's OAuth token.
 */
export async function getCalendarEvents(_weekStart: Date): Promise<CalendarEvent[]> {
  throw new Error('api.getCalendarEvents not implemented — backend team')
}

/**
 * POST /api/events
 * Creates a new calendar event.
 * Backend: write to Google Calendar and persist in the DB.
 */
export async function createCalendarEvent(
  _event: Partial<CalendarEvent>
): Promise<CalendarEvent> {
  throw new Error('api.createCalendarEvent not implemented — backend team')
}

/**
 * DELETE /api/events/:id
 * Deletes a calendar event by ID.
 * Backend: remove from Google Calendar and the DB.
 */
export async function deleteCalendarEvent(_id: string): Promise<void> {
  throw new Error('api.deleteCalendarEvent not implemented — backend team')
}

/**
 * POST /api/documents/upload
 * Uploads a PDF or Word document for date extraction.
 * Returns a fileId to pass to extractDatesFromDocument.
 * Backend: store in S3/GCS, return a stable fileId.
 */
export async function uploadDocument(
  _file: File
): Promise<{ fileId: string; filename: string; size: number }> {
  throw new Error('api.uploadDocument not implemented — backend team')
}

/**
 * POST /api/documents/:fileId/extract
 * Runs AI date extraction on a previously uploaded document.
 * Backend: call Claude API; parse dates; return structured ExtractedEvent list.
 */
export async function extractDatesFromDocument(
  _fileId: string
): Promise<ExtractedEvent[]> {
  throw new Error('api.extractDatesFromDocument not implemented — backend team')
}

/**
 * POST /api/events/bulk
 * Confirms a set of extracted events and adds them to the calendar.
 * Backend: write each to Google Calendar; mark extracted events as confirmed.
 */
export async function confirmExtractedEvents(
  _ids: string[]
): Promise<{ created: CalendarEvent[] }> {
  throw new Error('api.confirmExtractedEvents not implemented — backend team')
}

/**
 * PATCH /api/extracted/:id
 * Updates a single extracted event (e.g. user edits the title or date before confirming).
 * Backend: update the record in the DB; do not yet write to calendar.
 */
export async function updateExtractedEvent(
  _id: string,
  _updates: Partial<ExtractedEvent>
): Promise<ExtractedEvent> {
  throw new Error('api.updateExtractedEvent not implemented — backend team')
}

/**
 * DELETE /api/extracted/:id
 * Marks an extracted event as skipped so it won't be added to the calendar.
 * Backend: set status = 'skipped' in the DB.
 */
export async function skipExtractedEvent(_id: string): Promise<void> {
  throw new Error('api.skipExtractedEvent not implemented — backend team')
}

/**
 * GET /api/suggestions
 * Returns active AI scheduling suggestions for the current user.
 * Backend: run the suggestion engine against the user's calendar; cache per-day.
 */
export async function getAISuggestions(): Promise<AISuggestion[]> {
  throw new Error('api.getAISuggestions not implemented — backend team')
}

/**
 * POST /api/suggestions/:id/accept
 * Accepts an AI suggestion, triggering the action it proposes (e.g. event creation).
 * Backend: execute the suggestion; dismiss it from the active list.
 */
export async function acceptAISuggestion(_id: string): Promise<void> {
  throw new Error('api.acceptAISuggestion not implemented — backend team')
}

/**
 * DELETE /api/suggestions/:id
 * Dismisses an AI suggestion without taking action.
 * Backend: mark as dismissed in the DB so it won't resurface.
 */
export async function dismissAISuggestion(_id: string): Promise<void> {
  throw new Error('api.dismissAISuggestion not implemented — backend team')
}
