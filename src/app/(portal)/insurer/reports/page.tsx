'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatNaira } from '@/types'
import { getReportsData } from '../actions'

interface CoverageItem {
  type: string
  count: number
  paidCount: number
  totalPremium: number
}

interface MonthlyStat {
  month: string
  policies: number
  earnings: number
}

interface SummaryData {
  totalPolicies: number
  activePolicies: number
  expiredPolicies: number
  totalPremiums: number
  paidPolicies: number
  unpaidPolicies: number
  totalEarnings: number
}

interface ReportsData {
  coverageBreakdown: CoverageItem[]
  monthlyStats: MonthlyStat[]
  summary: SummaryData
}

const coverageLabels: Record<string, string> = {
  comprehensive: 'Comprehensive',
  terrorism_medical: 'Terrorism & Medical',
  terrorism_only: 'Terrorism Only',
}

const coverageColors: Record<string, 'green' | 'blue' | 'purple'> = {
  comprehensive: 'green',
  terrorism_medical: 'blue',
  terrorism_only: 'purple',
}

export default function ReportsPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<ReportsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session?.user?.insurerId) {
      getReportsData(session.user.insurerId)
        .then(setData)
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [session])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm">Loading reports...</div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm">Unable to load reports data.</div>
      </div>
    )
  }

  const maxPolicies = Math.max(...data.monthlyStats.map((m) => m.policies), 1)
  const maxEarnings = Math.max(...data.monthlyStats.map((m) => m.earnings), 1)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports & Analytics"
        description="Coverage and performance data"
        breadcrumb={['Insurance', 'Reports']}
      />

      {/* Summary Statistics */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total Policies" value={data.summary.totalPolicies} color="blue" />
        <StatCard label="Active Policies" value={data.summary.activePolicies} sub={`${data.summary.expiredPolicies} expired`} color="green" />
        <StatCard label="Total Premiums" value={formatNaira(data.summary.totalPremiums)} color="gold" />
        <StatCard label="Total Earnings" value={formatNaira(data.summary.totalEarnings)} sub={`${data.summary.paidPolicies} paid, ${data.summary.unpaidPolicies} unpaid`} color="green" />
      </div>

      {/* Coverage Breakdown */}
      <div className="grid grid-cols-3 gap-4">
        {data.coverageBreakdown.map((item) => (
          <div
            key={item.type}
            className="bg-surface border border-border rounded-[10px] p-5 shadow-sm"
          >
            <div className="flex items-center justify-between mb-3">
              <Badge variant={coverageColors[item.type] || 'blue'}>
                {coverageLabels[item.type] || item.type}
              </Badge>
              <span className="text-[24px] font-extrabold text-ink">{item.count}</span>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-muted">Total Policies</span>
                <span className="font-semibold text-ink">{item.count}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-muted">Paid</span>
                <span className="font-semibold text-primary-dark">{item.paidCount}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-muted">Unpaid</span>
                <span className="font-semibold text-gold">{item.count - item.paidCount}</span>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-muted">Total Premium</span>
                <span className="font-bold text-ink">{formatNaira(item.totalPremium)}</span>
              </div>
            </div>

            {/* Mini progress bar */}
            {item.count > 0 && (
              <div className="mt-3">
                <div className="h-2 bg-bg2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${(item.paidCount / item.count) * 100}%` }}
                  />
                </div>
                <div className="text-[10px] text-muted mt-1 text-right">
                  {Math.round((item.paidCount / item.count) * 100)}% paid
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Monthly Performance Chart */}
      <Card title="Monthly Performance (Last 12 Months)">
        <div className="space-y-5">
          {/* Policies bar chart */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-3">Policies Issued</div>
            <div className="flex items-end gap-2 h-[120px]">
              {data.monthlyStats.map((m) => (
                <div key={`p-${m.month}`} className="flex-1 flex flex-col items-center gap-1">
                  <div className="text-[9px] font-bold text-ink">{m.policies > 0 ? m.policies : ''}</div>
                  <div className="w-full flex justify-center">
                    <div
                      className="w-6 bg-blue rounded-t-[3px] transition-all"
                      style={{ height: `${Math.max((m.policies / maxPolicies) * 90, m.policies > 0 ? 4 : 1)}px` }}
                    />
                  </div>
                  <div className="text-[8px] text-muted font-medium leading-none">{m.month}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="h-px bg-border" />

          {/* Earnings bar chart */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-3">Earnings</div>
            <div className="flex items-end gap-2 h-[120px]">
              {data.monthlyStats.map((m) => (
                <div key={`e-${m.month}`} className="flex-1 flex flex-col items-center gap-1">
                  <div className="text-[9px] font-bold text-ink">{m.earnings > 0 ? formatNaira(m.earnings) : ''}</div>
                  <div className="w-full flex justify-center">
                    <div
                      className="w-6 bg-primary rounded-t-[3px] transition-all"
                      style={{ height: `${Math.max((m.earnings / maxEarnings) * 90, m.earnings > 0 ? 4 : 1)}px` }}
                    />
                  </div>
                  <div className="text-[8px] text-muted font-medium leading-none">{m.month}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Summary Table */}
      <Card title="Summary Statistics">
        <div className="grid grid-cols-2 gap-5">
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-primary pb-2 border-b-2 border-primary-light">
              Policy Metrics
            </div>
            <SummaryRow label="Total Policies" value={String(data.summary.totalPolicies)} />
            <SummaryRow label="Active" value={String(data.summary.activePolicies)} />
            <SummaryRow label="Expired" value={String(data.summary.expiredPolicies)} />
            <SummaryRow label="Paid" value={String(data.summary.paidPolicies)} />
            <SummaryRow label="Unpaid" value={String(data.summary.unpaidPolicies)} />
          </div>
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-primary pb-2 border-b-2 border-primary-light">
              Financial Metrics
            </div>
            <SummaryRow label="Total Premiums" value={formatNaira(data.summary.totalPremiums)} />
            <SummaryRow label="Total Earnings" value={formatNaira(data.summary.totalEarnings)} />
            <SummaryRow
              label="Avg. Premium per Policy"
              value={data.summary.totalPolicies > 0 ? formatNaira(Math.round(data.summary.totalPremiums / data.summary.totalPolicies)) : '--'}
            />
            <SummaryRow
              label="Payment Rate"
              value={data.summary.totalPolicies > 0 ? `${Math.round((data.summary.paidPolicies / data.summary.totalPolicies) * 100)}%` : '--'}
            />
          </div>
        </div>
      </Card>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-[13px] py-1">
      <span className="text-muted">{label}</span>
      <span className="font-bold text-ink">{value}</span>
    </div>
  )
}
