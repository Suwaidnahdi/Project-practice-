'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Icon from '@/components/Icon'
import { uploadDocument, extractDatesFromDocument, confirmExtractedEvents, updateExtractedEvent, skipExtractedEvent, getCurrentUser } from '@/lib/api'
import { getToken } from '@/lib/auth'
import type { ExtractedEvent, CalendarEvent, User } from '@/lib/types'

// ─── State machine ────────────────────────────────────────────────────────────

type UploadState =
  | { kind: 'idle' }
  | { kind: 'file-selected'; file: File }
  | { kind: 'scanning';  filename: string; filesize: number }
  | { kind: 'results';   filename: string; events: ExtractedEvent[] }
  | { kind: 'editing';   filename: string; events: ExtractedEvent[]; editingId: string }
  | { kind: 'success';   addedEvents: CalendarEvent[] }
  | { kind: 'error';     message: string }
  | { kind: 'empty';     filename: string }

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function formatFileSize(bytes: number): string {
  if (bytes < 1024)             return `${bytes} B`
  if (bytes < 1024 * 1024)      return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function validateFile(file: File): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!['pdf', 'docx', 'txt'].includes(ext))
    return 'Unsupported format. Please upload a PDF, DOCX, or TXT file.'
  if (file.size > 25 * 1024 * 1024)
    return 'File exceeds the 25 MB limit. Please try a smaller file.'
  return null
}

function formatExtractedDate(dateStr: string, time?: string): string {
  const [year, month, day] = dateStr.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  const label = d.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  })
  return time ? `${label} · ${time}` : label
}

