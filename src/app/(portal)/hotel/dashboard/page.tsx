'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { Alert } from '@/components/ui/Alert'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatNaira, formatDate } from '@/types'
import { getHotelDashboard } from '../actions'

interface DashboardData {
  guestsToday: number
  activePolicies: number
  pendingPayments: number
  complianceScore: number
  complianceStatus: string
  recentGuests: { id: number; name: string; nationality: string; roomNumber: string; checkIn: string; insuranceStatus: string }[]
  recentTransactions: { id: number; reference: string; guestName: string; amount: number; createdAt: string; status: string }[]
}

export default function HotelDashboard() {
  const { data: session } = useSession()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session?.user?.hotelId) {
      getHotelDashboard(session.user.hotelId as number)
        .then(setData)
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [session])

  if (loading) return <div className="flex items-center justify-center h-64 text-muted text-sm">Loading dashboard...</div>
  if (!data) return <div className="text-muted">Unable to load dashboard data.</div>

  const compVariant = data.complianceStatus === 'compliant' ? 'green' : data.complianceStatus === 'partial' ? 'gold' : 'red'
  const compMsg = data.complianceStatus === 'compliant'
    ? 'Your hotel is fully compliant with all NTDA insurance requirements.'
    : data.complianceStatus === 'partial'
    ? 'Your hotel has partial compliance. Please review pending insurance records.'
    : 'Your hotel is non-compliant. Immediate action required to meet NTDA requirements.'

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dashboard"
        description="Hotel operations overview"
        breadcrumb={['Hotel', 'Dashboard']}
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-[14px]">
        <StatCard label="Guests Today" value={data.guestsToday} color="green" />
        <StatCard label="Active Policies" value={data.activePolicies} color="blue" />
        <StatCard label="Pending Payments" value={data.pendingPayments} color="gold" />
        <StatCard
          label="Compliance Score"
          value={`${data.complianceScore}%`}
          color={data.complianceScore >= 80 ? 'green' : data.complianceScore >= 50 ? 'gold' : 'red'}
        />
      </div>

      {/* Compliance Alert */}
      <Alert variant={compVariant as any}>{compMsg}</Alert>

      {/* Quick Actions + Summary */}
      <div className="grid grid-cols-3 gap-[14px]">
        <Card title="Quick Actions">
          <div className="flex flex-col gap-2">
            <Link href="/hotel/new-reservation"><Button variant="primary" className="w-full">➕ New Reservation</Button></Link>
            <Link href="/hotel/payments"><Button variant="gold" className="w-full">💳 Make Payment</Button></Link>
            <Link href="/hotel/new-insurance"><Button variant="outline" className="w-full">📝 Issue Insurance</Button></Link>
          </div>
        </Card>
        <div className="col-span-2">
          <Card title="Hotel Summary">
            <div className="space-y-3 text-[13px]">
              <div className="flex justify-between"><span className="text-muted">Total Guests</span><span className="font-semibold">{data.recentGuests.length}+</span></div>
              <div className="flex justify-between"><span className="text-muted">Active Policies</span><span className="font-semibold">{data.activePolicies}</span></div>
              <div className="flex justify-between"><span className="text-muted">Pending Payments</span><span className="font-semibold text-gold">{data.pendingPayments}</span></div>
              <div className="flex justify-between"><span className="text-muted">Compliance</span><StatusBadge status={data.complianceStatus} /></div>
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Reservations */}
      <Card title="Recent Reservations">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border">Guest</th>
                <th className="bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border">Nationality</th>
                <th className="bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border">Room</th>
                <th className="bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border">Check-In</th>
                <th className="bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border">Insurance</th>
              </tr>
            </thead>
            <tbody>
              {data.recentGuests.map((g) => (
                <tr key={g.id} className="hover:bg-primary-lighter">
                  <td className="px-[14px] py-[11px] border-b border-bg2 text-[13px] font-semibold">{g.name}</td>
                  <td className="px-[14px] py-[11px] border-b border-bg2 text-[13px]">{g.nationality}</td>
                  <td className="px-[14px] py-[11px] border-b border-bg2 text-[13px] font-mono">{g.roomNumber}</td>
                  <td className="px-[14px] py-[11px] border-b border-bg2 text-[13px]">{formatDate(g.checkIn)}</td>
                  <td className="px-[14px] py-[11px] border-b border-bg2 text-[13px]"><StatusBadge status={g.insuranceStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recent Transactions */}
      <Card title="Recent Transactions">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border">Reference</th>
                <th className="bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border">Guest</th>
                <th className="bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border">Amount</th>
                <th className="bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border">Date</th>
                <th className="bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-primary-lighter">
                  <td className="px-[14px] py-[11px] border-b border-bg2 text-[13px] font-mono">{tx.reference}</td>
                  <td className="px-[14px] py-[11px] border-b border-bg2 text-[13px]">{tx.guestName}</td>
                  <td className="px-[14px] py-[11px] border-b border-bg2 text-[13px] font-semibold">{formatNaira(tx.amount)}</td>
                  <td className="px-[14px] py-[11px] border-b border-bg2 text-[13px]">{formatDate(tx.createdAt)}</td>
                  <td className="px-[14px] py-[11px] border-b border-bg2 text-[13px]"><StatusBadge status={tx.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
