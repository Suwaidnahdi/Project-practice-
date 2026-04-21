'use client'

import Icon from '@/components/Icon'
import type { AISuggestion } from '@/lib/types'

interface AIPanelProps {
  suggestions: AISuggestion[]
  onAccept:  (s: AISuggestion) => void
  onDismiss: (s: AISuggestion) => void
}

export default function AIPanel({ suggestions, onAccept, onDismiss }: AIPanelProps) {
  return (
    <aside className="w-[320px] flex-shrink-0 bg-card border-l border-border-default flex flex-col h-[calc(100vh-64px)]">

      {/* Header */}
      <div className="flex items-center gap-[10px] px-5 py-4 border-b border-border-default">
        <div className="text-primary flex">
          <Icon name="sparkles" size={14} />
        </div>
        <div className="text-[14px] font-semibold text-heading">AI suggestions</div>
        <span className="ml-auto text-[11px] font-semibold text-primary-hover bg-active px-2 py-0.5 rounded-full">
          {suggestions.length}
        </span>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-[10px]">
        {suggestions.length === 0 ? (
          <div className="text-center px-4 py-10 text-body">
            <div className="inline-flex w-10 h-10 items-center justify-center rounded-full bg-active text-primary mb-[10px]">
              <Icon name="sparkles" size={20} />
            </div>
            <div className="text-[14px] font-semibold text-heading mb-1">All clear</div>
            <div className="text-[12px] leading-[1.4]">
              I&apos;ll speak up if I spot a conflict or a better time for something.
            </div>
          </div>
        ) : (
          suggestions.map(s => (
            <div
              key={s.id}
              className="bg-card border border-border-default rounded shadow-sm p-[14px]"
            >
              <p className="m-0 text-[13px] leading-[1.45] text-heading font-medium">
                {s.body}
              </p>
              {s.detail && (
                <p className="m-0 mt-1.5 text-[12px] leading-[1.45] text-body">
                  {s.detail}
                </p>
              )}
              <div className="flex gap-1.5 mt-[10px]">
                <button
                  onClick={() => onAccept(s)}
                  className="h-[30px] px-3 bg-primary text-white border-0 rounded font-semibold text-[12px] cursor-pointer hover:bg-primary-hover transition-colors duration-[120ms]"
                >
                  {s.primary ?? 'Accept'}
                </button>
                <button
                  onClick={() => onDismiss(s)}
                  className="h-[30px] px-3 bg-transparent text-body border-0 rounded font-semibold text-[12px] cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </aside>
  )
}
