'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/FormElements'
import { useToast } from '@/components/ui/Toast'
import { formatDateTime } from '@/types'
import { getAlerts, resolveAlert, escalateAlert } from '../actions'

interface AlertRow {
  id: number
  type: string
  message: string
  priority: string
  status: string
  hotelName: string | null
  createdBy: string | null
  createdAt: string
}

const alertTypeLabels: Record<string, string> = {
  non_compliance: 'Non-Compliance',
  watchlist_match: 'Watchlist Match',
  missing_person: 'Missing Person',
  interpol: 'Interpol',
  suspicious: 'Suspicious Activity',
}

const alertTypeBadgeVariant: Record<string, 'red' | 'purple' | 'gold' | 'blue' | 'gray'> = {
  non_compliance: 'red',
  watchlist_match: 'purple',
  missing_person: 'gold',
  interpol: 'red',
  suspicious: 'blue',
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertRow[]>([])
  const [loading, setLoading] = useState(true)
  const [filterType, setFilterType] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const { toast } = useToast()

  const loadData = () => {
    setLoading(true)
    getAlerts()
      .then(setAlerts)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [])

  const filtered = alerts.filter((a) => {
    if (filterType !== 'all' && a.type !== filterType) return false
    if (filterPriority !== 'all' && a.priority !== filterPriority) return false
    if (filterStatus !== 'all' && a.status !== filterStatus) return false
    return true
  })

  const handleResolve = async (alertId: number) => {
    try {
      const result = await resolveAlert(alertId)
      if (result.error) {
        toast(result.error, 'error')
      } else {
        toast('Alert resolved successfully', 'success')
        loadData()
      }
    } catch {
      toast('Failed to resolve alert', 'error')
    }
  }

  const handleEscalate = async (alertId: number) => {
    try {
      const result = await escalateAlert(alertId)
      if (result.error) {
        toast(result.error, 'error')
      } else {
        toast('Alert escalated successfully', 'warning')
        loadData()
      }
    } catch {
      toast('Failed to escalate alert', 'error')
    }
  }

  const columns = [
    {
      key: 'type',
      label: 'Type',
      render: (row: AlertRow) => (
        <Badge variant={alertTypeBadgeVariant[row.type] || 'gray'}>
          {alertTypeLabels[row.type] || row.type}
        </Badge>
      ),
    },
    {
      key: 'message',
      label: 'Message',
      className: 'max-w-[320px]',
      render: (row: AlertRow) => (
        <div>
          <div className="text-[13px] text-ink truncate max-w-[320px]">{row.message}</div>
          {row.hotelName && (
            <div className="text-[11px] text-muted mt-0.5">{row.hotelName}</div>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row: AlertRow) => (
        <span className="text-[12px]">{formatDateTime(row.createdAt)}</span>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (row: AlertRow) => <StatusBadge status={row.priority} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: AlertRow) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: AlertRow) => (
        <div className="flex gap-1.5">
          {row.status === 'active' && (
            <>
              <Button variant="primary" size="xs" onClick={() => handleResolve(row.id)}>
                Resolve
              </Button>
              <Button variant="gold" size="xs" onClick={() => handleEscalate(row.id)}>
                Escalate
              </Button>
            </>
          )}
          {row.status === 'escalated' && (
            <Button variant="primary" size="xs" onClick={() => handleResolve(row.id)}>
              Resolve
            </Button>
          )}
          {row.status === 'resolved' && (
            <span className="text-[11px] text-muted">Closed</span>
          )}
        </div>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading alerts...</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Alerts"
        description="System and compliance alerts"
        breadcrumb={['NTDC', 'Alerts']}
      />

      {/* Table */}
      <DataTable
        title={`Alerts (${filtered.length})`}
        columns={columns}
        data={filtered}
        searchable
        searchKeys={['message', 'hotelName', 'type']}
        actions={
          <div className="flex gap-2">
            <Select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="h-8 w-[160px] text-[12px]"
            >
              <option value="all">All Types</option>
              <option value="non_compliance">Non-Compliance</option>
              <option value="watchlist_match">Watchlist Match</option>
              <option value="missing_person">Missing Person</option>
              <option value="interpol">Interpol</option>
              <option value="suspicious">Suspicious</option>
            </Select>
            <Select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="h-8 w-[130px] text-[12px]"
            >
              <option value="all">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
            <Select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-8 w-[130px] text-[12px]"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="resolved">Resolved</option>
              <option value="escalated">Escalated</option>
            </Select>
          </div>
        }
      />
    </div>
  )
}
