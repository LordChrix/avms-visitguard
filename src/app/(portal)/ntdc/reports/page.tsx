'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { FormGroup, Input, Select } from '@/components/ui/FormElements'
import { useToast } from '@/components/ui/Toast'
import { formatNaira } from '@/types'
import { getReportsSummary } from '../actions'

interface ReportsSummary {
  totalHotels: number
  compliantHotels: number
  complianceRate: number
  totalInsuranceRecords: number
  paidRecords: number
  unpaidRecords: number
  totalRevenueCollected: number
  totalAlerts: number
  activeAlerts: number
  totalGuests: number
}

interface ReportConfig {
  id: string
  title: string
  description: string
  icon: string
  color: 'green' | 'blue' | 'gold' | 'red' | 'purple'
}

const reports: ReportConfig[] = [
  {
    id: 'compliance',
    title: 'Compliance Summary Report',
    description: 'Overview of hotel compliance status, scores, and trends across all registered properties.',
    icon: '🏨',
    color: 'green',
  },
  {
    id: 'insurance',
    title: 'Insurance Coverage Report',
    description: 'Complete insurance policy records including coverage types, premiums, and payment status.',
    icon: '🛡️',
    color: 'blue',
  },
  {
    id: 'revenue',
    title: 'Revenue Collection Report',
    description: 'Total premium collection data with payment trends and outstanding amounts.',
    icon: '💰',
    color: 'gold',
  },
  {
    id: 'performance',
    title: 'Hotel Performance Report',
    description: 'Hotel-by-hotel performance metrics including guest counts, insurance rates, and compliance scores.',
    icon: '📊',
    color: 'purple',
  },
  {
    id: 'alerts',
    title: 'Non-Compliance Alert Report',
    description: 'Summary of all compliance notices, alerts, escalations, and resolutions.',
    icon: '🚨',
    color: 'red',
  },
]

export default function ReportsPage() {
  const [summary, setSummary] = useState<ReportsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRanges, setDateRanges] = useState<Record<string, { from: string; to: string }>>({})
  const [formats, setFormats] = useState<Record<string, string>>({})
  const { toast } = useToast()

  useEffect(() => {
    getReportsSummary()
      .then(setSummary)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleDateChange = (reportId: string, field: 'from' | 'to', value: string) => {
    setDateRanges((prev) => ({
      ...prev,
      [reportId]: { ...prev[reportId], [field]: value },
    }))
  }

  const handleFormatChange = (reportId: string, value: string) => {
    setFormats((prev) => ({ ...prev, [reportId]: value }))
  }

  const handleDownload = (report: ReportConfig) => {
    const format = formats[report.id] || 'PDF'
    toast(`Report generation started: ${report.title} (${format})`, 'info')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading reports...</div>
      </div>
    )
  }

  const borderColorMap: Record<string, string> = {
    green: 'border-l-primary-medium',
    blue: 'border-l-blue',
    gold: 'border-l-gold',
    red: 'border-l-danger',
    purple: 'border-l-purple',
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Download Reports"
        description="Generate compliance reports"
        breadcrumb={['NTDC', 'Reports']}
      />

      {/* Summary statistics */}
      {summary && (
        <div className="grid grid-cols-5 gap-4">
          <StatCard label="Total Hotels" value={summary.totalHotels} color="green" />
          <StatCard label="Compliance Rate" value={`${summary.complianceRate}%`} color={summary.complianceRate >= 70 ? 'green' : 'red'} />
          <StatCard label="Insurance Records" value={summary.totalInsuranceRecords} sub={`${summary.paidRecords} paid / ${summary.unpaidRecords} unpaid`} color="blue" />
          <StatCard label="Revenue Collected" value={formatNaira(summary.totalRevenueCollected)} color="gold" />
          <StatCard label="Active Alerts" value={summary.activeAlerts} sub={`${summary.totalAlerts} total`} color="red" />
        </div>
      )}

      {/* Report cards */}
      <div className="space-y-4">
        {reports.map((report) => (
          <div
            key={report.id}
            className={`bg-surface border border-border rounded-[10px] shadow-sm border-l-[4px] ${borderColorMap[report.color]} overflow-hidden`}
          >
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3.5">
                  <div className="text-2xl mt-0.5">{report.icon}</div>
                  <div>
                    <h3 className="text-[15px] font-bold text-ink">{report.title}</h3>
                    <p className="text-[13px] text-muted mt-0.5 max-w-[500px]">{report.description}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-end gap-4">
                <FormGroup label="From">
                  <Input
                    type="date"
                    value={dateRanges[report.id]?.from || ''}
                    onChange={(e) => handleDateChange(report.id, 'from', e.target.value)}
                    className="w-[160px] h-8 text-[12px]"
                  />
                </FormGroup>
                <FormGroup label="To">
                  <Input
                    type="date"
                    value={dateRanges[report.id]?.to || ''}
                    onChange={(e) => handleDateChange(report.id, 'to', e.target.value)}
                    className="w-[160px] h-8 text-[12px]"
                  />
                </FormGroup>
                <FormGroup label="Format">
                  <Select
                    value={formats[report.id] || 'PDF'}
                    onChange={(e) => handleFormatChange(report.id, e.target.value)}
                    className="w-[120px] h-8 text-[12px]"
                  >
                    <option value="PDF">PDF</option>
                    <option value="CSV">CSV</option>
                    <option value="Excel">Excel</option>
                  </Select>
                </FormGroup>
                <Button variant="primary" size="sm" onClick={() => handleDownload(report)}>
                  Download
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
