import { authHeaders, setToken, clearToken } from './auth'
import type { User, CalendarEvent, AISuggestion, ExtractedEvent } from './types'

const BASE = 'http://localhost:8080'

const HOUR_H = 48
const toTop = (h: number, m: number) => (h - 7) * HOUR_H + (m / 60) * HOUR_H
const toH   = (ms: number)           => (ms / 3_600_000) * HOUR_H

function fmt12(d: Date): string {
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

function backendEventToFrontend(e: {
  id: string; title: string; start_datetime: string; end_datetime: string;
  description?: string; location?: string; is_synced?: boolean
}): CalendarEvent {
  const start = new Date(e.start_datetime)
  const end   = new Date(e.end_datetime)
  return {
    id:        e.id,
    dayIndex:  start.getDay(),
    title:     e.title,
    top:       toTop(start.getHours(), start.getMinutes()),
    height:    Math.max(toH(end.getTime() - start.getTime()), 24),
    color:     '#E04545',
    timeLabel: `${fmt12(start)} – ${fmt12(end)}`,
    dateLabel: start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
    location:  e.location ?? null,
    notes:     e.description,
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...authHeaders(), ...(init.headers ?? {}) },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail ?? `API error ${res.status}`)
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function signIn(email: string, password: string): Promise<void> {
  const form = new URLSearchParams({ username: email, password })
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  })
  if (!res.ok) throw new Error('Invalid email or password')
  const data = await res.json()
  setToken(data.access_token)
}

export async function register(email: string, password: string, fullName: string): Promise<void> {
  const data = await api<{ access_token: string }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, full_name: fullName }),
  })
  setToken(data.access_token)
}

export async function signInWithGoogle(): Promise<void> {
  // Get the Google OAuth URL from backend, then redirect
  const data = await api<{ url: string }>('/auth/google/connect')
  window.location.href = data.url
}

export async function signOut(): Promise<void> {
  await api('/auth/logout', { method: 'POST' }).catch(() => {})
  clearToken()
}

export async function getCurrentUser(): Promise<User> {
  const data = await api<{ id: string; email: string; full_name: string; google_connected: boolean }>('/auth/me')
  const parts = data.full_name.trim().split(' ')
  const initials = parts.map(p => p[0]?.toUpperCase() ?? '').join('').slice(0, 2)
  return { id: data.id, email: data.email, name: data.full_name, avatarInitials: initials }
}

// ── Calendar events ───────────────────────────────────────────────────────────

export async function getCalendarEvents(weekStart: Date): Promise<CalendarEvent[]> {
  const events = await api<{ id: string; title: string; start_datetime: string; end_datetime: string; location?: string; description?: string }[]>('/events/')
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 7)
  return events
    .filter(e => { const d = new Date(e.start_datetime); return d >= weekStart && d < weekEnd })
    .map(backendEventToFrontend)
}

export async function createCalendarEvent(event: Partial<CalendarEvent>): Promise<CalendarEvent> {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (event.dayIndex ?? 0) - now.getDay())
  const end   = new Date(start.getTime() + 3_600_000)

  const created = await api<{ id: string; title: string; start_datetime: string; end_datetime: string }>('/events/', {
    method: 'POST',
    body: JSON.stringify({
      title: event.title ?? 'New Event',
      start_datetime: start.toISOString(),
      end_datetime:   end.toISOString(),
    }),
  })
  return backendEventToFrontend(created)
}

export async function deleteCalendarEvent(id: string): Promise<void> {
  await api(`/events/${id}`, { method: 'DELETE' })
}

// ── Document upload & extraction ──────────────────────────────────────────────

export async function uploadDocument(file: File): Promise<{ fileId: string; filename: string; size: number }> {
  const form = new FormData()
  form.append('file', file)
  form.append('title', file.name)

  const res = await fetch(`${BASE}/documents/upload`, {
    method: 'POST',
    headers: authHeaders(),
    body: form,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail ?? 'Upload failed')
  }
  const data = await res.json()
  return { fileId: data.id, filename: data.title, size: file.size }
}

export async function extractDatesFromDocument(fileId: string): Promise<ExtractedEvent[]> {
  // Poll until extraction is done (status: done | failed)
  for (let i = 0; i < 30; i++) {
    const doc = await api<{ id: string; status: string }>(`/documents/${fileId}`)
    if (doc.status === 'done' || doc.status === 'failed') break
    await new Promise(r => setTimeout(r, 1000))
  }

  const dates = await api<{ id: string; extracted_datetime: string; context?: string; label?: string }[]>(
    `/documents/${fileId}/dates`
  )

  return dates.map(d => {
    const dt = new Date(d.extracted_datetime)
    return {
      id:         d.id,
      title:      d.label ?? d.context ?? 'Extracted Event',
      date:       dt.toISOString().split('T')[0],
      time:       dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      sourceFile: fileId,
      status:     'pending' as const,
    }
  })
}

export async function confirmExtractedEvents(ids: string[]): Promise<{ created: CalendarEvent[] }> {
  const created = await api<{ id: string; title: string; start_datetime: string; end_datetime: string }[]>(
    '/events/bulk',
    { method: 'POST', body: JSON.stringify({ ids }) }
  )
  return { created: created.map(backendEventToFrontend) }
}

export async function updateExtractedEvent(id: string, updates: Partial<ExtractedEvent>): Promise<ExtractedEvent> {
  const body: Record<string, unknown> = {}
  if (updates.title) body.label = updates.title
  if (updates.date || updates.time) {
    const dt = new Date(`${updates.date ?? ''}T${updates.time ?? '09:00'}`)
    body.extracted_datetime = dt.toISOString()
  }

  const d = await api<{ id: string; extracted_datetime: string; context?: string; label?: string }>(
    `/extracted/${id}`,
    { method: 'PATCH', body: JSON.stringify(body) }
  )
  const dt = new Date(d.extracted_datetime)
  return {
    id:         d.id,
    title:      d.label ?? d.context ?? 'Event',
    date:       dt.toISOString().split('T')[0],
    time:       dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
    sourceFile: id,
    status:     'pending',
  }
}

export async function skipExtractedEvent(id: string): Promise<void> {
  await api(`/extracted/${id}`, { method: 'DELETE' })
}

// ── AI suggestions ────────────────────────────────────────────────────────────

export async function getAISuggestions(): Promise<AISuggestion[]> {
  return api<AISuggestion[]>('/suggestions/')
}

export async function acceptAISuggestion(_id: string): Promise<void> {
  // Suggestions are stateless for now — just dismiss client-side
}

export async function dismissAISuggestion(_id: string): Promise<void> {
  // Suggestions are stateless for now — just dismiss client-side
}
