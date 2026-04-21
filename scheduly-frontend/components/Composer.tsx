'use client'

import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import Icon from '@/components/Icon'
import type { ParsedComposerEvent } from '@/lib/types'

// ─── Parser (ported from UI-kit Composer.jsx) ─────────────────────────────────

const DAY_MAP: Record<string, number> = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
  thursday: 4, friday: 5, saturday: 6,
}

function parseText(t: string): ParsedComposerEvent | null {
  if (!t.trim()) return null

  const lower = t.toLowerCase()

  let dayIdx = 4 // default Thursday
  for (const [name, idx] of Object.entries(DAY_MAP)) {
    if (lower.includes(name)) { dayIdx = idx; break }
  }

  const timeMatch = lower.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/)
  let hour = 13, min = 0
  if (timeMatch) {
    hour = parseInt(timeMatch[1], 10)
    min  = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0
    const ap = timeMatch[3]
    if (ap === 'pm' && hour < 12) hour += 12
    if (ap === 'am' && hour === 12) hour = 0
  }

  const title = t
    .replace(/\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)/i, '')
    .replace(/\s+\d{1,2}(:\d{2})?\s*(am|pm)?/i, '')
    .replace(/\s+at\s+/i, ' ')
    .trim() || t.trim()

  const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayIdx]
  const h12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
  const ap  = hour >= 12 ? 'PM' : 'AM'
  const when = `${dayName} · ${h12}:${String(min).padStart(2, '0')} ${ap}`

  return {
    title:    title.replace(/^./, c => c.toUpperCase()),
    dayIndex: dayIdx,
    hour, min, when,
    color: '#E04545',
  }
}

// ─── Public ref API ──────────────────────────────────────────────────────────

export interface ComposerHandle {
  focus: () => void
}

// ─── Component ───────────────────────────────────────────────────────────────

interface ComposerProps {
  onAdd: (event: ParsedComposerEvent) => void
}

const Composer = forwardRef<ComposerHandle, ComposerProps>(function Composer({ onAdd }, ref) {
  const [text, setText]       = useState('')
  const [focused, setFocused] = useState(false)
  const inputRef              = useRef<HTMLInputElement>(null)

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
  }))

  // ⌘K / Ctrl+K → focus composer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const parsed = parseText(text)

  const submit = () => {
    if (!parsed) return
    onAdd(parsed)
    setText('')
  }

  return (
    <div
      className="bg-card border rounded transition-[border-color] duration-[120ms] ease-out"
      style={{
        borderColor: focused ? '#E04545' : '#E5E7EB',
        boxShadow: focused
          ? '0 0 0 3px rgba(224,69,69,.18), 0 4px 12px rgba(17,24,39,.08)'
          : '0 1px 2px rgba(17,24,39,.05), 0 1px 3px rgba(17,24,39,.06)',
      }}
    >
      {/* Input row */}
      <div className="flex items-center gap-3 px-3 py-2">
        <div className="text-primary w-6 h-6 flex items-center justify-center flex-shrink-0">
          <Icon name="sparkles" size={20} />
        </div>

        <input
          ref={inputRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={e => { if (e.key === 'Enter') submit() }}
          placeholder='Type an event — e.g. "Lunch with Ada Thursday 1pm"'
          className="flex-1 border-0 outline-none bg-transparent text-[14px] font-medium text-heading placeholder:text-body placeholder:font-normal py-2"
        />

        {/* Keyboard hint */}
        <div className="flex gap-0.5 flex-shrink-0">
          {['⌘', '↵'].map(k => (
            <span
              key={k}
              className="inline-flex items-center px-1.5 py-0.5 border border-border-default rounded-[4px] text-[10px] font-semibold text-body bg-page"
            >
              {k}
            </span>
          ))}
        </div>
      </div>

      {/* Preview row — visible once text parses */}
      {parsed && (
        <div className="flex items-center gap-[10px] px-[14px] py-[10px] border-t border-card-hover bg-page">
          <span className="text-[11px] font-semibold text-body uppercase tracking-[0.04em]">
            I&apos;ll add
          </span>

          {/* Event chip */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-card border border-border-default">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: parsed.color }}
            />
            <span className="text-[13px] font-semibold text-heading">{parsed.title}</span>
          </div>

          {/* When */}
          <div className="inline-flex items-center gap-1.5 text-[12px] text-body tabular-nums">
            <Icon name="clock" size={13} />
            <span>{parsed.when}</span>
          </div>

          {/* Add button */}
          <button
            type="button"
            onClick={submit}
            className="ml-auto h-[30px] px-[14px] bg-primary text-white border-0 rounded text-[13px] font-semibold cursor-pointer hover:bg-primary-hover transition-colors duration-[120ms]"
          >
            Add
          </button>
        </div>
      )}
    </div>
  )
})

export default Composer
