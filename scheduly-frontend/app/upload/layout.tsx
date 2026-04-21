import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Upload documents — Scheduly' }

export default function UploadLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
