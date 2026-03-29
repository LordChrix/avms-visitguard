'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatNaira, formatDate } from '@/types'
import { getInsurerDashboard } from '../actions'
import Link from 'next/link'

interface DashboardData {
  insurer: { name: string }
  activePolicies: number
  totalPolicies: number
  walletBalance: number
  signedHotels: number
  totalEarnings: number
  monthlyTrend: { month: string; amount: number }[]
  recentPolicies: {
    id: number
    policyNumber: string
    guestName: string
    hotelName: string
    coverageType: string
    premiumAmount: number
    issueDate: string
    expiryDate: string
    status: string
    paid: boolean
  }[]
  coverageBreakdown: {
    comprehensive: number
    terrorismMedical: number
    terrorismOnly: number
  }
}

const coverageLabels: Record<string, string> = {
  comprehensive: 'Comprehensive',
  terrorism_medical: 'Terrorism & Medical',
  terrorism_only: 'Terrorism Only',
}

export default function InsurerDashboardPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session?.user?.insurerId) {
      getInsurerDashboard(session.user.insurerId)
        .then(setData)
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [session])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm">Loading dashboard...</div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm">Unable to load dashboard data.</div>
      </div>
    )
  }

  const maxMonthly = Math.max(...data.monthlyTrend.map((m) => m.amount), 1)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Insurance portfolio overview"
        breadcrumb={['Insurance', 'Dashboard']}
      />

      {/* Stat Cards */}
      <div className="stagger-children grid grid-cols-4 gap-5">
        <StatCard label="Active Policies" value={data.activePolicies} sub={`${data.totalPolicies} total`} color="green" icon="📋" />
        <StatCard label="Wallet Balance" value={formatNaira(data.walletBalance)} sub="Available for withdrawal" color="gold" icon="💰" />
        <StatCard label="Signed Hotels" value={data.signedHotels} sub="Contracted properties" color="blue" icon="🏨" />
        <StatCard label="Total Earnings" value={formatNaira(data.totalEarnings)} sub="All time settled" color="green" icon="📈" />
      </div>

      {/* Chart + Portfolio row */}
      <div className="grid grid-cols-3 gap-5">
        {/* Monthly Earnings Chart */}
        <Card title="Monthly Earnings" className="col-span-2">
          <div className="relative flex items-end gap-4 h-[200px] pt-4 pb-1">
            {/* Subtle horizontal grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none" aria-hidden>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="border-b border-border/50" />
              ))}
            </div>

            {data.monthlyTrend.map((m) => {
              const barHeight = Math.max((m.amount / maxMonthly) * 150, 6)
              return (
                <div key={m.month} className="relative flex-1 flex flex-col items-center justify-end gap-2 z-10">
                  <div className="text-[10px] font-semibold text-ink tabular-nums">
                    {m.amount > 0 ? formatNaira(m.amount) : '--'}
                  </div>
                  <div
                    className="w-9 rounded-t-md bg-primary/85 hover:bg-primary transition-colors"
                    style={{ height: `${barHeight}px` }}
                  />
                  <div className="text-[10px] text-light font-medium">{m.month}</div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Portfolio Summary */}
        <Card title="Portfolio Summary" className="col-span-1">
          <div className="space-y-4">
            {[
              { label: 'Comprehensive', value: data.coverageBreakdown.comprehensive },
              { label: 'Terrorism & Medical', value: data.coverageBreakdown.terrorismMedical },
              { label: 'Terrorism Only', value: data.coverageBreakdown.terrorismOnly },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-[13px] text-muted">{item.label}</span>
                <span className="text-[15px] font-bold text-ink tabular-nums">{item.value}</span>
              </div>
            ))}

            <div className="border-t border-border pt-4 flex items-center justify-between">
              <span className="text-[13px] font-semibold text-muted">Total Policies</span>
              <span className="text-[17px] font-extrabold text-ink tabular-nums">{data.totalPolicies}</span>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-border">
            <div className="text-[10px] font-bold uppercase tracking-widest text-light mb-3">Quick Links</div>
            <div className="space-y-2.5">
              {[
                { href: '/insurer/wallet', icon: '💰', label: 'Revenue Wallet' },
                { href: '/insurer/records', icon: '📂', label: 'Guest Records' },
                { href: '/insurer/hotels', icon: '🏨', label: 'Signed Hotels' },
                { href: '/insurer/reports', icon: '📈', label: 'Reports' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2.5 text-[13px] text-primary font-semibold hover:text-primary-dark no-underline transition-colors"
                >
                  <span className="text-sm">{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Policies Table */}
      <Card title="Recent Policies">
        <div className="overflow-x-auto -mx-5 -mb-5">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {['Policy No.', 'Guest', 'Hotel', 'Coverage', 'Premium', 'Status'].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-light border-b border-border"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.recentPolicies.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-light text-[13px]">
                    No policies yet
                  </td>
                </tr>
              ) : (
                data.recentPolicies.map((p) => (
                  <tr key={p.id} className="hover:bg-bg transition-colors">
                    <td className="px-4 py-3 border-b border-border/50 text-[13px] font-mono font-semibold text-primary">
                      {p.policyNumber}
                    </td>
                    <td className="px-4 py-3 border-b border-border/50 text-[13px] font-semibold text-ink">
                      {p.guestName}
                    </td>
                    <td className="px-4 py-3 border-b border-border/50 text-[13px] text-muted">
                      {p.hotelName}
                    </td>
                    <td className="px-4 py-3 border-b border-border/50 text-[13px]">
                      <Badge variant="blue">{coverageLabels[p.coverageType] || p.coverageType}</Badge>
                    </td>
                    <td className="px-4 py-3 border-b border-border/50 text-[13px] font-semibold text-ink tabular-nums">
                      {formatNaira(p.premiumAmount)}
                    </td>
                    <td className="px-4 py-3 border-b border-border/50 text-[13px]">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {data.recentPolicies.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border flex justify-end px-5">
            <Link href="/insurer/records">
              <Button variant="ghost" size="sm">View All Records</Button>
            </Link>
          </div>
        )}
      </Card>
    </div>
  )
}
