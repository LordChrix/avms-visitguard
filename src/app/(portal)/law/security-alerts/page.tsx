'use client'

import { useEffect, useState, useMemo } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { FormGroup, Input, Select, Textarea, FormRow } from '@/components/ui/FormElements'
import { useToast } from '@/components/ui/Toast'
import { formatDateTime } from '@/types'
import { getSecurityAlerts, createSecurityAlert, resolveAlert, escalateAlert, getHotelsList } from '../actions'

type SecurityAlert = Awaited<ReturnType<typeof getSecurityAlerts>>[number]
type Hotel = Awaited<ReturnType<typeof getHotelsList>>[number]

const TYPE_LABELS: Record<string, string> = {
  watchlist_match: 'Watchlist Match',
  missing_person: 'Missing Person',
  interpol: 'Interpol',
  suspicious: 'Suspicious Behaviour',
  non_compliance: 'Non-Compliance',
}

const TYPE_VARIANTS: Record<string, 'red' | 'gold' | 'blue' | 'purple' | 'gray'> = {
  watchlist_match: 'red',
  missing_person: 'gold',
  interpol: 'purple',
  suspicious: 'blue',
  non_compliance: 'gray',
}

export default function SecurityAlertsPage() {
  const [data, setData] = useState<SecurityAlert[]>([])
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [filterType, setFilterType] = useState('')
  const [filterPriority, setFilterPriority] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const { toast } = useToast()

  const load = () => {
    setLoading(true)
    Promise.all([getSecurityAlerts(), getHotelsList()])
      .then(([alerts, htls]) => {
        setData(alerts)
        setHotels(htls)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return data.filter((a) => {
      if (filterType && a.type !== filterType) return false
      if (filterPriority && a.priority !== filterPriority) return false
      if (filterStatus && a.status !== filterStatus) return false
      return true
    })
  }, [data, filterType, filterPriority, filterStatus])

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    const formData = new FormData(e.currentTarget)
    const result = await createSecurityAlert(formData)
    setSubmitting(false)
    if (result.error) {
      toast(result.error, 'error')
    } else {
      toast('Security alert created', 'success')
      setAddOpen(false)
      load()
    }
  }

  const handleResolve = async (id: number) => {
    const result = await resolveAlert(id)
    if (result.error) {
      toast(result.error, 'error')
    } else {
      toast('Alert resolved', 'success')
      load()
    }
  }

  const handleEscalate = async (id: number) => {
    if (!confirm('Escalate this alert to HIGH priority?')) return
    const result = await escalateAlert(id)
    if (result.error) {
      toast(result.error, 'error')
    } else {
      toast('Alert escalated', 'warning')
      load()
    }
  }

  const columns = [
    {
      key: 'type',
      label: 'Type',
      render: (row: SecurityAlert) => (
        <Badge variant={TYPE_VARIANTS[row.type] || 'gray'}>
          {TYPE_LABELS[row.type] || row.type}
        </Badge>
      ),
    },
    {
      key: 'message',
      label: 'Message',
      render: (row: SecurityAlert) => (
        <span className="text-[12px] max-w-[300px] truncate block">{row.message}</span>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (row: SecurityAlert) => <StatusBadge status={row.priority} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: SecurityAlert) => <StatusBadge status={row.status} />,
    },
    {
      key: 'hotelName',
      label: 'Hotel',
      render: (row: SecurityAlert) => row.hotelName || <span className="text-light">—</span>,
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row: SecurityAlert) => (
        <span className="text-[12px] text-light">{formatDateTime(row.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: SecurityAlert) => (
        <div className="flex items-center gap-1.5">
          {row.status === 'active' && (
            <>
              <Button size="xs" variant="primary" onClick={() => handleResolve(row.id)}>
                Resolve
              </Button>
              <Button size="xs" variant="gold" onClick={() => handleEscalate(row.id)}>
                Escalate
              </Button>
            </>
          )}
          {row.status === 'escalated' && (
            <Button size="xs" variant="primary" onClick={() => handleResolve(row.id)}>
              Resolve
            </Button>
          )}
        </div>
      ),
    },
  ]

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted text-sm">Loading security alerts...</div>
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Security Alerts"
        description="Alert management"
        breadcrumb={['Law Enforcement', 'Alerts']}
      />

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Select
          className="!w-[180px] !h-8 !text-[12px]"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="">All Types</option>
          <option value="watchlist_match">Watchlist Match</option>
          <option value="missing_person">Missing Person</option>
          <option value="interpol">Interpol</option>
          <option value="suspicious">Suspicious Behaviour</option>
          <option value="non_compliance">Non-Compliance</option>
        </Select>
        <Select
          className="!w-[140px] !h-8 !text-[12px]"
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Select>
        <Select
          className="!w-[140px] !h-8 !text-[12px]"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="escalated">Escalated</option>
          <option value="resolved">Resolved</option>
        </Select>
        {(filterType || filterPriority || filterStatus) && (
          <Button
            size="xs"
            variant="ghost"
            onClick={() => { setFilterType(''); setFilterPriority(''); setFilterStatus('') }}
          >
            Clear Filters
          </Button>
        )}
      </div>

      <DataTable
        title={`Security Alerts (${filtered.length})`}
        columns={columns}
        data={filtered}
        searchKeys={['message', 'hotelName', 'createdBy']}
        actions={
          <Button size="sm" variant="danger" onClick={() => setAddOpen(true)}>
            + Create Alert
          </Button>
        }
      />

      {/* Create Alert Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Create Security Alert"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="danger" size="sm" type="submit" form="create-alert-form" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Alert'}
            </Button>
          </>
        }
      >
        <form id="create-alert-form" onSubmit={handleCreate} className="space-y-3.5">
          <FormRow>
            <FormGroup label="Alert Type" required>
              <Select name="type" required>
                <option value="">Select type...</option>
                <option value="watchlist_match">Watchlist Match</option>
                <option value="missing_person">Missing Person</option>
                <option value="interpol">Interpol</option>
                <option value="suspicious">Suspicious Behaviour</option>
              </Select>
            </FormGroup>
            <FormGroup label="Priority" required>
              <Select name="priority" required>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </Select>
            </FormGroup>
          </FormRow>
          <FormGroup label="Message" required>
            <Textarea name="message" required placeholder="Detail the security alert..." />
          </FormGroup>
          <FormGroup label="Related Hotel (optional)">
            <Select name="relatedHotelId">
              <option value="">No specific hotel</option>
              {hotels.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </Select>
          </FormGroup>
        </form>
      </Modal>
    </div>
  )
}
