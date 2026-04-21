'use client'

import { useState, useEffect } from 'react'
import Icon from '@/components/Icon'
import type { CalendarEvent } from '@/lib/types'

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function formatHour(h: number): string {
  if (h === 0)  return '12 AM'
  if (h === 12) return '12 PM'
  return h > 12 ? `${h - 12} PM` : `${h} AM`
}

export function hexToTint(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >>  8) & 255
  const b =  n        & 255
  return `rgba(${r},${g},${b},${alpha})`
}

function darker(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.max(0, ((n >> 16) & 255) - 40)
  const g = Math.max(0, ((n >>  8) & 255) - 40)
  const b = Math.max(0,  (n        & 255) - 40)
  return `rgb(${r},${g},${b})`
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
}

// ─── Constants ────────────────────────────────────────────────────────────────

const HOUR_H = 48
const HOURS  = Array.from({ length: 18 }, (_, i) => i + 6) // 6am–11pm
const DOW    = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

type ViewMode = 'Day' | 'Week' | 'Month'

// ─── EventBlock ───────────────────────────────────────────────────────────────

function EventBlock({ event, onClick }: { event: CalendarEvent; onClick: (e: CalendarEvent) => void }) {
  const [hover, setHover] = useState(false)
  const titleColor = event.color === '#E04545' ? '#C73A3A' : darker(event.color)
  return (
    <div
      className={`absolute left-1 right-1 rounded-[6px] px-2 py-1.5 cursor-pointer overflow-hidden transition-shadow duration-[120ms] ease-out ${hover ? 'shadow-md' : ''}`}
      style={{ top: event.top, height: event.height, background: hexToTint(event.color, 0.12), borderLeft: `3px solid ${event.color}` }}
      onClick={e => { e.stopPropagation(); onClick(event) }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="text-[12px] font-semibold leading-[1.2] mb-0.5 overflow-hidden text-ellipsis whitespace-nowrap" style={{ color: titleColor }}>
        {event.title}
      </div>
      {event.height >= 44 && (
        <div className="text-[10px] text-body tabular-nums">{event.timeLabel}</div>
      )}
    </div>
  )
}

// ─── NowLine ─────────────────────────────────────────────────────────────────

function NowLine() {
  const [top, setTop] = useState<number | null>(null)

  useEffect(() => {
    function update() {
      const now = new Date()
      const t = (now.getHours() - 6) * HOUR_H + (now.getMinutes() / 60) * HOUR_H
      setTop(t)
    }
    update()
    const id = setInterval(update, 60_000)
    return () => clearInterval(id)
  }, [])

  if (top === null || top < 0) return null
  return (
    <div className="absolute left-0 right-0 border-t-2 border-primary pointer-events-none z-[2]" style={{ top }}>
      <div className="absolute -left-[5px] -top-[6px] w-[10px] h-[10px] rounded-full bg-primary" />
    </div>
  )
}

// ─── TimeGrid (shared by Day + Week) ─────────────────────────────────────────

function TimeGrid({
  days, today, events, showToday, onEventClick,
}: {
  days: Date[]
  today: Date
  events: CalendarEvent[]
  showToday: boolean
  onEventClick: (e: CalendarEvent) => void
}) {
  return (
    <div className="flex min-w-0">
      {/* Hour gutter */}
      <div className="w-14 flex-shrink-0 border-r border-border-default">
        {HOURS.map(h => (
          <div
            key={h}
            className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-[0.04em] text-right pr-2"
            style={{ height: HOUR_H, transform: 'translateY(-6px)' }}
          >
            {formatHour(h)}
          </div>
        ))}
      </div>

      {/* Day columns */}
      {days.map((d, colIdx) => {
        const isToday    = isSameDay(d, today)
        const dayOfWeek  = d.getDay()
        const dayEvents  = events.filter(e => e.dayIndex === dayOfWeek)

        return (
          <div
            key={colIdx}
            className={`flex-1 relative border-r border-border-default min-w-0 ${colIdx === 0 ? 'border-l border-border-default' : ''}`}
          >
            {HOURS.map(h => (
              <div key={h} className="border-b border-card-hover" style={{ height: HOUR_H }} />
            ))}
            {dayEvents.map(ev => (
              <EventBlock key={ev.id} event={ev} onClick={onEventClick} />
            ))}
            {isToday && showToday && <NowLine />}
          </div>
        )
      })}
    </div>
  )
}

// ─── MonthView ────────────────────────────────────────────────────────────────

function MonthView({
  weekStart, today, selected, events, onSelect,
}: {
  weekStart: Date
  today: Date
  selected: Date
  events: CalendarEvent[]
  onSelect: (d: Date) => void
}) {
  const year  = weekStart.getFullYear()
  const month = weekStart.getMonth()

  const firstDow  = new Date(year, month, 1).getDay()
  const daysInMon = new Date(year, month + 1, 0).getDate()

  const cells: (Date | null)[] = []
  for (let i = 0; i < firstDow; i++) cells.push(null)
  for (let d = 1; d <= daysInMon; d++) cells.push(new Date(year, month, d))
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <div className="flex-1 overflow-auto p-4">
      {/* DOW header */}
      <div className="grid grid-cols-7 mb-1">
        {DOW.map(d => (
          <div key={d} className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-[0.04em] text-center py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 border-l border-t border-border-default">
        {cells.map((d, i) => {
          if (!d) return <div key={`e-${i}`} className="border-r border-b border-border-default h-28" />
          const isToday = isSameDay(d, today)
          const isSel   = isSameDay(d, selected)
          const dow     = d.getDay()
          const dayEvs  = events.filter(e => e.dayIndex === dow)

          return (
            <div
              key={`d-${i}`}
              onClick={() => onSelect(d)}
              className="border-r border-b border-border-default h-28 p-1.5 cursor-pointer hover:bg-card-hover transition-colors"
            >
              <div className={`w-7 h-7 flex items-center justify-center rounded-full text-[13px] font-semibold mb-1 ${
                isToday ? 'bg-primary text-white' : isSel ? 'bg-active text-primary-hover' : 'text-heading'
              }`}>
                {d.getDate()}
              </div>
              <div className="flex flex-col gap-0.5 overflow-hidden">
                {dayEvs.slice(0, 3).map(ev => (
                  <div
                    key={ev.id}
                    className="text-[10px] font-semibold truncate rounded px-1"
                    style={{ background: hexToTint(ev.color, 0.15), color: darker(ev.color) }}
                  >
                    {ev.title}
                  </div>
                ))}
                {dayEvs.length > 3 && (
                  <div className="text-[10px] text-body">+{dayEvs.length - 3} more</div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── WeekView ─────────────────────────────────────────────────────────────────

interface WeekViewProps {
  weekStart:    Date
  today:        Date
  selected:     Date
  events:       CalendarEvent[]
  onSelect:     (d: Date) => void
  onPrev:       () => void
  onNext:       () => void
  onToday:      () => void
  onEventClick: (event: CalendarEvent) => void
}

export default function WeekView({
  weekStart, today, selected, events,
  onSelect, onPrev, onNext, onToday, onEventClick,
}: WeekViewProps) {
  const [view, setView] = useState<ViewMode>('Week')

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart); d.setDate(d.getDate() + i); return d
  })
  const dayDays = [selected]

  const monthName = (view === 'Month'
    ? new Date(weekStart.getFullYear(), weekStart.getMonth(), 1)
    : weekStart
  ).toLocaleString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="flex-1 flex flex-col bg-card min-w-0 min-h-0">

      {/* ── Header ── */}
      <div className="px-6 pt-5 bg-card flex-shrink-0">
        <div className="flex items-center gap-4 mb-4">
          <div className="text-[24px] font-bold text-heading tracking-[-0.005em]">{monthName}</div>

          <div className="ml-auto flex items-center gap-3">
            <button
              onClick={onToday}
              className="h-9 px-[14px] bg-card text-heading border border-border-default rounded font-semibold text-[13px] cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
            >
              Today
            </button>

            <div className="flex bg-card border border-border-default rounded overflow-hidden">
              <button onClick={onPrev} aria-label="Previous" className="w-9 h-9 flex items-center justify-center border-0 bg-transparent text-body cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]">
                <Icon name="chevron-left" size={16} />
              </button>
              <button onClick={onNext} aria-label="Next" className="w-9 h-9 flex items-center justify-center border-0 bg-transparent text-body cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]">
                <Icon name="chevron-right" size={16} />
              </button>
            </div>

            {/* View tabs */}
            <div className="flex bg-card-hover rounded p-[3px]">
              {(['Day', 'Week', 'Month'] as const).map(v => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-3 py-1.5 text-[12px] font-semibold rounded-[6px] border-0 cursor-pointer transition-colors duration-[120ms] ${
                    v === view ? 'bg-card text-heading shadow-xs' : 'bg-transparent text-body hover:text-heading'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Day-of-week row (not shown in month view) */}
        {view !== 'Month' && (
          <div className="flex border-b border-border-default">
            <div className="w-14 flex-shrink-0" />
            {(view === 'Week' ? weekDays : dayDays).map((d, i) => {
              const isToday = isSameDay(d, today)
              const isSel   = isSameDay(d, selected)
              return (
                <div
                  key={i}
                  onClick={() => onSelect(d)}
                  className="flex-1 py-2 pb-3 text-center cursor-pointer border-l border-border-default px-1"
                >
                  <div className="text-[11px] font-semibold text-body uppercase tracking-[0.04em] mb-1">
                    {DOW[d.getDay()]}
                  </div>
                  <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-[16px] font-semibold tabular-nums ${
                    isToday ? 'bg-primary text-white' : isSel ? 'bg-active text-primary-hover' : 'text-heading'
                  }`}>
                    {d.getDate()}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Body ── */}
      {view === 'Month' ? (
        <MonthView weekStart={weekStart} today={today} selected={selected} events={events} onSelect={onSelect} />
      ) : (
        <div className="flex-1 overflow-auto min-h-0">
          <TimeGrid
            days={view === 'Week' ? weekDays : dayDays}
            today={today}
            events={events}
            showToday={true}
            onEventClick={onEventClick}
          />
        </div>
      )}
    </div>
  )
}
