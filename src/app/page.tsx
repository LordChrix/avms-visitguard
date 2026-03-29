'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { PORTAL_CONFIG, type Portal } from '@/types'

const portalCards: { portal: Portal; cred: string }[] = [
  { portal: 'admin', cred: 'admin@avms.gov.ng / Admin@2026' },
  { portal: 'hotel', cred: 'manager@grandhotel.com / Hotel@2026' },
  { portal: 'insurer', cred: 'agent@aiico.com / Insure@2026' },
  { portal: 'ntdc', cred: 'inspector@ntda.gov.ng / NTDC@2026' },
  { portal: 'law', cred: 'intel@dss.gov.ng / DSS@2026' },
]

export default function LandingPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen flex flex-col bg-primary-dark relative">
      {/* Subtle pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}
      />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-8 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <Image src="/logos/coat-of-arms-nigeria.svg" alt="Coat of Arms" width={36} height={30} className="brightness-0 invert opacity-75" />
          <Image src="/logos/ntda-logo.png" alt="NTDA" width={34} height={30} className="brightness-0 invert opacity-85" />
          <div className="w-px h-7 bg-white/15 mx-1" />
          <div>
            <div className="text-sm font-bold text-white">AVMS VisitGuard Insurance</div>
            <div className="text-[10px] text-white/45 uppercase tracking-wider">Automated Visitor Management System</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Image src="/logos/tour-nigeria-dark.png" alt="Tour Nigeria" width={72} height={50} className="opacity-50" />
          <span className="bg-white/10 border border-white/15 text-white/70 px-3 py-1 rounded text-[10px] font-semibold">v2.6</span>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-10 relative z-10">
        {/* Ministry badge */}
        <div className="bg-white/[.05] border border-white/10 rounded-lg px-5 py-3 flex items-center gap-3.5 mb-8">
          <Image src="/logos/ntda-logo.png" alt="NTDA" width={44} height={40} className="brightness-0 invert opacity-85" />
          <div>
            <div className="text-[10px] text-[#e8c97a] tracking-[1.5px] uppercase font-bold">Federal Ministry of Tourism</div>
            <div className="text-sm font-bold text-white">Nigerian Tourism Development Authority</div>
            <div className="text-[11px] text-white/45">Mandatory Insurance for Hospitality Guests</div>
          </div>
        </div>

        <h1 className="text-[clamp(2rem,5vw,3.8rem)] font-extrabold text-white text-center tracking-tight leading-none mb-3">
          Visit<span className="text-[#e8c97a]">Guard</span> Insurance
        </h1>
        <p className="text-[14px] text-white/50 text-center max-w-[450px] leading-relaxed mb-10">
          Comprehensive insurance coverage for every hotel guest in the Federal Republic of Nigeria. Select your portal to continue.
        </p>

        {/* Portal cards */}
        <div className="grid grid-cols-5 gap-3 max-w-[1020px] w-full mb-8">
          {portalCards.map(({ portal, cred }) => {
            const config = PORTAL_CONFIG[portal]
            const isLaw = portal === 'law'
            return (
              <div
                key={portal}
                onClick={() => router.push(`/login?portal=${portal}`)}
                className={`rounded-lg p-4 cursor-pointer transition-all text-center border hover:-translate-y-0.5 hover:shadow-lg ${
                  isLaw
                    ? 'bg-danger/10 border-danger/25 hover:bg-danger/15 hover:border-danger/40'
                    : 'bg-white/[.05] border-white/10 hover:bg-white/[.08] hover:border-white/20'
                }`}
              >
                <span className="text-2xl block mb-2">{config.icon}</span>
                <div className="text-[13px] font-bold text-white mb-1">{config.label}</div>
                <div className="text-[10px] text-white/40 leading-snug mb-2.5">{config.description}</div>
                <div className="bg-black/20 rounded px-2 py-1 text-[9px] text-white/30 font-mono leading-relaxed">{cred}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 px-8 py-3 border-t border-white/[.06] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image src="/logos/coat-of-arms-nigeria.svg" alt="Coat of Arms" width={16} height={14} className="brightness-0 invert opacity-30" />
          <span className="text-[10px] text-white/30">&copy; 2026 NTDA &middot; Federal Republic of Nigeria</span>
        </div>
        <span className="text-[10px] text-white/20 font-mono">FR008</span>
      </div>
    </div>
  )
}
