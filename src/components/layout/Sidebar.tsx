'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_ITEMS, type Portal } from '@/types'

export function Sidebar({ portal }: { portal: Portal }) {
  const pathname = usePathname()
  const items = NAV_ITEMS[portal]

  const getHref = (id: string) => `/${portal}/${id}`
  const isActive = (id: string) => {
    const href = getHref(id)
    if (id === 'dashboard') return pathname === `/${portal}` || pathname === `/${portal}/dashboard`
    return pathname === href || pathname.startsWith(href + '/')
  }

  return (
    <aside className="w-[230px] bg-primary-dark shrink-0 overflow-y-auto flex flex-col border-r border-white/[.06]">
      <nav className="flex-1 py-2">
        {items.map((item) => {
          const active = isActive(item.id)
          return (
            <Link
              key={item.id}
              href={getHref(item.id)}
              style={{ padding: '10px 18px', fontSize: '13px', borderLeft: `3px solid ${active ? '#e8c97a' : 'transparent'}` }}
              className={`flex items-center gap-2.5 no-underline transition-colors ${
                active
                  ? 'bg-white/[.1] text-white font-semibold'
                  : 'text-white/70 hover:bg-white/[.05] hover:text-white/90'
              }`}
            >
              <span className={`text-sm shrink-0 ${active ? 'opacity-100' : 'opacity-60'}`}>{item.icon}</span>
              {item.label}
              {item.badge && item.badge > 0 && (
                <span className="ml-auto bg-danger text-white text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>
      <div className="px-[18px] py-3 border-t border-white/[.06] flex items-center gap-2">
        <Image src="/logos/ntda-logo.png" alt="NTDA" width={16} height={14} className="brightness-0 invert opacity-25 shrink-0" />
        <span className="text-[10px] text-white/25">AVMS v2.6 &middot; NTDA</span>
      </div>
    </aside>
  )
}
