'use client'

import { useState } from 'react'
import { signInWithGoogle } from '@/lib/api'

export default function AllowCalendarButton() {
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function handleClick() {
    setLoading(true)
    setError('')
    try {
      await signInWithGoogle()
      // signInWithGoogle redirects the page — nothing to do after
    } catch {
      setError('Could not connect to Google Calendar. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-2 w-full max-w-[320px]">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className={[
          'w-full h-12 rounded',
          'bg-primary text-white text-[15px] font-semibold',
          'border-0 cursor-pointer shadow-sm',
          'transition-[background-color,box-shadow,opacity] duration-[140ms] ease-out',
          'hover:bg-primary-hover hover:shadow-md active:translate-y-[0.5px]',
          'disabled:opacity-50 disabled:cursor-not-allowed',
        ].join(' ')}
      >
        {loading ? 'Redirecting to Google…' : 'Allow access'}
      </button>
      {error && <p className="text-[13px] text-error m-0 text-center">{error}</p>}
    </div>
  )
}
