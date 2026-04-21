'use client'

import { useRouter } from 'next/navigation'

export default function GoogleSignInButton() {
  const router = useRouter()

  function handleClick() {
    // TODO: replace this with real session check once backend is wired
    // signInWithGoogle() triggers the real OAuth flow; for now we set the demo flag
    if (typeof window !== 'undefined') {
      localStorage.setItem('scheduly_onboarded', 'false')
    }
    router.push('/onboarding')
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={[
        'inline-flex items-center justify-center gap-3',
        'h-[52px] px-7 rounded',
        'bg-primary text-white text-[15px] font-semibold tracking-[0.005em]',
        'border-0 cursor-pointer shadow-sm',
        'transition-[background-color,box-shadow] duration-[140ms] ease-out',
        'hover:bg-primary-hover hover:shadow-md',
        'active:translate-y-[0.5px]',
        'focus-visible:outline-none focus-visible:shadow-focus',
      ].join(' ')}
    >
      {/* Google "G" logo — multicolor, preserved exactly from design spec */}
      <span
        aria-hidden
        className="w-5 h-5 bg-white rounded-[4px] inline-flex items-center justify-center flex-shrink-0"
      >
        <svg width="16" height="16" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
          <path fill="#4285F4" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
          <path fill="#34A853" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
          <path fill="#FBBC05" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
          <path fill="#EA4335" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C39.995 35.491 44 30.27 44 24c0-1.341-.138-2.65-.389-3.917z"/>
        </svg>
      </span>
      Sign in with Google
    </button>
  )
}
