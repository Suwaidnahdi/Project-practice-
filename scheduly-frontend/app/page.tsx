import type { Metadata } from 'next'
import GoogleSignInButton from '@/components/GoogleSignInButton'
import Icon, { type IconName } from '@/components/Icon'

export const metadata: Metadata = { title: 'Scheduly — AI-powered time management' }

// ─── Feature card data ────────────────────────────────────────────────────────

const FEATURES: { icon: IconName; title: string; body: string }[] = [
  {
    icon:  'file-text',
    title: 'Scan documents',
    body:  'Drop in a syllabus or brief — Scheduly pulls out the dates and adds them in seconds.',
  },
  {
    icon:  'calendar-days',
    title: 'Smart scheduling',
    body:  'Type events in plain English. Scheduly finds the slot, respects your focus time, and syncs with Google Calendar.',
  },
  {
    icon:  'trending-up',
    title: 'Weekly summaries',
    body:  'A short Sunday digest of where your time went and what\'s coming up next.',
  },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col px-10 py-8 bg-page">

      {/* ── Hero ── */}
      <main className="flex-1 flex flex-col items-center justify-center text-center py-12 px-6">

        {/* Wordmark */}
        <h1 className="font-extrabold text-heading leading-none m-0 mb-5 text-[40px] tracking-[0.22em] md:text-[56px] md:tracking-[0.28em]">
          SCHEDULY
        </h1>

        {/* Tagline */}
        <p className="text-[18px] leading-7 text-body font-normal max-w-[520px] m-0 mb-10">
          Your AI-powered time management assistant.
        </p>

        {/* Sign-in button */}
        <GoogleSignInButton />

        {/* Hint */}
        <p className="mt-[14px] text-[13px] text-body m-0">
          Free while in beta ·{' '}
          <a
            href="#"
            className="text-heading font-medium no-underline border-b border-border-default hover:border-heading transition-[border-color] duration-[120ms]"
          >
            See what&apos;s new
          </a>
        </p>

        {/* ── Feature cards ── */}
        <section
          aria-label="Features"
          className="mt-[72px] w-full max-w-[440px] md:max-w-[960px] grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {FEATURES.map(({ icon, title, body }) => (
            <article
              key={title}
              className={[
                'bg-card border border-border-default rounded shadow-sm',
                'p-6 text-left',
                'transition-[box-shadow,transform,border-color] duration-[140ms] ease-out',
                'hover:shadow-md hover:-translate-y-px hover:border-border-muted',
              ].join(' ')}
            >
              {/* Icon chip */}
              <div className="w-10 h-10 rounded bg-active text-primary inline-flex items-center justify-center mb-4">
                <Icon name={icon} size={20} strokeWidth={1.75} />
              </div>

              <h3 className="text-[15px] font-semibold text-heading leading-snug m-0 mb-1">
                {title}
              </h3>
              <p className="text-[13px] text-body leading-[1.5] m-0">
                {body}
              </p>
            </article>
          ))}
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="flex flex-col gap-3 text-center pt-8 mt-6 border-t border-border-default text-[13px] text-body md:flex-row md:items-center md:justify-between md:text-left md:gap-0">
        <span className="tracking-[0.005em]">
          © 2026 Scheduly. All rights reserved.
        </span>
        <nav aria-label="Footer">
          {(['Terms', 'Privacy', 'Documentation'] as const).map((link, i) => (
            <a
              key={link}
              href="#"
              className={[
                'text-body no-underline hover:text-heading transition-colors duration-[120ms]',
                i === 0 ? 'mx-[10px] md:mx-0 md:ml-7' : 'mx-[10px] md:ml-7',
              ].join(' ')}
            >
              {link}
            </a>
          ))}
        </nav>
      </footer>

    </div>
  )
}
