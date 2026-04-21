'use client'

import { useState, useEffect } from 'react'
import type { Calendar, CalendarId } from '@/lib/types'
import Icon from '@/components/Icon'

// ─── Mini month ─────────────────────────────────────────────────────────────

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const DOW_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

interface MiniMonthProps {
  selected: Date
  today: Date
  onSelect: (date: Date) => void
}

function MiniMonth({ selected, today, onSelect }: MiniMonthProps) {
  const [year, setYear]   = useState(selected.getFullYear())
  const [month, setMonth] = useState(selected.getMonth())

  useEffect(() => {
    setYear(selected.getFullYear())
    setMonth(selected.getMonth())
  }, [selected])

  const firstDayOfWeek = new Date(year, month, 1).getDay()
  const daysInMonth    = new Date(year, month + 1, 0).getDate()

  const cells: (number | null)[] = []
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else setMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else setMonth(m => m + 1)
  }

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

  return (
    <div className="py-1 pb-3 border-b border-border-default mb-2">
      {/* Month header */}
      <div className="flex items-center mb-2">
        <span className="text-[13px] font-semibold text-heading whitespace-nowrap">
          {MONTH_NAMES[month]} {year}
        </span>
        <div className="ml-auto flex gap-0.5">
          <button
            onClick={prevMonth}
            className="w-6 h-6 flex items-center justify-center rounded border-0 bg-transparent text-body cursor-pointer hover:bg-card-hover transition-colors"
            aria-label="Previous month"
          >
            <Icon name="chevron-left" size={14} />
          </button>
          <button
            onClick={nextMonth}
            className="w-6 h-6 flex items-center justify-center rounded border-0 bg-transparent text-body cursor-pointer hover:bg-card-hover transition-colors"
            aria-label="Next month"
          >
            <Icon name="chevron-right" size={14} />
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {/* Day-of-week labels */}
        {DOW_LABELS.map((d, i) => (
          <div
            key={`dow-${i}`}
            className="text-[10px] font-semibold text-[#9CA3AF] text-center py-1"
          >
            {d}
          </div>
        ))}

        {/* Day cells */}
        {cells.map((d, i) => {
          if (d === null) return <div key={`empty-${i}`} />

          const date    = new Date(year, month, d)
          const isSel   = isSameDay(date, selected)
          const isToday = isSameDay(date, today)

          return (
            <div
              key={`day-${d}`}
              onClick={() => onSelect(date)}
              className={[
                'h-[26px] flex items-center justify-center text-[12px] rounded cursor-pointer',
                '[font-variant-numeric:tabular-nums]',
                isSel
                  ? 'bg-primary text-white font-semibold'
                  : isToday
                  ? 'bg-active text-primary-hover font-semibold'
                  : 'text-heading hover:bg-card-hover',
              ].join(' ')}
            >
              {d}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Sidebar item ────────────────────────────────────────────────────────────

interface SidebarItemProps {
  label: string
  icon?: React.ReactNode
  dot?: string   // hex color for the calendar dot
  active?: boolean
  onClick?: () => void
}

function SidebarItem({ label, icon, dot, active = false, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={[
        'w-full h-9 px-3 flex items-center gap-[10px] rounded border-0',
        'text-[13px] cursor-pointer transition-colors duration-[120ms] ease-out',
        active
          ? 'bg-active text-primary-hover font-semibold'
          : 'bg-transparent text-body font-medium hover:bg-card-hover hover:text-heading',
      ].join(' ')}
    >
      {dot ? (
        <span
          className="w-[10px] h-[10px] rounded-full flex-shrink-0"
          style={{ background: dot }}
        />
      ) : (
        icon
      )}
      <span>{label}</span>
    </button>
  )
}

// ─── Section label ────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-semibold tracking-[0.06em] uppercase text-[#9CA3AF] px-3 pt-[14px] pb-1">
      {children}
    </div>
  )
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────

interface SidebarProps {
  calendars: Calendar[]
  activeCalendarId: CalendarId
  onSelectCalendar: (id: CalendarId) => void
  onNewEvent: () => void
  selected: Date
  onDateSelect: (date: Date) => void
}

export default function Sidebar({
  calendars,
  activeCalendarId,
  onSelectCalendar,
  onNewEvent,
  selected,
  onDateSelect,
}: SidebarProps) {
  const today = new Date()

  return (
    <aside className="w-sidebar flex-shrink-0 bg-card border-r border-border-default p-4 flex flex-col gap-1.5 h-[calc(100vh-64px)] overflow-y-auto">
      {/* New event CTA */}
      <button
        onClick={onNewEvent}
        className="w-full h-10 mb-2 flex items-center justify-center gap-2 rounded bg-primary text-white text-[14px] font-semibold border-0 cursor-pointer transition-colors duration-[120ms] hover:bg-primary-hover"
      >
        <Icon name="plus" size={16} />
        New event
      </button>

      {/* Mini month */}
      <MiniMonth selected={selected} today={today} onSelect={onDateSelect} />

      {/* Calendars */}
      <SectionLabel>Calendars</SectionLabel>
      {calendars.map(cal => (
        <SidebarItem
          key={cal.id}
          label={cal.name}
          dot={cal.color}
          active={activeCalendarId === cal.id}
          onClick={() => onSelectCalendar(cal.id)}
        />
      ))}

      {/* Views */}
      <SectionLabel>Views</SectionLabel>
      <SidebarItem
        label="Week"
        icon={<Icon name="calendar" size={16} />}
        active
      />
      <SidebarItem
        label="Day"
        icon={<Icon name="calendar" size={16} />}
      />
      <SidebarItem
        label="Month"
        icon={<Icon name="calendar" size={16} />}
      />
    </aside>
  )
}
