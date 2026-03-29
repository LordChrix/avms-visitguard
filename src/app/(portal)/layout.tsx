'use client'

import { useSession } from 'next-auth/react'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { signOut } from 'next-auth/react'
import { AppBar } from '@/components/layout/AppBar'
import { Sidebar } from '@/components/layout/Sidebar'
import type { Portal } from '@/types'

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      const portal = session.user.portal as Portal
      const pathPortal = pathname.split('/')[1]
      if (pathPortal && pathPortal !== portal && ['admin', 'hotel', 'insurer', 'ntdc', 'law'].includes(pathPortal)) {
        router.push(`/${portal}/dashboard`)
      }
    }
  }, [session, pathname, router])

  if (status === 'loading') {
    return (
      <div className="h-screen flex items-center justify-center bg-bg">
        <div className="text-muted text-sm">Loading...</div>
      </div>
    )
  }

  if (!session?.user) return null

  const portal = session.user.portal as Portal
  const roleLabels: Record<string, string> = {
    ADMIN: 'System Administrator',
    HOTEL_MANAGER: 'Hotel Manager',
    INSURANCE_AGENT: 'Insurance Agent',
    NTDC_INSPECTOR: 'NTDC Inspector',
    LAW_ENFORCEMENT: 'Intelligence Analyst',
  }

  return (
    <div className="flex flex-col h-screen">
      <AppBar
        portal={portal}
        userName={session.user.name}
        userRole={roleLabels[session.user.role] || session.user.role}
        avatar={session.user.avatar || session.user.name.split(' ').map((n: string) => n[0]).join('')}
        onLogout={() => signOut({ callbackUrl: '/' })}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar portal={portal} />
        <main className="flex-1 overflow-y-auto p-5 bg-bg">{children}</main>
      </div>
    </div>
  )
}
