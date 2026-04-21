'use client'

import Icon from '@/components/Icon'
import type { CalendarEvent } from '@/lib/types'

interface EventDetailProps {
  event: CalendarEvent | null
  onClose: () => void
  onDelete: () => void
}

export default function EventDetail({ event, onClose, onDelete }: EventDetailProps) {
  if (!event) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[rgba(17,24,39,0.4)] backdrop-blur-[4px] z-50"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[440px] max-h-[80vh] overflow-y-auto bg-card rounded shadow-lg z-[51]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-[10px] px-5 pt-[18px] pb-[14px] border-b border-card-hover">
          <span
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ background: event.color }}
          />
          <div className="flex-1 text-[18px] font-semibold text-heading">
            {event.title}
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center border-0 rounded-[6px] bg-transparent text-body cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
            aria-label="Close"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Meta rows */}
        <div className="px-5 py-[14px] flex flex-col gap-[10px]">
          {/* Date + time — always present */}
          <div className="flex items-center gap-[10px] text-[13px] text-heading tabular-nums">
            <Icon name="clock" size={15} />
            <span>{event.dateLabel} · {event.timeLabel}</span>
          </div>

          {event.location && (
            <div className="flex items-center gap-[10px] text-[13px] text-heading">
              <Icon name="map-pin" size={15} />
              <span>{event.location}</span>
            </div>
          )}

          {event.videoLink && (
            <div className="flex items-center gap-[10px] text-[13px] text-heading">
              <Icon name="video" size={15} />
              <a
                href="#"
                className="text-primary-hover no-underline font-medium hover:underline"
                onClick={e => e.preventDefault()}
              >
                {event.videoLink}
              </a>
            </div>
          )}

          {event.attendees && event.attendees.length > 0 && (
            <div className="flex items-center gap-[10px] text-[13px] text-heading">
              <Icon name="users" size={15} />
              <span>{event.attendees.length} attendees</span>
            </div>
          )}
        </div>

        {/* Attendee list */}
        {event.attendees && event.attendees.length > 0 && (
          <div className="px-5 pb-[14px] pt-[14px] border-t border-card-hover flex flex-col gap-2">
            {event.attendees.map(a => (
              <div key={a.name} className="flex items-center gap-[10px]">
                <div className="w-7 h-7 rounded-full bg-card-hover text-heading flex items-center justify-center font-semibold text-[11px] flex-shrink-0">
                  {a.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-heading">{a.name}</div>
                  <div className="text-[11px] text-body">{a.status}</div>
                </div>
                {a.organiser && (
                  <span className="text-[10px] font-semibold text-body bg-card-hover px-2 py-0.5 rounded-full uppercase tracking-[0.04em]">
                    Organiser
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Notes */}
        {event.notes && (
          <div className="px-5 py-3 border-t border-card-hover">
            <div className="text-[10px] font-semibold text-body uppercase tracking-[0.04em] mb-1.5">
              Notes
            </div>
            <p className="m-0 text-[13px] leading-[1.5] text-body">{event.notes}</p>
          </div>
        )}

        {/* Footer actions */}
        <div className="flex gap-2 px-5 pt-3 pb-4 border-t border-card-hover">
          <button
            onClick={onDelete}
            className="h-9 px-3 bg-transparent text-body border-0 rounded font-semibold text-[13px] cursor-pointer inline-flex items-center gap-1.5 mr-auto hover:bg-card-hover transition-colors duration-[120ms]"
          >
            <Icon name="trash-2" size={14} />
            Delete
          </button>
          <button className="h-9 px-[14px] bg-card text-heading border border-border-default rounded font-semibold text-[13px] cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]">
            Edit
          </button>
          <button className="h-9 px-[14px] bg-primary text-white border-0 rounded font-semibold text-[13px] cursor-pointer hover:bg-primary-hover transition-colors duration-[120ms]">
            Join call
          </button>
        </div>
      </div>
    </>
  )
}
