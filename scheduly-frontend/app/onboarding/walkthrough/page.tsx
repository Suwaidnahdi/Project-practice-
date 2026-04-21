'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'

// ─── Step icon SVGs ───────────────────────────────────────────────────────────
// Each icon uses currentColor for the base strokes (inherits text-heading)
// and stroke-primary Tailwind utility for coral accent paths.

function Step1Icon() {
  return (
    <svg
      width="32" height="32" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={1.5}
      strokeLinecap="round" strokeLinejoin="round"
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      {/* Upload arrow accent — coral */}
      <path className="stroke-primary" d="M12 18V12" />
      <path className="stroke-primary" d="M9.5 14.5 12 12l2.5 2.5" />
    </svg>
  )
}

function Step2Icon() {
  return (
    <svg
      width="32" height="32" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={1.5}
      strokeLinecap="round" strokeLinejoin="round"
    >
      <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
      <path d="M16 2.5v4M8 2.5v4M3 10h18" />
      {/* Sparkle accent — coral */}
      <path className="stroke-primary" d="m13 15 .9 2.1L16 18l-2.1.9L13 21l-.9-2.1L10 18l2.1-.9z" />
      <path className="stroke-primary" strokeWidth={1.25} d="M7 13.5v1.5M7 18v-1M5.5 14.5h3M5.5 17.5h3" />
    </svg>
  )
}

function Step3Icon() {
  return (
    <svg
      width="32" height="32" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={1.5}
      strokeLinecap="round" strokeLinejoin="round"
    >
      <path d="M3 3v17a1 1 0 0 0 1 1h17" />
      {/* Trend line accent — coral */}
      <path className="stroke-primary" d="M7 15.5l4-4 3 3 5.5-6.5" />
      <path className="stroke-primary" strokeWidth={3} d="M19.5 8h0" />
      {/* Bar columns — muted */}
      <path strokeWidth={1.25} opacity={0.5} d="M7 17v1M11 13v5M14.5 15v3M19 10v8" />
    </svg>
  )
}

// ─── Step data ────────────────────────────────────────────────────────────────

const STEPS = [
  {
    icon:  <Step1Icon />,
    title: 'Upload your documents',
    desc:  'Scheduly scans your PDFs and Word files to find important dates and deadlines automatically.',
  },
  {
    icon:  <Step2Icon />,
    title: 'Smart scheduling',
    desc:  'Get AI-powered suggestions for the best time slots and instant conflict detection across your calendar.',
  },
  {
    icon:  <Step3Icon />,
    title: 'Weekly insights',
    desc:  'Every Monday, get a personalized summary of your week with productivity tips.',
  },
]

const TOTAL = STEPS.length

// ─── Progress dots ────────────────────────────────────────────────────────────

function ProgressDots({ current }: { current: number }) {
  return (
    <div className="flex justify-center gap-2 mb-10">
      {STEPS.map((_, i) => (
        <span
          key={i}
          className={[
            'h-2 rounded-full transition-[width,background-color] duration-200 ease-out',
            i === current
              ? 'w-6 bg-primary'
              : 'w-2 bg-border-muted',
          ].join(' ')}
        />
      ))}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function WalkthroughPage() {
  const [step, setStep] = useState(0)
  const router = useRouter()

  const { icon, title, desc } = STEPS[step]
  const isFirst = step === 0
  const isLast  = step === TOTAL - 1

  const handleNext = () => {
    if (isLast) {
      // TODO: replace this with real session check once backend is wired
      if (typeof window !== 'undefined') {
        localStorage.setItem('scheduly_onboarded', 'true')
      }
      router.push('/dashboard')
    } else {
      setStep(s => s + 1)
    }
  }

  return (
    <div className="min-h-screen bg-page flex flex-col">
      <Navbar activeLink="Dashboard" user={null} />

      <main className="flex-1 flex items-start justify-center pt-16 pb-20 px-8">
        {/* Outer width cap — matches step-label + card column */}
        <div className="w-full max-w-[480px]">

          {/* Step label */}
          <p className="text-center text-[11px] font-semibold tracking-[0.08em] uppercase text-body mb-3">
            Step {step + 1} of {TOTAL}
          </p>

          {/* Card */}
          <div className="bg-card border border-border-default rounded shadow-sm px-12 py-12 flex flex-col text-center sm:px-7 sm:py-9">

            <ProgressDots current={step} />

            {/* Feature icon tile */}
            <div
              aria-hidden
              className="w-16 h-16 rounded-[16px] bg-active text-heading mx-auto mb-7 inline-flex items-center justify-center"
            >
              {icon}
            </div>

            {/* Heading */}
            <h2 className="text-[22px] leading-[30px] font-bold text-heading tracking-[-0.005em] m-0 mb-3">
              {title}
            </h2>

            {/* Description */}
            <p className="text-[14px] leading-[22px] text-body mx-auto max-w-[340px] flex-1 m-0">
              {desc}
            </p>

            {/* Actions */}
            <div className="flex items-center justify-between mt-10 gap-3">

              {/* Back — invisible on step 1 to keep layout stable */}
              <button
                type="button"
                onClick={() => setStep(s => s - 1)}
                aria-hidden={isFirst}
                className={[
                  'bg-transparent border-0 border-b border-transparent',
                  'font-sans text-[14px] font-semibold text-body cursor-pointer px-1 py-2.5',
                  'transition-[color,border-color] duration-[120ms] ease-out',
                  'hover:text-heading hover:border-border-muted',
                  isFirst ? 'invisible' : '',
                ].join(' ')}
              >
                ← Back
              </button>

              {/* Next / Get started */}
              <button
                type="button"
                onClick={handleNext}
                className={[
                  'h-10 rounded bg-primary text-white',
                  'text-[14px] font-semibold border-0 cursor-pointer',
                  'transition-[background-color,box-shadow] duration-[140ms] ease-out',
                  'hover:bg-primary-hover hover:shadow-sm',
                  'active:translate-y-[0.5px]',
                  'focus-visible:outline-none focus-visible:shadow-focus',
                  isLast ? 'px-[26px]' : 'px-[22px]',
                ].join(' ')}
              >
                {isLast ? 'Get started' : 'Next'}
              </button>

            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
