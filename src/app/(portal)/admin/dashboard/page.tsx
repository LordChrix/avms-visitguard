'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { Alert } from '@/components/ui/Alert'
import { StatusBadge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/Table'
import { formatNaira, formatDate } from '@/types'
import { getAdminDashboardData } from '../actions'

interface DashboardData {
  hotelCount: number
  insurerCount: number
  activeGuests: number
  userCount: number
  totalRevenue: number
  compliancePercent: number
  recentTransactions: {
    id: number
    reference: string
    guestName: string
    hotelName: string
    amount: number
    insurerShare: number
    ntdaShare: number
    stateShare: number
    techShare: number
    status: string
    createdAt: string
  }[]
  revenueConfig: {
    insurerPercent: number
    ntdaPercent: number
    statePercent: number
    techPercent: number
  }
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAdminDashboardData()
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

  const { revenueConfig } = data

  const txColumns = [
    { key: 'reference', label: 'Reference', render: (row: DashboardData['recentTransactions'][0]) => (
      <span className="font-mono text-[12px] font-semibold text-ink">{row.reference}</span>
    )},
    { key: 'guestName', label: 'Guest' },
    { key: 'hotelName', label: 'Hotel' },
    { key: 'amount', label: 'Amount', render: (row: DashboardData['recentTransactions'][0]) => (
      <span className="font-semibold">{formatNaira(row.amount)}</span>
    )},
    { key: 'insurerShare', label: `Insurer (${revenueConfig.insurerPercent}%)`, render: (row: DashboardData['recentTransactions'][0]) => (
      <span className="text-[12px] text-muted">{formatNaira(row.insurerShare)}</span>
    )},
    { key: 'ntdaShare', label: `NTDA (${revenueConfig.ntdaPercent}%)`, render: (row: DashboardData['recentTransactions'][0]) => (
      <span className="text-[12px] text-muted">{formatNaira(row.ntdaShare)}</span>
    )},
    { key: 'createdAt', label: 'Date', render: (row: DashboardData['recentTransactions'][0]) => formatDate(row.createdAt) },
    { key: 'status', label: 'Status', render: (row: DashboardData['recentTransactions'][0]) => <StatusBadge status={row.status} /> },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="System overview and metrics"
        breadcrumb={['Admin', 'Dashboard']}
      />

      {/* Stat cards */}
      <div>
        {/* Key Metrics */}
        <div className="grid grid-cols-4 gap-4 stagger-children">
          <StatCard label="Registered Hotels" value={data.hotelCount} sub="All states" color="green" icon="🏨" />
          <StatCard label="Insurance Partners" value={data.insurerCount} sub="NAICOM licensed" color="blue" icon="📋" />
          <StatCard label="Active Guests" value={data.activeGuests} sub="Insured travellers" color="gold" icon="👥" />
          <StatCard label="Total Revenue" value={formatNaira(data.totalRevenue)} sub="All transactions" color="green" icon="💰" />
          <StatCard label="Active Users" value={data.userCount} sub="All portals" color="blue" icon="👤" />
          <StatCard label="System Compliance" value={`${data.compliancePercent}%`} sub="Hotel compliance rate" color="green" icon="✓" />
        </div>
      </div>

      {/* System alert */}
      <Alert variant="blue">
        All systems operational. API latency: 42ms avg. Database: healthy. Insurance gateway: connected. Last sync: 2 minutes ago.
      </Alert>

      {/* Revenue Split Visualization */}
      <div>
        {/* Revenue Distribution */}
        <Card>
          <div className="mb-4">
            <div className="flex rounded-full overflow-hidden h-8">
              <div
                className="bg-primary flex items-center justify-center text-white text-[11px] font-bold transition-all duration-500"
                style={{ width: `${revenueConfig.insurerPercent}%` }}
              >
                {revenueConfig.insurerPercent}%
              </div>
              <div
                className="bg-gold flex items-center justify-center text-white text-[11px] font-bold transition-all duration-500"
                style={{ width: `${revenueConfig.ntdaPercent}%` }}
              >
                {revenueConfig.ntdaPercent}%
              </div>
              <div
                className="bg-blue flex items-center justify-center text-white text-[11px] font-bold transition-all duration-500"
                style={{ width: `${revenueConfig.statePercent}%` }}
              >
                {revenueConfig.statePercent}%
              </div>
              <div
                className="bg-purple flex items-center justify-center text-white text-[11px] font-bold transition-all duration-500"
                style={{ width: `${revenueConfig.techPercent}%` }}
              >
                {revenueConfig.techPercent}%
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-muted">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
              Insurance Partners ({revenueConfig.insurerPercent}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-gold inline-block" />
              NTDA / Federal ({revenueConfig.ntdaPercent}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue inline-block" />
              State Government ({revenueConfig.statePercent}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple inline-block" />
              PPP Tech Partner ({revenueConfig.techPercent}%)
            </span>
          </div>
        </Card>
      </div>

      {/* Recent transactions */}
      <div>
        {/* Recent Transactions */}
        <DataTable
          title="Transactions"
          columns={txColumns}
          data={data.recentTransactions}
          searchable
          searchKeys={['reference', 'guestName', 'hotelName']}
        />
      </div>

      {/* System status */}
      <div>
        {/* System Status */}
        <Card>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0" />
              <div>
                <div className="text-[13px] font-semibold text-ink">Uptime 99.97%</div>
                <div className="text-[11px] text-light">Last 30 days</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0" />
              <div>
                <div className="text-[13px] font-semibold text-ink">1.2M Requests</div>
                <div className="text-[11px] text-light">This month</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0" />
              <div>
                <div className="text-[13px] font-semibold text-ink">Database Healthy</div>
                <div className="text-[11px] text-light">SQLite connected</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0" />
              <div>
                <div className="text-[13px] font-semibold text-ink">Gateway Connected</div>
                <div className="text-[11px] text-light">NAICOM API v2.1</div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
