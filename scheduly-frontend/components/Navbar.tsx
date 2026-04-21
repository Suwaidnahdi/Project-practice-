'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { User } from '@/lib/types'
import Icon from '@/components/Icon'
import { signOut } from '@/lib/api'

type NavLink = 'Dashboard' | 'Upload' | 'Calendar' | 'Settings'

const NAV_LINKS: { label: NavLink; href: string }[] = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Upload',    href: '/upload' },
  { label: 'Calendar',  href: '/dashboard' },
  { label: 'Settings',  href: '/settings' },
]

interface NavbarProps {
  activeLink: NavLink
  user: User | null
  hasNotifications?: boolean
}

export default function Navbar({ activeLink, user, hasNotifications = false }: NavbarProps) {
  const router = useRouter()
  const [bellOpen,   setBellOpen]   = useState(false)
  const [avatarOpen, setAvatarOpen] = useState(false)

  async function handleLogout() {
    setAvatarOpen(false)
    await signOut()
    router.replace('/')
  }

  return (
    <header className="h-navbar bg-card border-b border-border-default flex items-center px-8 gap-8 sticky top-0 z-10">
      {/* Logo */}
      <div className="font-extrabold text-heading text-base tracking-[0.24em]">SCHEDULY</div>

      {/* Center nav */}
      <nav className="flex gap-1 mx-auto">
        {NAV_LINKS.map(({ label, href }) => (
          <Link
            key={label}
            href={href}
            className={[
              'h-9 px-[14px] inline-flex items-center rounded text-sm font-semibold',
              'transition-colors duration-[120ms] ease-out',
              label === activeLink
                ? 'bg-active text-primary-hover'
                : 'text-body hover:bg-card-hover hover:text-heading',
            ].join(' ')}
          >
            {label}
          </Link>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-[14px]">

        {/* Bell */}
        <div className="relative">
          <button
            aria-label="Notifications"
            onClick={() => { setBellOpen(o => !o); setAvatarOpen(false) }}
            className="relative w-9 h-9 flex items-center justify-center rounded border-0 bg-transparent text-body cursor-pointer hover:bg-card-hover transition-colors duration-[120ms]"
          >
            <Icon name="bell" size={18} />
            {hasNotifications && (
              <span aria-hidden className="absolute top-2 right-[9px] w-[7px] h-[7px] rounded-full bg-primary border-2 border-card" />
            )}
          </button>

          {bellOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setBellOpen(false)} />
              <div className="absolute right-0 top-11 w-[280px] bg-card border border-border-default rounded shadow-lg z-30 p-4">
                <p className="text-[13px] font-semibold text-heading m-0 mb-1">Notifications</p>
                <p className="text-[12px] text-body m-0">No new notifications.</p>
              </div>
            </>
          )}
        </div>

        {/* Avatar + dropdown */}
        <div className="relative">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-[12px] text-white cursor-pointer select-none"
            style={{ background: 'linear-gradient(135deg, #E04545, #C73A3A)' }}
            title={user?.name}
            onClick={() => { setAvatarOpen(o => !o); setBellOpen(false) }}
          >
            {user?.avatarInitials ?? '?'}
          </div>

          {avatarOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setAvatarOpen(false)} />
              <div className="absolute right-0 top-11 w-[200px] bg-card border border-border-default rounded shadow-lg z-30 overflow-hidden">
                <div className="px-4 py-3 border-b border-border-default">
                  <p className="text-[13px] font-semibold text-heading m-0 truncate">{user?.name ?? 'Account'}</p>
                  <p className="text-[11px] text-body m-0 truncate">{user?.email ?? ''}</p>
                </div>
                <Link
                  href="/settings"
                  onClick={() => setAvatarOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-[13px] text-body hover:bg-card-hover hover:text-heading transition-colors"
                >
                  <Icon name="settings" size={14} /> Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-[13px] text-error border-0 bg-transparent cursor-pointer hover:bg-error/10 transition-colors text-left"
                >
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
