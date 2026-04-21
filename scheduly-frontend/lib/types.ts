export type CalendarId = 'work' | 'personal' | 'health'

export interface Calendar {
  id: CalendarId
  name: string
  color: string
}

export interface CalendarEvent {
  id: number | string
  dayIndex: number  // 0=Sun ... 6=Sat
  title: string
  top: number
  height: number
  color: string
  timeLabel: string
  dateLabel: string
  location?: string | null
  videoLink?: string | null
  attendees?: Array<{ name: string; initials: string; status: string; organiser?: boolean }>
  notes?: string
}

export interface AISuggestion {
  id: string
  body: string
  detail?: string
  primary?: string
}

export interface ExtractedEvent {
  id: string
  title: string
  date: string   // ISO
  time?: string
  sourceFile: string
  status: 'pending' | 'confirmed' | 'skipped'
}

export interface User {
  id: string
  email: string
  name: string
  avatarInitials: string
}

/** Shape returned by the Composer's inline parser before it becomes a CalendarEvent. */
export interface ParsedComposerEvent {
  title: string
  dayIndex: number
  hour: number
  min: number
  when: string
  color: string
}
