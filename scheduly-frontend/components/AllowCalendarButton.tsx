'use client'

import { useRouter } from 'next/navigation'

export default function AllowCalendarButton() {
  const router = useRouter()

  function handleClick() {
    // TODO: replace this with real session check once backend is wired
    router.push('/onboarding/walkthrough')
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={[
        'w-full max-w-[320px] h-12 rounded',
        'bg-primary text-white text-[15px] font-semibold',
        'border-0 cursor-pointer shadow-sm',
        'transition-[background-color,box-shadow] duration-[140ms] ease-out',
        'hover:bg-primary-hover hover:shadow-md',
        'active:translate-y-[0.5px]',
        'focus-visible:outline-none focus-visible:shadow-focus',
      ].join(' ')}
    >
      Allow access
    </button>
  )
}
