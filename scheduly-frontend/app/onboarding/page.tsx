import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import AllowCalendarButton from '@/components/AllowCalendarButton'
import Icon from '@/components/Icon'

export const metadata: Metadata = { title: 'Connect your calendar — Scheduly' }

// ─── Assurance rows ───────────────────────────────────────────────────────────

const ASSURANCES: { bold: string; rest: string }[] = [
  { bold: 'Read your events',   rest: ' to spot conflicts and free time.' },
  { bold: 'Create new events',  rest: ' when you ask us to.' },
  { bold: 'Ask first',          rest: ' before moving or deleting anything.' },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CalendarPermissionPage() {
  return (
    <div className="min-h-screen bg-page flex flex-col">
      <Navbar activeLink="Dashboard" user={null} />

      <main className="flex-1 flex items-start justify-center pt-24 pb-20 px-8">
        <section className="w-full max-w-[520px] flex flex-col items-center text-center">

          {/* ── Illustration tile ── */}
          <div className="relative mb-8 inline-flex">
            <div className="w-24 h-24 rounded-[20px] bg-card border border-border-default shadow-sm flex items-center justify-center">
              {/* Custom calendar icon matching design spec exactly */}
              <svg
                width="48" height="48" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth={1.5}
                strokeLinecap="round" strokeLinejoin="round"
                className="text-heading"
              >
                <rect x="3" y="4.5" width="18" height="17" rx="2.5" />
                <path d="M16 2.5v4M8 2.5v4M3 10h18" />
                <path d="M7.5 14h2M11 14h2M14.5 14h2" />
                <path d="M7.5 17.5h2M11 17.5h2" />
              </svg>
            </div>
            {/* Status badge dot */}
            <span
              aria-hidden
              className="absolute -top-1 -right-1 w-[14px] h-[14px] rounded-full bg-primary border-[3px] border-page"
            />
          </div>

          {/* ── Heading ── */}
          <h1 className="text-[30px] leading-[38px] font-bold text-heading tracking-[-0.01em] m-0 mb-4">
            Connect your calendar
          </h1>

          {/* ── Description ── */}
          <p className="text-[15px] leading-6 text-body max-w-[460px] m-0 mb-10">
            We need access to sync your existing meetings and prevent double-booking across
            your schedules. Scheduly will only read and create events — never delete anything
            without your confirmation.
          </p>

          {/* ── Assurance card ── */}
          <div
            aria-label="What Scheduly will do"
            className="w-full max-w-[420px] bg-card border border-border-default rounded p-4 px-5 mb-9 text-left flex flex-col gap-[10px]"
          >
            {ASSURANCES.map(({ bold, rest }) => (
              <div key={bold} className="flex items-start gap-3 text-[13px] leading-5 text-body">
                {/* Green check circle */}
                <span className="mt-[1px] w-5 h-5 flex-shrink-0 rounded-full bg-success/[0.12] text-success inline-flex items-center justify-center">
                  <Icon name="check" size={12} strokeWidth={2.5} />
                </span>
                <span>
                  <strong className="text-heading font-semibold">{bold}</strong>
                  {rest}
                </span>
              </div>
            ))}
          </div>

          {/* ── Primary CTA ── */}
          <AllowCalendarButton />

          {/* ── Ghost link ── */}
          <button
            type="button"
            className={[
              'inline-flex items-center gap-[6px] mt-5',
              'bg-transparent border-0 border-b border-transparent',
              'font-sans text-[13px] text-body cursor-pointer px-0.5 py-1',
              'transition-[color,border-color] duration-[120ms] ease-out',
              'hover:text-heading hover:border-border-muted',
            ].join(' ')}
          >
            Why do we need this?
            <Icon name="chevron-right" size={14} />
          </button>

        </section>
      </main>
    </div>
  )
}
