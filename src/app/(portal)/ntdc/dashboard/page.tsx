'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { Alert } from '@/components/ui/Alert'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatNaira, formatDate } from '@/types'
import { getNTDCDashboard } from '../actions'
import Link from 'next/link'

interface DashboardData {
  totalHotels: number
  complianceRate: number
  pendingReviews: number
  activeAlerts: number
  totalInsuranceRecords: number
  totalRevenueCollected: number
  compliantPercent: number
  partialPercent: number
  nonCompliantPercent: number
  compliantHotels: number
  partialHotels: number
  nonCompliantHotels: number
  recentAlerts: {
    id: number
    type: string
    message: string
    priority: string
    status: string
    hotelName: string | null
    createdAt: string
  }[]
}

const priorityDotColor: Record<string, string> = {
  critical: 'bg-danger',
  high: 'bg-[#c0392b]',
  medium: 'bg-gold',
  low: 'bg-primary',
}

export default function NTDCDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getNTDCDashboard()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading dashboard...</div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Failed to load dashboard data.</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Compliance Dashboard"
        description="Platform compliance overview"
        breadcrumb={['NTDC', 'Dashboard']}
      />

      {/* Primary stat cards */}
      <div className="stagger-children grid grid-cols-4 gap-5">
        <StatCard label="Total Hotels" value={data.totalHotels} sub="All registered hotels" color="green" icon="🏨" />
        <StatCard
          label="Compliance Rate"
          value={`${data.complianceRate}%`}
          sub={`${data.compliantHotels} fully compliant`}
          color={data.complianceRate >= 70 ? 'green' : 'red'}
          icon="✓"
        />
        <StatCard label="Pending Reviews" value={data.pendingReviews} sub="Hotels needing review" color="gold" icon="⏳" />
        <StatCard label="Active Alerts" value={data.activeAlerts} sub="Unresolved alerts" color="red" icon="🔔" />
      </div>

      {/* Secondary stat cards */}
      <div className="stagger-children grid grid-cols-4 gap-5">
        <StatCard label="Insurance Records" value={data.totalInsuranceRecords} sub="Platform-wide policies" color="blue" />
        <StatCard label="Revenue Collected" value={formatNaira(data.totalRevenueCollected)} sub="From settled transactions" color="green" />
      </div>

      {/* Compliance overview bar */}
      <Card title="Compliance Overview">
        <div className="space-y-4">
          <div className="flex rounded-full overflow-hidden h-3">
            {data.compliantPercent > 0 && (
              <div
                className="bg-primary transition-all"
                style={{ width: `${data.compliantPercent}%` }}
              />
            )}
            {data.partialPercent > 0 && (
              <div
                className="bg-gold transition-all"
                style={{ width: `${data.partialPercent}%` }}
              />
            )}
            {data.nonCompliantPercent > 0 && (
              <div
                className="bg-danger transition-all"
                style={{ width: `${data.nonCompliantPercent}%` }}
              />
            )}
          </div>

          <div className="flex gap-6 text-[12px] text-muted">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary inline-block" />
              Compliant ({data.compliantHotels} — {data.compliantPercent}%)
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-gold inline-block" />
              Partial ({data.partialHotels} — {data.partialPercent}%)
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-danger inline-block" />
              Non-Compliant ({data.nonCompliantHotels} — {data.nonCompliantPercent}%)
            </span>
          </div>
        </div>
      </Card>

      {/* Recent Alerts */}
      <Card title="Recent Alerts">
        {data.recentAlerts.length === 0 ? (
          <div className="text-center text-light text-[13px] py-8">No active alerts</div>
        ) : (
          <div className="space-y-1">
            {data.recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-bg/60 transition-colors"
              >
                {/* Priority dot */}
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${priorityDotColor[alert.priority] || 'bg-muted'}`}
                />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] text-ink truncate">{alert.message}</div>
                  <div className="text-[11px] text-light mt-0.5">
                    {alert.hotelName && <span>{alert.hotelName} &middot; </span>}
                    {formatDate(alert.createdAt)}
                  </div>
                </div>

                {/* Type label */}
                <span className="text-[11px] font-medium text-muted capitalize whitespace-nowrap">
                  {alert.type.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
        {data.recentAlerts.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border text-center">
            <Link href="/ntdc/alerts">
              <Button variant="ghost" size="sm">View All Alerts</Button>
            </Link>
          </div>
        )}
      </Card>

      {/* Quick Actions */}
      <Card title="Quick Actions">
        <div className="stagger-children grid grid-cols-4 gap-4">
          {[
            { href: '/ntdc/compliance', icon: '🏨', label: 'Hotel Compliance', sub: 'Review hotel status' },
            { href: '/ntdc/all-records', icon: '📂', label: 'Insurance Records', sub: 'View all policies' },
            { href: '/ntdc/all-reservations', icon: '📅', label: 'All Reservations', sub: 'Guest bookings' },
            { href: '/ntdc/reports', icon: '📈', label: 'Download Reports', sub: 'Generate reports' },
          ].map((action) => (
            <Link key={action.href} href={action.href} className="no-underline">
              <div className="rounded-xl border border-border p-5 text-center hover:border-primary/30 hover:bg-primary/[0.02] transition-all cursor-pointer">
                <div className="text-2xl mb-3">{action.icon}</div>
                <div className="text-[13px] font-semibold text-ink">{action.label}</div>
                <div className="text-[11px] text-light mt-1">{action.sub}</div>
              </div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )
}