function toCalendarEvent(e: ExtractedEvent): CalendarEvent {
  const [year, month, day] = e.date.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  return {
    id:        e.id,
    dayIndex:  d.getDay(),
    title:     e.title,
    top:       0,
    height:    48,
    color:     '#E04545',
    timeLabel: e.time ?? '',
    dateLabel: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function UploadPage() {
  const router = useRouter()

  // TODO: replace this with real session check once backend is wired
  useEffect(() => {
    if (localStorage.getItem('scheduly_onboarded') !== 'true') {
      router.replace('/')
    }
  }, [router])

  const [state,       setState]       = useState<UploadState>({ kind: 'idle' })
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [isDragging,  setIsDragging]  = useState(false)
  const [progress,    setProgress]    = useState(0)
  const [editForm,    setEditForm]    = useState({ title: '', date: '', time: '', notes: '' })

  const [user, setUser] = useState<User | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!getToken()) { router.replace('/'); return }
    getCurrentUser().then(setUser).catch(() => {})
  }, [router])

  // Animate progress bar when scanning starts
  useEffect(() => {
    if (state.kind !== 'scanning') { setProgress(0); return }
    const t = setTimeout(() => setProgress(85), 80)
    return () => clearTimeout(t)
  }, [state.kind])

  // ── File handling ──────────────────────────────────────────────────────────

  const handleFile = (file: File) => {
    const err = validateFile(file)
    if (err) { setState({ kind: 'error', message: err }); return }
    setState({ kind: 'file-selected', file })
  }

  const handleDragOver  = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true) }
  const handleDragLeave = () => setIsDragging(false)
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    // Reset so the same file can be re-selected after clearing
    e.target.value = ''
  }

  // ── Upload & scan ──────────────────────────────────────────────────────────

  const handleUpload = async () => {
    if (state.kind !== 'file-selected') return
    const { name: filename, size: filesize } = state.file

    setState({ kind: 'scanning', filename, filesize })

    try {
      const { fileId } = await uploadDocument(state.file)
      const events = await extractDatesFromDocument(fileId)
      if (events.length === 0) {
        setState({ kind: 'empty', filename })
      } else {
        setState({ kind: 'results', filename, events })
        setSelectedIds(new Set(events.map(e => e.id)))
      }
    } catch (err) {
      setState({ kind: 'error', message: err instanceof Error ? err.message : 'Upload failed' })
    }
  }

  // ── Results actions ────────────────────────────────────────────────────────

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) { next.delete(id) } else { next.add(id) }
      return next
    })

  const toggleSelectAll = () => {
    if (state.kind !== 'results' && state.kind !== 'editing') return
    const active = state.events.filter(e => e.status !== 'skipped').map(e => e.id)
    const allOn  = active.every(id => selectedIds.has(id))
    setSelectedIds(allOn ? new Set() : new Set(active))
  }

  const skipEvent = (id: string) => {
    if (state.kind !== 'results' && state.kind !== 'editing') return
    const updated = state.events.map(e =>
      e.id === id ? { ...e, status: 'skipped' as const } : e
    )
    skipExtractedEvent(id).catch(() => {})
    if (state.kind === 'results') setState({ kind: 'results', filename: state.filename, events: updated })
    else setState({ ...state, events: updated })
    setSelectedIds(prev => { const next = new Set(prev); next.delete(id); return next })
  }

  const openEdit = (id: string) => {
    if (state.kind !== 'results' && state.kind !== 'editing') return
    const ev = state.events.find(e => e.id === id)
    if (!ev) return
    setEditForm({ title: ev.title, date: ev.date, time: ev.time ?? '', notes: '' })
    setState({ kind: 'editing', filename: state.filename, events: state.events, editingId: id })
  }

  const saveEdit = () => {
    if (state.kind !== 'editing') return
    const updated = state.events.map(e =>
      e.id === state.editingId
        ? { ...e, title: editForm.title, date: editForm.date, time: editForm.time }
        : e
    )
    updateExtractedEvent(state.editingId, { title: editForm.title, date: editForm.date, time: editForm.time }).catch(() => {})
    setState({ kind: 'results', filename: state.filename, events: updated })
  }

  const closeEdit = () => {
    if (state.kind !== 'editing') return
    setState({ kind: 'results', filename: state.filename, events: state.events })
  }

  // ── Confirm simulation ─────────────────────────────────────────────────────

  const handleConfirm = async () => {
    if (state.kind !== 'results') return
    try {
      const { created } = await confirmExtractedEvents(Array.from(selectedIds))
      setState({ kind: 'success', addedEvents: created.length > 0 ? created : state.events.filter(e => selectedIds.has(e.id)).map(toCalendarEvent) })
    } catch {
      setState({ kind: 'error', message: 'Failed to add events to calendar. Please try again.' })
    }
  }

  // ─── Renders ───────────────────────────────────────────────────────────────

  const renderUploadZone = () => {
    const hasFile = state.kind === 'file-selected'
    const zoneBorder = isDragging
      ? 'border-primary bg-active'
      : hasFile
      ? 'border-primary bg-card'
      : 'border-border-muted bg-card'

    return (
      <div className="flex flex-col gap-8">
        {/* Overline + heading */}
        <div className="flex flex-col gap-3">
          <span className="text-[12px] font-semibold uppercase tracking-[0.04em] text-body">
            Step 1 of 3
          </span>
          <h1 className="text-[32px] leading-10 font-bold text-heading tracking-[-0.01em] m-0">
            Upload your document
          </h1>
          <p className="text-[15px] text-body leading-[22px] m-0">
            Upload a PDF, Word, or text file and let AI extract all the important dates for you.
          </p>
        </div>

        {/* Drop zone */}
        <div
          className={`h-[320px] w-full border-2 border-dashed rounded flex flex-col items-center justify-center gap-4 cursor-pointer transition-[border-color,background-color] duration-[120ms] select-none ${zoneBorder}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          aria-label="Upload file"
        >
          <div className="text-heading">
            <Icon name="upload-cloud" size={48} strokeWidth={1.5} />
          </div>
          <div className="text-center flex flex-col gap-1">
            <p className="m-0 text-[15px] font-semibold text-heading">
              Drag &amp; drop your file here
            </p>
            <p className="m-0 text-[15px] text-body">
              or{' '}
              <span className="text-primary font-medium border-b border-primary cursor-pointer">
                click to browse
              </span>
            </p>
          </div>
          <p className="m-0 text-[13px] text-body">
            Supported formats: PDF, DOCX, TXT — Max 25 MB
          </p>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          className="hidden"
          onChange={handleFileInput}
        />

        {/* Selected file info */}
        {hasFile && (
          <div className="flex items-center gap-2 text-[13px] -mt-4 bg-card border border-border-default rounded px-4 py-3">
            <Icon name="file-text" size={15} className="text-primary flex-shrink-0" />
            <span className="font-medium text-heading flex-1 truncate">{state.file.name}</span>
            <span className="text-body">{formatFileSize(state.file.size)}</span>
            <button
              onClick={e => { e.stopPropagation(); setState({ kind: 'idle' }) }}
              className="text-body hover:text-error transition-colors border-0 bg-transparent cursor-pointer p-0 ml-1"
              aria-label="Remove file"
            >
              <Icon name="x" size={15} />
            </button>
          </div>
        )}

        {/* Security note */}
        <div className="flex items-center gap-2 text-[13px] text-body -mt-2">
          <Icon name="lock" size={13} className="flex-shrink-0" />
          <span>Files are processed securely and deleted after 30 days.</span>
        </div>

        {/* Action row */}
        <div className="flex justify-end">
          <button
            onClick={handleUpload}
            disabled={!hasFile}
            className={[
              'h-10 px-5 rounded font-semibold text-[14px] border-0 transition-[background-color,opacity] duration-[120ms]',
              hasFile
                ? 'bg-primary text-white cursor-pointer hover:bg-primary-hover'
                : 'bg-primary text-white opacity-40 cursor-not-allowed',
            ].join(' ')}
          >
            Upload &amp; scan
          </button>
        </div>
      </div>
    )
  }

  const renderScanning = () => {
    if (state.kind !== 'scanning') return null
    return (
      <div className="flex flex-col gap-8">
        <h1 className="text-[32px] leading-10 font-bold text-heading tracking-[-0.01em] m-0">
          Scanning your document…
        </h1>

        {/* File info card */}
        <div className="bg-card border border-border-default rounded shadow-sm p-5 flex items-start gap-4">
          <div className="text-body flex-shrink-0 mt-0.5">
            <Icon name="file-text" size={24} strokeWidth={1.5} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="m-0 text-[14px] font-semibold text-heading truncate">{state.filename}</p>
            <p className="m-0 text-[13px] text-body mt-0.5">{formatFileSize(state.filesize)}</p>
            {/* Progress bar */}
            <div className="mt-4 h-1 w-full bg-border-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-[width] duration-[1800ms] ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Spinner + status */}
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <Icon name="loader-2" size={28} className="animate-spin text-primary" />
          <p className="m-0 text-[15px] text-body">
            AI is extracting dates and events from your document…
          </p>
          <p className="m-0 text-[13px] text-body">This usually takes a few seconds.</p>
        </div>
      </div>
    )
  }

  const renderResults = () => {
    if (state.kind !== 'results' && state.kind !== 'editing') return null
    const { filename, events } = state
    const activeEvents  = events.filter(e => e.status !== 'skipped')
    const allSelected   = activeEvents.length > 0 && activeEvents.every(e => selectedIds.has(e.id))
    const selectedCount = events.filter(e => selectedIds.has(e.id)).length

    return (
      <div className="max-w-[960px] w-full mx-auto flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col gap-3">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-success/[0.12] text-success px-3 py-1.5 rounded-full self-start text-[12px] font-semibold">
            <Icon name="check" size={13} strokeWidth={2.5} />
            {events.length} dates found
          </div>
          <h1 className="text-[32px] leading-10 font-bold text-heading tracking-[-0.01em] m-0">
            Review extracted dates
          </h1>
          <p className="m-0 text-[15px] text-body">
            From <span className="font-medium text-heading">{filename}</span> — confirm, edit, or skip each event before adding to your calendar.
          </p>
        </div>

        {/* Controls row */}
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer text-[14px] font-medium text-heading select-none">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleSelectAll}
              className="w-4 h-4 rounded accent-[#E04545] cursor-pointer"
            />
            Select all
          </label>
          <span className="text-[13px] text-body">
            {selectedCount} of {events.length} selected
          </span>
        </div>

        {/* Event cards */}
        <div className="flex flex-col gap-3">
          {events.map(ev => {
            const isSkipped = ev.status === 'skipped'
            const isChecked = selectedIds.has(ev.id)
            return (
              <div
                key={ev.id}
                className={`bg-card border border-border-default rounded p-5 flex items-start gap-4 transition-opacity duration-[120ms] ${isSkipped ? 'opacity-40' : ''}`}
              >
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={isChecked && !isSkipped}
                  disabled={isSkipped}
                  onChange={() => !isSkipped && toggleSelect(ev.id)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#E04545] cursor-pointer flex-shrink-0 disabled:cursor-not-allowed"
                />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="m-0 text-[15px] font-semibold text-heading">
                    {ev.title}
                    {isSkipped && (
                      <span className="ml-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-body bg-card-hover px-2 py-0.5 rounded-full">
                        Skipped
                      </span>
                    )}
                  </p>
                  <p className="m-0 mt-1 text-[14px] text-body tabular-nums">
                    {formatExtractedDate(ev.date, ev.time)}
                  </p>
                </div>

                {/* Actions */}
                {!isSkipped && (
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <button
                      onClick={() => openEdit(ev.id)}
                      className="text-[13px] font-medium text-body hover:text-primary transition-colors duration-[120ms] border-0 bg-transparent cursor-pointer p-0"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => skipEvent(ev.id)}
                      className="text-[13px] font-medium text-body hover:text-error transition-colors duration-[120ms] border-0 bg-transparent cursor-pointer p-0"
                    >
                      Skip
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Bottom-bar spacer so content doesn't hide behind fixed bar */}
        <div className="h-20" />
      </div>
    )
  }

  const renderResultsBottomBar = () => {
    if (state.kind !== 'results' && state.kind !== 'editing') return null
    const selectedCount = state.events.filter(e => selectedIds.has(e.id)).length
    return (
      <div className="flex-shrink-0 bg-card border-t border-border-default z-10">
        <div className="max-w-[960px] mx-auto px-8 py-4 flex items-center justify-between gap-4">
          <button
            onClick={() => setState({ kind: 'idle' })}
            className="text-[14px] font-semibold text-body hover:text-heading border-0 bg-transparent cursor-pointer px-1 border-b border-transparent hover:border-border-muted transition-[color,border-color] duration-[120ms]"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={selectedCount === 0}
            className={[
              'h-10 px-5 rounded font-semibold text-[14px] border-0 inline-flex items-center gap-2 transition-[background-color,opacity] duration-[120ms]',
              selectedCount > 0
                ? 'bg-primary text-white cursor-pointer hover:bg-primary-hover'
                : 'bg-primary text-white opacity-40 cursor-not-allowed',
            ].join(' ')}
          >
            <Icon name="calendar" size={15} />
            Add {selectedCount} event{selectedCount !== 1 ? 's' : ''} to calendar
          </button>
        </div>
      </div>
    )
  }

  const renderEditingModal = () => {
    if (state.kind !== 'editing') return null
    return (
      <>
        {/* Overlay */}
        <div
          className="fixed inset-0 bg-[rgba(17,24,39,0.5)] z-40"
          onClick={closeEdit}
        />
        {/* Modal */}
        <div
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[480px] bg-card rounded shadow-lg p-8 z-50"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[20px] font-bold text-heading m-0">Edit event</h2>
            <button
              onClick={closeEdit}
              className="w-8 h-8 flex items-center justify-center border-0 rounded bg-transparent text-body hover:bg-card-hover cursor-pointer transition-colors duration-[120ms]"
              aria-label="Close"
            >
              <Icon name="x" size={16} />
            </button>
          </div>

          {/* Fields */}
          <div className="flex flex-col gap-5">
            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-heading">Event title</label>
              <input
                type="text"
                value={editForm.title}
                onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                className="h-10 px-3 rounded border border-border-default bg-card text-[14px] text-heading outline-none placeholder:text-body hover:border-border-muted focus:border-primary focus:shadow-focus transition-[border-color,box-shadow] duration-[120ms]"
              />
            </div>

            {/* Date + Time row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-heading">Date</label>
                <input
                  type="date"
                  value={editForm.date}
                  onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))}
                  className="h-10 px-3 rounded border border-border-default bg-card text-[14px] text-heading outline-none hover:border-border-muted focus:border-primary focus:shadow-focus transition-[border-color,box-shadow] duration-[120ms]"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-heading">Time</label>
                <input
                  type="time"
                  value={editForm.time}
                  onChange={e => setEditForm(f => ({ ...f, time: e.target.value }))}
                  className="h-10 px-3 rounded border border-border-default bg-card text-[14px] text-heading outline-none hover:border-border-muted focus:border-primary focus:shadow-focus transition-[border-color,box-shadow] duration-[120ms]"
                />
              </div>
            </div>

            {/* Notes */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-heading">
                Notes <span className="font-normal text-body">(optional)</span>
              </label>
              <textarea
                value={editForm.notes}
                onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))}
                rows={3}
                placeholder="Add any notes…"
                className="px-3 py-2 rounded border border-border-default bg-card text-[14px] text-heading outline-none placeholder:text-body hover:border-border-muted focus:border-primary focus:shadow-focus transition-[border-color,box-shadow] duration-[120ms] resize-none"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 mt-7">
            <button
              onClick={closeEdit}
              className="h-10 px-4 rounded bg-card text-heading border border-border-default font-semibold text-[14px] cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
            >
              Cancel
            </button>
            <button
              onClick={saveEdit}
              className="h-10 px-4 rounded bg-primary text-white border-0 font-semibold text-[14px] cursor-pointer hover:bg-primary-hover transition-colors duration-[120ms]"
            >
              Save changes
            </button>
          </div>
        </div>
      </>
    )
  }

  const renderSuccess = () => {
    if (state.kind !== 'success') return null
    const { addedEvents } = state
    return (
      <div className="flex flex-col items-center text-center gap-6 max-w-[560px] w-full mx-auto">
        {/* Icon */}
        <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center text-success">
          <Icon name="check" size={40} strokeWidth={2.5} />
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="text-[32px] leading-10 font-bold text-heading tracking-[-0.01em] m-0">
            All set!
          </h1>
          <p className="m-0 text-[15px] text-body">
            {addedEvents.length} event{addedEvents.length !== 1 ? 's' : ''} have been added to your Google Calendar.
          </p>
        </div>

        {/* Summary card */}
        <div className="w-full bg-card border border-border-default rounded shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-card-hover">
            <span className="text-[10px] font-semibold uppercase tracking-[0.04em] text-body">
              Added events
            </span>
          </div>
          <div className="flex flex-col divide-y divide-card-hover">
            {addedEvents.map(ev => (
              <div key={ev.id} className="flex items-center gap-3 px-5 py-3">
                <Icon name="check" size={13} className="text-success flex-shrink-0" strokeWidth={2.5} />
                <span className="flex-1 text-[14px] font-medium text-heading text-left">{ev.title}</span>
                <span className="text-[13px] text-body tabular-nums">{ev.dateLabel}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTAs */}
        <div className="flex gap-3 w-full">
          <button
            onClick={() => {
              // TODO: deep-link to calendar.google.com once Google OAuth is wired up
              console.log('TODO: open google calendar deep link')
            }}
            className="flex-1 h-10 rounded bg-primary text-white border-0 font-semibold text-[14px] cursor-pointer inline-flex items-center justify-center gap-2 hover:bg-primary-hover transition-colors duration-[120ms]"
          >
            View in Google Calendar
            <Icon name="external-link" size={14} />
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="flex-1 h-10 rounded bg-card text-heading border border-border-default font-semibold text-[14px] cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
          >
            Back to dashboard
          </button>
        </div>

        {/* Feedback */}
        <div className="flex flex-col items-center gap-3 pt-2">
          <p className="m-0 text-[13px] text-body">Did the AI get it right?</p>
          <div className="flex gap-2">
            {(['thumbs-up', 'thumbs-down'] as const).map(icon => (
              <button
                key={icon}
                onClick={() => {
                  // TODO: send feedback signal to backend once AI feedback endpoint is ready
                  console.log('AI feedback:', icon)
                }}
                className="w-10 h-10 rounded bg-card border border-border-default text-body hover:bg-card-hover hover:text-heading transition-[background-color,color] duration-[120ms] flex items-center justify-center cursor-pointer"
                aria-label={icon === 'thumbs-up' ? 'Good results' : 'Poor results'}
              >
                <Icon name={icon} size={16} />
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const renderError = () => {
    if (state.kind !== 'error') return null
    return (
      <div className="flex flex-col items-center text-center gap-6 max-w-[480px] w-full mx-auto">
        <div className="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center text-error">
          <Icon name="alert-triangle" size={36} strokeWidth={1.75} />
        </div>
        <div className="flex flex-col gap-3">
          <h1 className="text-[32px] leading-10 font-bold text-heading tracking-[-0.01em] m-0">
            Something went wrong
          </h1>
          <p className="m-0 text-[15px] text-body">
            {state.message || "We couldn't scan your document. The file may be corrupted, password-protected, or in an unsupported format. Please try a different file."}
          </p>
        </div>
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={() => setState({ kind: 'idle' })}
            className="h-10 w-full rounded bg-primary text-white border-0 font-semibold text-[14px] cursor-pointer hover:bg-primary-hover transition-colors duration-[120ms]"
          >
            Try again
          </button>
          <button
            onClick={() => { setState({ kind: 'idle' }); setTimeout(() => fileInputRef.current?.click(), 50) }}
            className="h-10 w-full rounded bg-card text-heading border border-border-default font-semibold text-[14px] cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
          >
            Upload a different file
          </button>
        </div>
        <p className="m-0 text-[13px] text-body">
          If this keeps happening,{' '}
          <a href="#" className="text-heading font-medium no-underline border-b border-border-default hover:border-heading transition-[border-color] duration-[120ms]">
            contact support
          </a>
          .
        </p>
      </div>
    )
  }

  const renderEmpty = () => {
    if (state.kind !== 'empty') return null
    return (
      <div className="flex flex-col items-center text-center gap-6 max-w-[480px] w-full mx-auto">
        <div className="w-20 h-20 rounded-full bg-card-hover flex items-center justify-center text-body">
          <Icon name="frown" size={36} strokeWidth={1.5} />
        </div>
        <div className="flex flex-col gap-3">
          <h1 className="text-[32px] leading-10 font-bold text-heading tracking-[-0.01em] m-0">
            No dates found
          </h1>
          <p className="m-0 text-[15px] text-body">
            We scanned &ldquo;{state.filename}&rdquo; but couldn&apos;t find any dates or deadlines. Try uploading a different file, or make sure the document contains date information.
          </p>
        </div>
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={() => setState({ kind: 'idle' })}
            className="h-10 w-full rounded bg-primary text-white border-0 font-semibold text-[14px] cursor-pointer hover:bg-primary-hover transition-colors duration-[120ms]"
          >
            Upload another file
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-[14px] font-semibold text-body hover:text-heading border-0 bg-transparent cursor-pointer py-2 border-b border-transparent hover:border-border-muted transition-[color,border-color] duration-[120ms] self-center"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    )
  }

  // ─── Layout ────────────────────────────────────────────────────────────────

  const showingResults = state.kind === 'results' || state.kind === 'editing'

  const centeredMaxWidth: Record<string, string> = {
    idle:           'max-w-[720px]',
    'file-selected':'max-w-[720px]',
    scanning:       'max-w-[720px]',
    success:        'max-w-[560px]',
    error:          'max-w-[480px]',
    empty:          'max-w-[480px]',
  }

  return (
    <div className="h-screen bg-page flex flex-col overflow-hidden">
      <Navbar activeLink="Dashboard" user={user} />

      {showingResults ? (
        <>
          <main className="flex-1 overflow-y-auto px-8 py-12">
            {renderResults()}
          </main>
          {renderResultsBottomBar()}
        </>
      ) : (
        <main className="flex-1 overflow-y-auto flex items-start justify-center px-8 py-16">
          <section className={`w-full ${centeredMaxWidth[state.kind] ?? 'max-w-[720px]'}`}>
            {state.kind === 'idle'          && renderUploadZone()}
            {state.kind === 'file-selected' && renderUploadZone()}
            {state.kind === 'scanning'      && renderScanning()}
            {state.kind === 'success'       && renderSuccess()}
            {state.kind === 'error'         && renderError()}
            {state.kind === 'empty'         && renderEmpty()}
          </section>
        </main>
      )}

      {/* Editing modal overlays results */}
      {renderEditingModal()}
    </div>
  )
}
