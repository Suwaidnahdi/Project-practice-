'use client'

import { useState, useRef, useEffect } from 'react'
import Icon from '@/components/Icon'
import { authHeaders } from '@/lib/auth'

const BASE = 'http://localhost:8080'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface ChatPanelProps {
  onClose: () => void
}

export default function ChatPanel({ onClose }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi! I'm your Scheduly assistant. I can schedule events, list your calendar, or extract dates from text. What would you like to do?" }
  ])
  const [input,   setInput]   = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send() {
    const text = input.trim()
    if (!text || loading) return

    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: text }])
    setLoading(true)

    try {
      const res = await fetch(`${BASE}/chat/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ message: text }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply ?? 'Sorry, something went wrong.' }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Could not reach the server. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 w-[380px] h-[520px] bg-card border border-border-default rounded shadow-lg flex flex-col z-50">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border-default flex-shrink-0">
        <div className="w-7 h-7 rounded-full bg-active text-primary flex items-center justify-center">
          <Icon name="sparkles" size={14} />
        </div>
        <span className="text-[14px] font-semibold text-heading flex-1">Scheduly Assistant</span>
        <button
          onClick={onClose}
          className="w-7 h-7 flex items-center justify-center border-0 bg-transparent text-body hover:text-heading cursor-pointer rounded hover:bg-card-hover transition-colors"
        >
          <Icon name="x" size={15} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={[
                'max-w-[80%] px-3 py-2 rounded text-[13px] leading-[1.5]',
                m.role === 'user'
                  ? 'bg-primary text-white'
                  : 'bg-card border border-border-default text-heading',
              ].join(' ')}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-card border border-border-default px-3 py-2 rounded text-[13px] text-body flex items-center gap-1.5">
              <Icon name="loader-2" size={12} className="animate-spin" />
              Thinking…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 px-3 py-3 border-t border-border-default flex-shrink-0">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') send() }}
          placeholder="Ask me to schedule something…"
          className="flex-1 h-9 px-3 rounded border border-border-default bg-card text-[13px] text-heading outline-none focus:border-primary transition-colors placeholder:text-body"
        />
        <button
          onClick={send}
          disabled={!input.trim() || loading}
          className="h-9 w-9 rounded bg-primary text-white border-0 flex items-center justify-center cursor-pointer hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
        >
          <Icon name="send" size={14} />
        </button>
      </div>
    </div>
  )
}
