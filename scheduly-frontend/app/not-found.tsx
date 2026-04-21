import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Page not found — Scheduly' }

export default function NotFound() {
  return (
    <div className="min-h-screen bg-page flex flex-col items-center justify-center px-6 text-center">
      <div className="text-[72px] font-bold text-border-muted leading-none mb-4 select-none">
        404
      </div>
      <h1 className="text-[24px] font-bold text-heading mb-2">
        Page not found
      </h1>
      <p className="text-[14px] text-body mb-8 max-w-[320px]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/dashboard"
        className={[
          'inline-flex items-center justify-center',
          'h-10 px-5 rounded',
          'bg-primary text-white text-[14px] font-semibold',
          'transition-[background-color,box-shadow] duration-[140ms] ease-out',
          'hover:bg-primary-hover hover:shadow-sm',
          'focus-visible:outline-none focus-visible:shadow-focus',
        ].join(' ')}
      >
        Back to dashboard
      </Link>
    </div>
  )
}
