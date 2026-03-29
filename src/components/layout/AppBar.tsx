'use client'

import Image from 'next/image'
import { PORTAL_CONFIG, type Portal } from '@/types'

interface AppBarProps {
  portal: Portal
  userName: string
  userRole: string
  avatar: string
  onLogout: () => void
  onNotifications?: () => void
}

export function AppBar({ portal, userName, userRole, avatar, onLogout, onNotifications }: AppBarProps) {
  const config = PORTAL_CONFIG[portal]

  return (
    <header className="h-[56px] bg-primary-dark flex items-center justify-between px-5 shrink-0 shadow-[0_2px_8px_rgba(0,0,0,.2)] z-10 relative">
      <div className="flex items-center gap-3">
        <Image src="/logos/coat-of-arms-nigeria.svg" alt="Coat of Arms" width={28} height={24} className="brightness-0 invert opacity-70 shrink-0" />
        <Image src="/logos/ntda-logo.png" alt="NTDA" width={26} height={23} className="brightness-0 invert opacity-75 shrink-0" />
        <div className="w-px h-6 bg-white/15" />
        <span className="text-[14px] font-bold text-white">AVMS VisitGuard</span>
        <span className="bg-white/12 border border-white/18 text-white px-3 py-1 rounded-[20px] text-[11px] font-semibold">
          {config.icon} {config.label}
        </span>
      </div>
      <div className="flex items-center gap-[14px]">
        {onNotifications && (
          <button onClick={onNotifications} className="relative cursor-pointer p-1">
            <span className="text-[18px] text-white/75">🔔</span>
            <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-[#e74c3c] rounded-full border-2 border-primary-dark" />
          </button>
        )}
        <div className="flex items-center gap-[9px]">
          <div className="w-[30px] h-[30px] rounded-full bg-white/18 flex items-center justify-center text-[13px] font-bold text-white shrink-0">
            {avatar}
          </div>
          <div>
            <div className="text-[13px] font-semibold text-white">{userName}</div>
            <div className="text-[10px] text-white/55">{userRole}</div>
          </div>
        </div>
        <button onClick={onLogout} className="bg-white/10 border border-white/18 text-white/85 px-[13px] py-[5px] rounded-md cursor-pointer text-[12px] font-semibold hover:bg-white/20 transition-colors">
          Logout
        </button>
      </div>
    </header>
  )
}
