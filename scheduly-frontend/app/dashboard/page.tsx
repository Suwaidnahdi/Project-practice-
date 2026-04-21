'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar      from '@/components/Navbar'
import Sidebar     from '@/components/Sidebar'
import Composer, { type ComposerHandle } from '@/components/Composer'
import WeekView    from '@/components/WeekView'
import EventDetail from '@/components/EventDetail'
import AIPanel     from '@/components/AIPanel'
import ChatPanel   from '@/components/ChatPanel'
import Icon        from '@/components/Icon'
import { MOCK_CALENDARS } from '@/lib/mock-data'
import { getCalendarEvents, deleteCalendarEvent, getAISuggestions, acceptAISuggestion, dismissAISuggestion, getCurrentUser } from '@/lib/api'
import { getToken } from '@/lib/auth'
import type { CalendarEvent, AISuggestion, CalendarId, ParsedComposerEvent, User } from '@/lib/types'

const HOUR_H  = 48
const toTop   = (h: number, m: number) => (h - 7) * HOUR_H + (m / 60) * HOUR_H
const toH     = (durMin: number)        => (durMin / 60) * HOUR_H

export default function DashboardPage() {
  const router = useRouter()

  const [user,        setUser]        = useState<User | null>(null)
  const [events,      setEvents]      = useState<CalendarEvent[]>([])
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([])
  const [weekStart,   setWeekStart]   = useState<Date>(() => {
    const d = new Date(); d.setDate(d.getDate() - d.getDay()); return d
  })
  const [selected,    setSelected]    = useState<Date>(new Date())
  const [activeCalId, setActiveCalId] = useState<CalendarId>('work')
  const [openEvent,   setOpenEvent]   = useState<CalendarEvent | null>(null)
  const [chatOpen,    setChatOpen]    = useState(false)

  const composerRef = useRef<ComposerHandle>(null)

  useEffect(() => {
    if (!getToken()) { router.replace('/'); return }
    if (localStorage.getItem('scheduly_onboarded') !== 'true') { router.replace('/'); return }

    getCurrentUser().then(setUser).catch(() => { router.replace('/') })
    getCalendarEvents(weekStart).then(setEvents).catch(() => {})
    getAISuggestions().then(setSuggestions).catch(() => {})
  }, [router])

  const prevWeek = () => setWeekStart(d => { const n = new Date(d); n.setDate(n.getDate() - 7); return n })
  const nextWeek = () => setWeekStart(d => { const n = new Date(d); n.setDate(n.getDate() + 7); return n })
  const goToday  = () => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); setWeekStart(d); setSelected(new Date()) }

  const goToDate = (date: Date) => {
    const ws = new Date(date)
    ws.setDate(date.getDate() - date.getDay())
    ws.setHours(0, 0, 0, 0)
    setWeekStart(ws)
    setSelected(date)
  }

  useEffect(() => {
    if (!getToken()) return
    getCalendarEvents(weekStart).then(setEvents).catch(() => {})
  }, [weekStart])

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

  const acceptSuggestion = async (s: AISuggestion) => {
    await acceptAISuggestion(s.id).catch(() => {})
    setSuggestions(prev => prev.filter(x => x.id !== s.id))
  }

  const dismissSuggestion = async (s: AISuggestion) => {
    await dismissAISuggestion(s.id).catch(() => {})
    setSuggestions(prev => prev.filter(x => x.id !== s.id))
  }

  const deleteEvent = async () => {
    if (!openEvent) return
    await deleteCalendarEvent(String(openEvent.id)).catch(() => {})
    setEvents(prev => prev.filter(e => e.id !== openEvent.id))
    setOpenEvent(null)
  }

  const today = new Date()

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Navbar activeLink="Dashboard" user={user} hasNotifications />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          calendars={MOCK_CALENDARS}
          activeCalendarId={activeCalId}
          onSelectCalendar={setActiveCalId}
          onNewEvent={() => composerRef.current?.focus()}
          selected={selected}
          onDateSelect={goToDate}
        />

        <main className="flex-1 flex flex-col min-w-0 min-h-0 bg-card overflow-hidden">
          <div className="px-6 pt-4 pb-0 bg-card flex-shrink-0">
            <Composer ref={composerRef} onAdd={addFromComposer} />
          </div>

          <WeekView
            weekStart={weekStart}
            today={today}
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

      {openEvent && (
        <EventDetail
          event={openEvent}
          onClose={() => setOpenEvent(null)}
          onDelete={deleteEvent}
        />
      )}

      {/* Floating chat button */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-primary text-white border-0 shadow-lg flex items-center justify-center cursor-pointer hover:bg-primary-hover transition-colors z-40"
          aria-label="Open AI assistant"
        >
          <Icon name="message-circle" size={20} />
        </button>
      )}

      {chatOpen && <ChatPanel onClose={() => setChatOpen(false)} />}
    </div>
  )
}
