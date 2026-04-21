'use client'

import Link from 'next/link'
import type { User } from '@/lib/types'
import Icon from '@/components/Icon'

type NavLink = 'Dashboard' | 'Calendar' | 'Settings'

const NAV_LINKS: { label: NavLink; href: string }[] = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Calendar',  href: '/dashboard' },
  { label: 'Settings',  href: '/dashboard' },
]

interface NavbarProps {
  activeLink: NavLink
  user: User | null
  hasNotifications?: boolean
}

export default function Navbar({ activeLink, user, hasNotifications = false }: NavbarProps) {
  const linksDisabled = user === null

  return (
    <header className="h-navbar bg-card border-b border-border-default flex items-center px-8 gap-8 sticky top-0 z-10">
      {/* Logo */}
      <div className="font-extrabold text-heading text-base tracking-[0.24em]">
        SCHEDULY
      </div>

      {/* Center nav */}
      <nav className="flex gap-1 mx-auto">
        {NAV_LINKS.map(({ label, href }) => {
          const isActive = label === activeLink

          if (linksDisabled) {
            return (
              <span
                key={label}
                className="h-9 px-[14px] inline-flex items-center rounded text-sm font-semibold text-body opacity-55 pointer-events-none select-none"
              >
                {label}
              </span>
            )
          }

          return (
            <Link
              key={label}
              href={href}
              className={[
                'h-9 px-[14px] inline-flex items-center rounded text-sm font-semibold',
                'transition-colors duration-[120ms] ease-out',
                isActive
                  ? 'bg-active text-primary-hover'
                  : 'text-body hover:bg-card-hover hover:text-heading',
              ].join(' ')}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-[14px]">
        {/* Notification bell */}
        <button
          aria-label="Notifications"
          className="relative w-9 h-9 flex items-center justify-center rounded border-0 bg-transparent text-body cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
        >
          <Icon name="bell" size={18} />
          {hasNotifications && (
            <span
              aria-hidden
              className="absolute top-2 right-[9px] w-[7px] h-[7px] rounded-full bg-primary border-2 border-card"
            />
          )}
        </button>

        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-[12px] text-white cursor-pointer select-none"
          style={{ background: 'linear-gradient(135deg, #E04545, #C73A3A)' }}
          title={user?.name}
        >
          {user?.avatarInitials ?? '?'}
        </div>
      </div>
    </header>
  )
}
