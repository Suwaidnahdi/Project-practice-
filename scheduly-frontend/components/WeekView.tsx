'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import type { CalendarEvent } from '@/lib/types'

// ─── Pure helpers (ported from UI-kit WeekView.jsx) ───────────────────────────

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

// ─── Constants ────────────────────────────────────────────────────────────────

const HOUR_H  = 48                                          // px per hour row
const HOURS   = Array.from({ length: 14 }, (_, i) => i + 7) // 7am–8pm
const DOW     = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
// Pinned to 1:18pm for the demo so the line lands cleanly on Thursday
const NOW_TOP = (13 - 7) * HOUR_H + (18 / 60) * HOUR_H

// ─── EventBlock ───────────────────────────────────────────────────────────────

interface EventBlockProps {
  event: CalendarEvent
  onClick: (event: CalendarEvent) => void
}

function EventBlock({ event, onClick }: EventBlockProps) {
  const [hover, setHover] = useState(false)
  const titleColor = event.color === '#E04545' ? '#C73A3A' : darker(event.color)

  return (
    <div
      className={`absolute left-1 right-1 rounded-[6px] px-2 py-1.5 cursor-pointer overflow-hidden transition-shadow duration-[120ms] ease-out ${hover ? 'shadow-md' : ''}`}
      style={{
        top:        event.top,
        height:     event.height,
        background: hexToTint(event.color, 0.12),
        borderLeft: `3px solid ${event.color}`,
      }}
      onClick={e => { e.stopPropagation(); onClick(event) }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div
        className="text-[12px] font-semibold leading-[1.2] mb-0.5 overflow-hidden text-ellipsis whitespace-nowrap"
        style={{ color: titleColor }}
      >
        {event.title}
      </div>
      {event.height >= 44 && (
        <div className="text-[10px] text-body tabular-nums">
          {event.timeLabel}
        </div>
      )}
    </div>
  )
}

// ─── WeekHeader ───────────────────────────────────────────────────────────────

interface WeekHeaderProps {
  weekStart: Date
  today:     Date
  selected:  Date
  onSelect:  (d: Date) => void
  onPrev:    () => void
  onNext:    () => void
  onToday:   () => void
}

function WeekHeader({ weekStart, today, selected, onSelect, onPrev, onNext, onToday }: WeekHeaderProps) {
  const monthName = weekStart.toLocaleString('en-US', { month: 'long', year: 'numeric' })
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    return d
  })

  return (
    <div className="px-6 pt-5 bg-card">
      {/* Month title + controls */}
      <div className="flex items-center gap-4 mb-4">
        <div className="text-[24px] font-bold text-heading tracking-[-0.005em]">
          {monthName}
        </div>

        <div className="ml-auto flex items-center gap-3">
          {/* Today */}
          <button
            onClick={onToday}
            className="h-9 px-[14px] bg-card text-heading border border-border-default rounded font-semibold text-[13px] cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
          >
            Today
          </button>

          {/* Prev / Next arrows */}
          <div className="flex bg-card border border-border-default rounded overflow-hidden">
            <button
              onClick={onPrev}
              aria-label="Previous week"
              className="w-9 h-9 flex items-center justify-center border-0 bg-transparent text-body cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
            >
              <Icon name="chevron-left" size={16} />
            </button>
            <button
              onClick={onNext}
              aria-label="Next week"
              className="w-9 h-9 flex items-center justify-center border-0 bg-transparent text-body cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
            >
              <Icon name="chevron-right" size={16} />
            </button>
          </div>

          {/* View tabs */}
          <div className="flex bg-card-hover rounded p-[3px]">
            {(['Day', 'Week', 'Month'] as const).map(v => (
              <div
                key={v}
                className={`px-3 py-1.5 text-[12px] font-semibold rounded-[6px] cursor-pointer ${
                  v === 'Week' ? 'bg-card text-heading shadow-xs' : 'text-body'
                }`}
              >
                {v}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Day-of-week row */}
      <div className="flex border-b border-border-default">
        {/* Spacer aligns with hour gutter */}
        <div className="w-14 flex-shrink-0" />

        {days.map((d, i) => {
          const isToday = d.toDateString() === today.toDateString()
          const isSel   = d.toDateString() === selected.toDateString()
          return (
            <div
              key={i}
              onClick={() => onSelect(d)}
              className="flex-1 py-2 pb-3 text-center cursor-pointer border-l border-border-default px-1"
            >
              <div className="text-[11px] font-semibold text-body uppercase tracking-[0.04em] mb-1">
                {DOW[d.getDay()]}
              </div>
              <div
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-[16px] font-semibold tabular-nums ${
                  isToday
                    ? 'bg-primary text-white'
                    : isSel
                    ? 'bg-active text-primary-hover'
                    : 'text-heading'
                }`}
              >
                {d.getDate()}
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
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    return d
  })

  return (
    <div className="flex-1 flex flex-col bg-card min-w-0">
      <WeekHeader
        weekStart={weekStart} today={today} selected={selected}
        onSelect={onSelect} onPrev={onPrev} onNext={onNext} onToday={onToday}
      />

      {/* Scrollable grid */}
      <div className="flex-1 overflow-auto">
        <div className="flex min-h-full">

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
            const dayEvents = events.filter(e => e.dayIndex === colIdx)
            const isToday   = d.toDateString() === today.toDateString()

            return (
              <div
                key={colIdx}
                className={`flex-1 relative border-r border-border-default min-w-0 ${
                  colIdx === 0 ? 'border-l border-border-default' : ''
                }`}
              >
                {/* Hour lines */}
                {HOURS.map(h => (
                  <div
                    key={h}
                    className="border-b border-card-hover"
                    style={{ height: HOUR_H }}
                  />
                ))}

                {/* Event blocks */}
                {dayEvents.map(ev => (
                  <EventBlock key={ev.id} event={ev} onClick={onEventClick} />
                ))}

                {/* "Now" indicator — pinned to 1:18pm for demo */}
                {isToday && (
                  <div
                    className="absolute left-0 right-0 border-t-2 border-primary pointer-events-none z-[2]"
                    style={{ top: NOW_TOP }}
                  >
                    <div className="absolute -left-[5px] -top-[6px] w-[10px] h-[10px] rounded-full bg-primary" />
                  </div>
                )}
              </div>
            )
          })}

        </div>
      </div>
    </div>
  )
}
