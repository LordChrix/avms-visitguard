'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { StatusBadge, Badge } from '@/components/ui/Badge'
import { FormGroup, Input, Select, Textarea, FormRow } from '@/components/ui/FormElements'
import { Alert } from '@/components/ui/Alert'
import { useToast } from '@/components/ui/Toast'
import { formatDate, formatDateTime } from '@/types'
import { getWatchlist, addPOI, removePOI, triangulatePOI } from '../actions'

type POI = Awaited<ReturnType<typeof getWatchlist>>[number]
type TriangulationResult = Awaited<ReturnType<typeof triangulatePOI>>

export default function WatchlistPage() {
  const [data, setData] = useState<POI[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [triangOpen, setTriangOpen] = useState(false)
  const [triangResult, setTriangResult] = useState<TriangulationResult | null>(null)
  const [triangLoading, setTriangLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()

  const load = () => {
    setLoading(true)
    getWatchlist()
      .then(setData)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    const formData = new FormData(e.currentTarget)
    const result = await addPOI(formData)
    setSubmitting(false)
    if (result.error) {
      toast(result.error, 'error')
    } else {
      toast('Person of interest added to watchlist', 'success')
      setAddOpen(false)
      load()
    }
  }

  const handleRemove = async (id: number) => {
    if (!confirm('Clear this person from the watchlist?')) return
    const result = await removePOI(id)
    if (result.error) {
      toast(result.error, 'error')
    } else {
      toast('Person cleared from watchlist', 'success')
      load()
    }
  }

  const handleTriangulate = async (id: number) => {
    setTriangLoading(true)
    setTriangOpen(true)
    const result = await triangulatePOI(id)
    setTriangResult(result)
    setTriangLoading(false)
  }

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (row: POI) => (
        <span className="font-semibold text-ink">{row.firstName} {row.lastName}</span>
      ),
    },
    { key: 'passportNumber', label: 'Passport No.', render: (row: POI) => row.passportNumber || <span className="text-light">—</span> },
    { key: 'nin', label: 'NIN', render: (row: POI) => row.nin || <span className="text-light">—</span> },
    { key: 'nationality', label: 'Nationality' },
    {
      key: 'priority',
      label: 'Priority',
      render: (row: POI) => <StatusBadge status={row.priority} />,
    },
    {
      key: 'reason',
      label: 'Reason',
      render: (row: POI) => <span className="text-[12px] max-w-[200px] truncate block">{row.reason}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: POI) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: POI) => (
        <div className="flex items-center gap-1.5">
          {row.status === 'active' && (
            <>
              <Button size="xs" variant="gold" onClick={() => handleTriangulate(row.id)}>
                Triangulate
              </Button>
              <Button size="xs" variant="ghost" onClick={() => handleRemove(row.id)}>
                Clear
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted text-sm">Loading watchlist...</div>
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Persons of Interest"
        description="Active watchlist management"
        breadcrumb={['Law Enforcement', 'Watchlist']}
      />

      <DataTable
        title="Watchlist"
        columns={columns}
        data={data}
        searchKeys={['firstName', 'lastName', 'passportNumber', 'nin', 'nationality', 'reason']}
        actions={
          <Button size="sm" variant="danger" onClick={() => setAddOpen(true)}>
            + Add Person of Interest
          </Button>
        }
      />

      {/* Add POI Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Person of Interest"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="danger" size="sm" type="submit" form="add-poi-form" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add to Watchlist'}
            </Button>
          </>
        }
      >
        <form id="add-poi-form" onSubmit={handleAdd} className="space-y-3.5">
          <FormRow>
            <FormGroup label="First Name" required>
              <Input name="firstName" required />
            </FormGroup>
            <FormGroup label="Last Name" required>
              <Input name="lastName" required />
            </FormGroup>
          </FormRow>
          <FormRow>
            <FormGroup label="Passport Number">
              <Input name="passportNumber" />
            </FormGroup>
            <FormGroup label="NIN">
              <Input name="nin" />
            </FormGroup>
          </FormRow>
          <FormRow>
            <FormGroup label="Nationality" required>
              <Input name="nationality" required />
            </FormGroup>
            <FormGroup label="Priority" required>
              <Select name="priority" required>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </Select>
            </FormGroup>
          </FormRow>
          <FormGroup label="Reason" required>
            <Textarea name="reason" required placeholder="Detail the reason for adding this person to the watchlist..." />
          </FormGroup>
        </form>
      </Modal>

      {/* Triangulation Results Modal */}
      <Modal
        open={triangOpen}
        onClose={() => { setTriangOpen(false); setTriangResult(null) }}
        title={`Triangulation Results${triangResult?.poiName ? ` — ${triangResult.poiName}` : ''}`}
        wide
        footer={
          <Button variant="ghost" size="sm" onClick={() => { setTriangOpen(false); setTriangResult(null) }}>
            Close
          </Button>
        }
      >
        {triangLoading ? (
          <div className="text-muted text-[13px] text-center py-8">Searching all hotel records...</div>
        ) : triangResult?.error ? (
          <Alert variant="red">{triangResult.error}</Alert>
        ) : triangResult?.matches.length === 0 ? (
          <Alert variant="blue">No matching hotel guest records found for this person of interest.</Alert>
        ) : (
          <div className="space-y-3">
            <Alert variant="gold">
              Found {triangResult?.matches.length} matching hotel record(s) across the system.
            </Alert>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr className="bg-bg2">
                    <th className="text-left px-3 py-2 text-[11px] font-bold uppercase text-muted">Guest Name</th>
                    <th className="text-left px-3 py-2 text-[11px] font-bold uppercase text-muted">Hotel</th>
                    <th className="text-left px-3 py-2 text-[11px] font-bold uppercase text-muted">State</th>
                    <th className="text-left px-3 py-2 text-[11px] font-bold uppercase text-muted">Room</th>
                    <th className="text-left px-3 py-2 text-[11px] font-bold uppercase text-muted">Check-In</th>
                    <th className="text-left px-3 py-2 text-[11px] font-bold uppercase text-muted">Check-Out</th>
                  </tr>
                </thead>
                <tbody>
                  {triangResult?.matches.map((m) => (
                    <tr key={m.id} className="border-b border-bg2 bg-[#f8dbd8]/20">
                      <td className="px-3 py-2 font-semibold">{m.guestName}</td>
                      <td className="px-3 py-2">{m.hotelName}</td>
                      <td className="px-3 py-2">{m.hotelState}</td>
                      <td className="px-3 py-2">{m.roomNumber}</td>
                      <td className="px-3 py-2">{formatDate(m.checkIn)}</td>
                      <td className="px-3 py-2">{formatDate(m.checkOut)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
