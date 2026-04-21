import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Get started — Scheduly' }

export default function WalkthroughLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
