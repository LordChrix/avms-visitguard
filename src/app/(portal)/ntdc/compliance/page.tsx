'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { FormGroup, Textarea, Select } from '@/components/ui/FormElements'
import { useToast } from '@/components/ui/Toast'
import { getHotelCompliance, sendComplianceNotice } from '../actions'

interface HotelRow {
  id: number
  name: string
  state: string
  address: string
  starRating: number
  insurerName: string
  guestCount: number
  pendingPayments: number
  complianceStatus: string
  complianceScore: number
  lastPayment: string | null
}

export default function CompliancePage() {
  const [hotels, setHotels] = useState<HotelRow[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [noticeModal, setNoticeModal] = useState(false)
  const [selectedHotel, setSelectedHotel] = useState<HotelRow | null>(null)
  const [noticeMessage, setNoticeMessage] = useState('')
  const [sending, setSending] = useState(false)
  const { toast } = useToast()

  const loadData = () => {
    setLoading(true)
    getHotelCompliance()
      .then(setHotels)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [])

  const filteredHotels = filter === 'all'
    ? hotels
    : hotels.filter((h) => h.complianceStatus === filter)

  const openNoticeModal = (hotel: HotelRow) => {
    setSelectedHotel(hotel)
    setNoticeMessage('')
    setNoticeModal(true)
  }

  const handleSendNotice = async () => {
    if (!selectedHotel || !noticeMessage.trim()) {
      toast('Please enter a compliance notice message', 'warning')
      return
    }

    setSending(true)
    try {
      const result = await sendComplianceNotice(selectedHotel.id, noticeMessage)
      if (result.error) {
        toast(result.error, 'error')
      } else {
        toast(`Compliance notice sent to ${selectedHotel.name}`, 'success')
        setNoticeModal(false)
        setSelectedHotel(null)
        setNoticeMessage('')
      }
    } catch {
      toast('Failed to send notice', 'error')
    } finally {
      setSending(false)
    }
  }

  const scoreColor = (score: number) => {
    if (score >= 80) return 'text-primary-dark font-bold'
    if (score >= 50) return 'text-gold font-bold'
    return 'text-danger font-bold'
  }

  const columns = [
    {
      key: 'name',
      label: 'Hotel Name',
      render: (row: HotelRow) => (
        <div>
          <div className="font-semibold text-ink">{row.name}</div>
          <div className="text-[11px] text-muted">{'★'.repeat(row.starRating)} &middot; {row.state}</div>
        </div>
      ),
    },
    {
      key: 'state',
      label: 'Location',
      render: (row: HotelRow) => (
        <div className="text-[13px]">{row.address}</div>
      ),
    },
    { key: 'insurerName', label: 'Insurer' },
    {
      key: 'guestCount',
      label: 'Guests',
      render: (row: HotelRow) => (
        <span className="font-semibold">{row.guestCount}</span>
      ),
    },
    {
      key: 'pendingPayments',
      label: 'Pending Payments',
      render: (row: HotelRow) => (
        <span className={row.pendingPayments > 0 ? 'text-danger font-semibold' : 'text-muted'}>
          {row.pendingPayments}
        </span>
      ),
    },
    {
      key: 'complianceStatus',
      label: 'Status',
      render: (row: HotelRow) => <StatusBadge status={row.complianceStatus} />,
    },
    {
      key: 'complianceScore',
      label: 'Score',
      render: (row: HotelRow) => (
        <span className={scoreColor(row.complianceScore)}>{row.complianceScore}%</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: HotelRow) => (
        <div className="flex items-center gap-1.5">
          {row.complianceStatus !== 'compliant' && (
            <Button variant="danger" size="xs" onClick={() => openNoticeModal(row)}>
              Send Notice
            </Button>
          )}
        </div>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading compliance data...</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hotel Compliance"
        description="Compliance monitoring by hotel"
        breadcrumb={['NTDC', 'Compliance']}
      />

      {/* Table */}
      <DataTable
        title={`Hotels (${filteredHotels.length})`}
        columns={columns}
        data={filteredHotels}
        searchable
        searchKeys={['name', 'state', 'insurerName', 'address']}
        actions={
          <Select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-8 w-[180px] text-[12px]"
          >
            <option value="all">All Status</option>
            <option value="compliant">Compliant</option>
            <option value="partial">Partial</option>
            <option value="non-compliant">Non-Compliant</option>
          </Select>
        }
      />

      {/* Send Notice Modal */}
      <Modal
        open={noticeModal}
        onClose={() => setNoticeModal(false)}
        title={`Send Compliance Notice${selectedHotel ? ` - ${selectedHotel.name}` : ''}`}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setNoticeModal(false)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={handleSendNotice} disabled={sending}>
              {sending ? 'Sending...' : 'Send Notice'}
            </Button>
          </>
        }
      >
        {selectedHotel && (
          <div className="space-y-4">
            <div className="bg-bg rounded-md p-3.5 border border-border">
              <div className="grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <span className="text-muted">Hotel:</span>{' '}
                  <span className="font-semibold text-ink">{selectedHotel.name}</span>
                </div>
                <div>
                  <span className="text-muted">Location:</span>{' '}
                  <span className="font-semibold text-ink">{selectedHotel.state}</span>
                </div>
                <div>
                  <span className="text-muted">Status:</span>{' '}
                  <StatusBadge status={selectedHotel.complianceStatus} />
                </div>
                <div>
                  <span className="text-muted">Score:</span>{' '}
                  <span className={scoreColor(selectedHotel.complianceScore)}>
                    {selectedHotel.complianceScore}%
                  </span>
                </div>
                <div>
                  <span className="text-muted">Pending Payments:</span>{' '}
                  <span className="font-semibold text-danger">{selectedHotel.pendingPayments}</span>
                </div>
                <div>
                  <span className="text-muted">Insurer:</span>{' '}
                  <span className="font-semibold text-ink">{selectedHotel.insurerName}</span>
                </div>
              </div>
            </div>
            <FormGroup label="Compliance Notice Message" required>
              <Textarea
                placeholder="Describe the compliance issue and required corrective actions..."
                value={noticeMessage}
                onChange={(e) => setNoticeMessage(e.target.value)}
                rows={5}
              />
            </FormGroup>
          </div>
        )}
      </Modal>
    </div>
  )
}
