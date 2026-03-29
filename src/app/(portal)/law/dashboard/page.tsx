'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDateTime } from '@/types'
import { getLawDashboard } from '../actions'

type DashboardData = Awaited<ReturnType<typeof getLawDashboard>>

const priorityDotColor: Record<string, string> = {
  critical: 'bg-danger',
  high: 'bg-[#c0392b]',
  medium: 'bg-gold',
  low: 'bg-primary',
}

export default function LawDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getLawDashboard()
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted text-sm">Loading intelligence data...</div>
  }

  if (!data) {
    return <div className="flex items-center justify-center h-64 text-danger text-sm">Failed to load dashboard</div>
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Intelligence Dashboard"
        description="Security operations overview"
        breadcrumb={['Law Enforcement', 'Dashboard']}
      />

      {/* Classified Banner — subtle thin bar */}
      <div className="border-t-2 border-[#8a2115] rounded-lg bg-surface px-5 py-3 flex items-center justify-between">
        <span className="text-[12px] font-bold text-[#8a2115]/80 tracking-widest uppercase">
          Classified — DSS Intelligence Operations
        </span>
        <span className="text-[10px] text-light font-mono tracking-wide">
          Clearance: Restricted
        </span>
      </div>

      {/* Stat Cards */}
      <div className="stagger-children grid grid-cols-4 gap-5">
        <StatCard label="Active Alerts" value={data.activeAlerts} sub="Unresolved security alerts" color="red" icon="🚨" />
        <StatCard label="Persons of Interest" value={data.poiCount} sub="Active watchlist entries" color="gold" icon="⚠" />
        <StatCard label="Tracked Guests" value={data.trackedGuests} sub="Total hotel guest records" color="green" icon="👥" />
        <StatCard label="Active Cases" value={data.activeMissing} sub="Missing person investigations" color="blue" icon="📂" />
      </div>

      {/* Quick Actions — minimal inline */}
      <div className="flex items-center gap-3">
        <Link href="/law/watchlist">
          <Button variant="danger" size="sm">+ Add Person of Interest</Button>
        </Link>
        <Link href="/law/search">
          <Button variant="ghost" size="sm">Search Guests</Button>
        </Link>
        <Link href="/law/security-alerts">
          <Button variant="ghost" size="sm">Create Alert</Button>
        </Link>
        <Link href="/law/missing">
          <Button variant="ghost" size="sm">Report Missing Person</Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-5">
        {/* Recent Security Alerts */}
        <Card title="Recent Security Alerts">
          {data.recentAlerts.length === 0 ? (
            <div className="text-light text-[13px] py-8 text-center">No recent alerts</div>
          ) : (
            <div className="space-y-0.5">
              {data.recentAlerts.slice(0, 6).map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 px-3 py-3 rounded-lg hover:bg-bg/60 transition-colors"
                >
                  {/* Priority dot */}
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${priorityDotColor[alert.priority] || 'bg-muted'}`}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[11px] font-medium text-muted capitalize">
                        {alert.type.replace(/_/g, ' ')}
                      </span>
                      <StatusBadge status={alert.status} />
                    </div>
                    <div className="text-[13px] text-ink truncate">{alert.message}</div>
                    <div className="text-[11px] text-light mt-0.5">
                      {alert.hotelName && <span>{alert.hotelName} &middot; </span>}
                      {formatDateTime(alert.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-border">
            <Link href="/law/security-alerts">
              <Button variant="link" size="xs">View all alerts &rarr;</Button>
            </Link>
          </div>
        </Card>

        {/* Active Watchlist Preview */}
        <Card title="Active Watchlist — Top Priority">
          {data.topPOI.length === 0 ? (
            <div className="text-light text-[13px] py-8 text-center">Watchlist clear</div>
          ) : (
            <div className="space-y-1">
              {data.topPOI.map((poi) => (
                <div
                  key={poi.id}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-bg/60 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-[#8a2115]/10 flex items-center justify-center text-[#8a2115] text-[12px] font-bold shrink-0">
                    {poi.firstName[0]}{poi.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-ink">
                      {poi.firstName} {poi.lastName}
                    </div>
                    <div className="text-[11px] text-light truncate">{poi.reason}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Priority dot instead of full badge */}
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${priorityDotColor[poi.priority] || 'bg-muted'}`}
                      title={poi.priority}
                    />
                    <span className="text-[11px] text-light">{poi.nationality}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-border">
            <Link href="/law/watchlist">
              <Button variant="link" size="xs">View full watchlist &rarr;</Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
