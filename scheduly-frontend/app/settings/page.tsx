'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { getCurrentUser, signOut, signInWithGoogle } from '@/lib/api'
import { getToken } from '@/lib/auth'
import type { User } from '@/lib/types'

export default function SettingsPage() {
  const router = useRouter()
  const [user,           setUser]           = useState<User | null>(null)
  const [googleLoading,  setGoogleLoading]  = useState(false)
  const [logoutLoading,  setLogoutLoading]  = useState(false)
  const [googleConnected, setGoogleConnected] = useState(false)

  useEffect(() => {
    if (!getToken()) { router.replace('/'); return }
    getCurrentUser().then(u => {
      setUser(u)
    }).catch(() => router.replace('/'))

    // Check google connection from /auth/me directly
    fetch('http://localhost:8080/auth/me', {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
      .then(r => r.json())
      .then(d => setGoogleConnected(d.google_connected))
      .catch(() => {})
  }, [router])

  async function handleConnectGoogle() {
    setGoogleLoading(true)
    await signInWithGoogle().catch(() => setGoogleLoading(false))
  }

  async function handleLogout() {
    setLogoutLoading(true)
    await signOut()
    router.replace('/')
  }

  return (
    <div className="min-h-screen bg-page flex flex-col">
      <Navbar activeLink="Settings" user={user} />

      <main className="flex-1 px-8 py-12 max-w-[640px] mx-auto w-full">
        <h1 className="text-[28px] font-bold text-heading mb-8 m-0">Settings</h1>

        {/* Profile */}
        <section className="bg-card border border-border-default rounded p-6 mb-5">
          <h2 className="text-[15px] font-semibold text-heading m-0 mb-4">Profile</h2>
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-[14px] text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #E04545, #C73A3A)' }}
            >
              {user?.avatarInitials ?? '?'}
            </div>
            <div>
              <p className="m-0 text-[15px] font-semibold text-heading">{user?.name ?? '—'}</p>
              <p className="m-0 text-[13px] text-body mt-0.5">{user?.email ?? '—'}</p>
            </div>
          </div>
        </section>

        {/* Google Calendar */}
        <section className="bg-card border border-border-default rounded p-6 mb-5">
          <h2 className="text-[15px] font-semibold text-heading m-0 mb-1">Google Calendar</h2>
          <p className="text-[13px] text-body m-0 mb-4">
            {googleConnected
              ? 'Your Google Calendar is connected. Events are synced automatically.'
              : 'Connect Google Calendar to sync events automatically.'}
          </p>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-full ${googleConnected ? 'bg-success/10 text-success' : 'bg-card-hover text-body'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${googleConnected ? 'bg-success' : 'bg-body'}`} />
              {googleConnected ? 'Connected' : 'Not connected'}
            </span>
            {!googleConnected && (
              <button
                onClick={handleConnectGoogle}
                disabled={googleLoading}
                className="h-9 px-4 rounded bg-primary text-white font-semibold text-[13px] border-0 cursor-pointer hover:bg-primary-hover disabled:opacity-50 transition-colors"
              >
                {googleLoading ? 'Redirecting…' : 'Connect Google Calendar'}
              </button>
            )}
          </div>
        </section>

        {/* Account */}
        <section className="bg-card border border-border-default rounded p-6">
          <h2 className="text-[15px] font-semibold text-heading m-0 mb-4">Account</h2>
          <button
            onClick={handleLogout}
            disabled={logoutLoading}
            className="h-9 px-4 rounded bg-card text-error border border-error font-semibold text-[13px] cursor-pointer hover:bg-error hover:text-white disabled:opacity-50 transition-colors"
          >
            {logoutLoading ? 'Signing out…' : 'Sign out'}
          </button>
        </section>
      </main>
    </div>
  )
}
