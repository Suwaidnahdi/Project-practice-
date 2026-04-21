'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signIn, register } from '@/lib/api'

type Mode = 'signin' | 'register'

export default function GoogleSignInButton() {
  const router = useRouter()
  const [open,     setOpen]     = useState(false)
  const [mode,     setMode]     = useState<Mode>('signin')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [name,     setName]     = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'signin') {
        await signIn(email, password)
      } else {
        await register(email, password, name)
      }
      setOpen(false)
      router.push('/onboarding')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={[
          'inline-flex items-center justify-center gap-3',
          'h-[52px] px-7 rounded',
          'bg-primary text-white text-[15px] font-semibold tracking-[0.005em]',
          'border-0 cursor-pointer shadow-sm',
          'transition-[background-color,box-shadow] duration-[140ms] ease-out',
          'hover:bg-primary-hover hover:shadow-md active:translate-y-[0.5px]',
        ].join(' ')}
      >
        <span className="w-5 h-5 bg-white rounded-[4px] inline-flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
            <path fill="#4285F4" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
            <path fill="#34A853" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
            <path fill="#FBBC05" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
            <path fill="#EA4335" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C39.995 35.491 44 30.27 44 24c0-1.341-.138-2.65-.389-3.917z"/>
          </svg>
        </span>
        Sign in with Google
      </button>

      {open && (
        <>
          <div className="fixed inset-0 bg-[rgba(17,24,39,0.5)] z-40" onClick={() => setOpen(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[400px] bg-card rounded shadow-lg p-8 z-50">
            <h2 className="text-[20px] font-bold text-heading m-0 mb-6">
              {mode === 'signin' ? 'Sign in to Scheduly' : 'Create your account'}
            </h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === 'register' && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-heading">Full name</label>
                  <input
                    type="text" required value={name} onChange={e => setName(e.target.value)}
                    placeholder="Alex Liu"
                    className="h-10 px-3 rounded border border-border-default bg-card text-[14px] text-heading outline-none focus:border-primary transition-colors"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-heading">Email</label>
                <input
                  type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-10 px-3 rounded border border-border-default bg-card text-[14px] text-heading outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-heading">Password</label>
                <input
                  type="password" required value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 px-3 rounded border border-border-default bg-card text-[14px] text-heading outline-none focus:border-primary transition-colors"
                />
              </div>

              {error && <p className="text-[13px] text-error m-0">{error}</p>}

              <button
                type="submit" disabled={loading}
                className="h-10 rounded bg-primary text-white font-semibold text-[14px] border-0 cursor-pointer hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-1"
              >
                {loading ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            </form>

            <p className="text-[13px] text-body text-center mt-5 m-0">
              {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={() => { setMode(mode === 'signin' ? 'register' : 'signin'); setError('') }}
                className="text-primary font-semibold border-0 bg-transparent cursor-pointer p-0"
              >
                {mode === 'signin' ? 'Create one' : 'Sign in'}
              </button>
            </p>
          </div>
        </>
      )}
    </>
  )
}
