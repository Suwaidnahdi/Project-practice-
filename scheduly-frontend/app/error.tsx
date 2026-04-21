'use client'

import { useEffect } from 'react'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-page flex flex-col items-center justify-center px-6 text-center">
      <div
        aria-hidden
        className="w-14 h-14 rounded-full bg-error/10 flex items-center justify-center mb-5 text-error text-[24px]"
      >
        ⚠
      </div>
      <h1 className="text-[22px] font-bold text-heading mb-2">
        Something went wrong
      </h1>
      <p className="text-[14px] text-body mb-8 max-w-[320px]">
        An unexpected error occurred. You can try again or return to the dashboard.
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={reset}
          className={[
            'h-10 px-5 rounded',
            'bg-primary text-white text-[14px] font-semibold',
            'border-0 cursor-pointer',
            'transition-[background-color,box-shadow] duration-[140ms] ease-out',
            'hover:bg-primary-hover hover:shadow-sm',
            'focus-visible:outline-none focus-visible:shadow-focus',
          ].join(' ')}
        >
          Try again
        </button>
        <a
          href="/dashboard"
          className={[
            'inline-flex items-center justify-center',
            'h-10 px-5 rounded',
            'bg-card text-heading text-[14px] font-semibold',
            'border border-border-default',
            'transition-[background-color] duration-[120ms] ease-out',
            'hover:bg-card-hover',
            'focus-visible:outline-none focus-visible:shadow-focus',
          ].join(' ')}
        >
          Go to dashboard
        </a>
      </div>
    </div>
  )
}
