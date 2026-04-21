'use client'

// TODO: replace MOCK_* with api.getCalendarEvents(weekStart) + api.getAISuggestions()
//       once the backend is ready. Wire up in a useEffect that re-fetches when weekStart changes.

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar      from '@/components/Navbar'
import Sidebar     from '@/components/Sidebar'
import Composer, { type ComposerHandle } from '@/components/Composer'
import WeekView    from '@/components/WeekView'
import EventDetail from '@/components/EventDetail'
import AIPanel     from '@/components/AIPanel'
import { MOCK_USER, MOCK_CALENDARS, MOCK_EVENTS, MOCK_SUGGESTIONS } from '@/lib/mock-data'
import type { CalendarEvent, AISuggestion, CalendarId, ParsedComposerEvent } from '@/lib/types'

// ─── Layout constants (mirror mock-data helpers) ──────────────────────────────

const HOUR_H  = 48
const toTop   = (h: number, m: number) => (h - 7) * HOUR_H + (m / 60) * HOUR_H
const toH     = (durMin: number)        => (durMin / 60) * HOUR_H

// Seed week / today — matches mock data
const SEED_WEEK_START = new Date(2026, 3, 12) // Sun Apr 12 2026
const SEED_TODAY      = new Date(2026, 3, 16) // Thu Apr 16 2026

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const router = useRouter()

  // TODO: replace this with real session check once backend is wired
  useEffect(() => {
    if (localStorage.getItem('scheduly_onboarded') !== 'true') {
      router.replace('/')
    }
  }, [router])

  const [events,      setEvents]      = useState<CalendarEvent[]>(MOCK_EVENTS)
  const [suggestions, setSuggestions] = useState<AISuggestion[]>(MOCK_SUGGESTIONS)
  const [weekStart,   setWeekStart]   = useState<Date>(SEED_WEEK_START)
  const [selected,    setSelected]    = useState<Date>(SEED_TODAY)
  const [activeCalId, setActiveCalId] = useState<CalendarId>('work')
  const [openEvent,   setOpenEvent]   = useState<CalendarEvent | null>(null)

  const composerRef = useRef<ComposerHandle>(null)

  // ── Week navigation ────────────────────────────────────────────────────────
  const prevWeek = () => setWeekStart(d => { const n = new Date(d); n.setDate(n.getDate() - 7); return n })
  const nextWeek = () => setWeekStart(d => { const n = new Date(d); n.setDate(n.getDate() + 7); return n })
  const goToday  = () => { setWeekStart(SEED_WEEK_START); setSelected(SEED_TODAY) }

  // ── Composer → add event ──────────────────────────────────────────────────
  const addFromComposer = (parsed: ParsedComposerEvent) => {
    const maxId = events.reduce((max, e) => Math.max(max, Number(e.id)), 0)
    setEvents(prev => [...prev, {
      id:        maxId + 1,
      dayIndex:  parsed.dayIndex,
      title:     parsed.title,
      top:       toTop(parsed.hour, parsed.min),
      height:    toH(60),
      color:     parsed.color,
      timeLabel: parsed.when,
      dateLabel: parsed.when,
    }])
  }

  // ── AI suggestion actions ─────────────────────────────────────────────────
  const acceptSuggestion = (s: AISuggestion) => {
    const maxId = events.reduce((max, e) => Math.max(max, Number(e.id)), 0)

    if (s.id === 's1') {
      // Add "Call with Priya" at 2:30pm Thursday
      setEvents(prev => [...prev, {
        id: maxId + 1, dayIndex: 4,
        title: 'Call with Priya',
        top: toTop(14, 30), height: toH(30),
        color: '#E04545', timeLabel: '2:30 – 3:00 PM', dateLabel: 'Thu, Apr 16',
      }])
    }
    if (s.id === 's2') {
      // Move product review (id=6) to Monday 10am
      setEvents(prev => prev.map(e =>
        e.id === 6
          ? { ...e, dayIndex: 1, top: toTop(10, 0), timeLabel: '10:00 – 11:00 AM', dateLabel: 'Mon, Apr 13' }
          : e
      ))
    }
    if (s.id === 's3') {
      // Block 2h focus time Friday 9–11am
      setEvents(prev => [...prev, {
        id: maxId + 1, dayIndex: 5,
        title: 'Focus time',
        top: toTop(9, 0), height: toH(120),
        color: '#10B981', timeLabel: '9:00 – 11:00 AM', dateLabel: 'Fri, Apr 17',
      }])
    }

    setSuggestions(prev => prev.filter(x => x.id !== s.id))
  }

  const dismissSuggestion = (s: AISuggestion) =>
    setSuggestions(prev => prev.filter(x => x.id !== s.id))

  // ── Event detail actions ───────────────────────────────────────────────────
  const deleteEvent = () => {
    if (!openEvent) return
    setEvents(prev => prev.filter(e => e.id !== openEvent.id))
    setOpenEvent(null)
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">

      <Navbar activeLink="Dashboard" user={MOCK_USER} hasNotifications />

      <div className="flex flex-1 min-h-0">

        <Sidebar
          calendars={MOCK_CALENDARS}
          activeCalendarId={activeCalId}
          onSelectCalendar={setActiveCalId}
          onNewEvent={() => composerRef.current?.focus()}
        />

        {/* Main content area */}
        <main className="flex-1 flex flex-col min-w-0 bg-card overflow-hidden">
          {/* Composer bar */}
          <div className="px-6 pt-4 pb-0 bg-card flex-shrink-0">
            <Composer ref={composerRef} onAdd={addFromComposer} />
          </div>

          {/* Week grid — fills remaining height */}
          <WeekView
            weekStart={weekStart}
            today={SEED_TODAY}
            selected={selected}
            events={events}
            onSelect={setSelected}
            onPrev={prevWeek}
            onNext={nextWeek}
            onToday={goToday}
            onEventClick={setOpenEvent}
          />
        </main>

        <AIPanel
          suggestions={suggestions}
          onAccept={acceptSuggestion}
          onDismiss={dismissSuggestion}
        />

      </div>

      {/* Event detail modal */}
      {openEvent && (
        <EventDetail
          event={openEvent}
          onClose={() => setOpenEvent(null)}
          onDelete={deleteEvent}
        />
      )}

    </div>
  )
}
