'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatNaira } from '@/types'
import { getSignedHotels } from '../actions'

interface HotelData {
  id: number
  name: string
  state: string
  address: string
  email: string
  phone: string
  starRating: number
  complianceStatus: string
  totalGuests: number
  totalRecords: number
  paidCount: number
  unpaidCount: number
  paidPremiums: number
}

interface Summary {
  totalHotels: number
  totalPaidPremiums: number
  totalRecords: number
  totalPaid: number
  totalPending: number
}

export default function SignedHotelsPage() {
  const { data: session } = useSession()
  const [hotels, setHotels] = useState<HotelData[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedHotel, setSelectedHotel] = useState<HotelData | null>(null)

  useEffect(() => {
    if (session?.user?.insurerId) {
      getSignedHotels(session.user.insurerId)
        .then((result) => {
          setHotels(result.hotels)
          setSummary(result.summary)
        })
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [session])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm">Loading signed hotels...</div>
      </div>
    )
  }

  const columns = [
    {
      key: 'name',
      label: 'Hotel Name',
      render: (row: HotelData) => (
        <div>
          <div className="font-semibold text-ink">{row.name}</div>
          <div className="text-[11px] text-muted">{'★'.repeat(row.starRating)}{'☆'.repeat(5 - row.starRating)}</div>
        </div>
      ),
    },
    {
      key: 'state',
      label: 'Location',
    },
    {
      key: 'address',
      label: 'Address',
      render: (row: HotelData) => (
        <span className="text-[12px]">{row.address}</span>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      render: (row: HotelData) => (
        <span className="text-[12px]">{row.email}</span>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
    },
    {
      key: 'paidPremiums',
      label: 'Paid Premiums',
      render: (row: HotelData) => (
        <span className="font-semibold text-ink">{formatNaira(row.paidPremiums)}</span>
      ),
    },
    {
      key: 'counts',
      label: 'Total / Paid / Pending',
      render: (row: HotelData) => (
        <div className="flex items-center gap-1.5 text-[12px]">
          <span className="font-bold text-ink">{row.totalRecords}</span>
          <span className="text-muted">/</span>
          <span className="text-primary-dark font-semibold">{row.paidCount}</span>
          <span className="text-muted">/</span>
          <span className="text-gold font-semibold">{row.unpaidCount}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (row: HotelData) => (
        <Button variant="ghost" size="xs" onClick={() => setSelectedHotel(row)}>
          Details
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Signed Hotels"
        description="Contracted hotel partners"
        breadcrumb={['Insurance', 'Hotels']}
      />

      {/* Summary Stats */}
      {summary && (
        <div className="grid grid-cols-5 gap-4">
          <StatCard label="Total Hotels" value={summary.totalHotels} color="blue" />
          <StatCard label="Total Records" value={summary.totalRecords} color="green" />
          <StatCard label="Paid Records" value={summary.totalPaid} sub="Settled policies" color="green" />
          <StatCard label="Pending" value={summary.totalPending} sub="Awaiting payment" color="gold" />
          <StatCard label="Paid Premiums" value={formatNaira(summary.totalPaidPremiums)} color="green" />
        </div>
      )}

      <DataTable
        title="Signed Hotels"
        columns={columns}
        data={hotels}
        searchable
        searchKeys={['name', 'state', 'address', 'email']}
      />

      {/* Hotel Detail Modal */}
      <Modal
        open={!!selectedHotel}
        onClose={() => setSelectedHotel(null)}
        title="Hotel Details"
      >
        {selectedHotel && (
          <div className="space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-base font-bold text-ink">{selectedHotel.name}</h4>
                <div className="text-[13px] text-muted mt-0.5">
                  {'★'.repeat(selectedHotel.starRating)}{'☆'.repeat(5 - selectedHotel.starRating)} Star Hotel
                </div>
              </div>
              <StatusBadge status={selectedHotel.complianceStatus} />
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary pb-2 border-b-2 border-primary-light mb-3">
                Contact Information
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                <DetailRow label="State" value={selectedHotel.state} />
                <DetailRow label="Address" value={selectedHotel.address} />
                <DetailRow label="Email" value={selectedHotel.email} />
                <DetailRow label="Phone" value={selectedHotel.phone} />
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary pb-2 border-b-2 border-primary-light mb-3">
                Insurance Statistics
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                <DetailRow label="Total Guests" value={String(selectedHotel.totalGuests)} />
                <DetailRow label="Total Records" value={String(selectedHotel.totalRecords)} />
                <DetailRow label="Paid Policies" value={String(selectedHotel.paidCount)} />
                <DetailRow label="Pending Policies" value={String(selectedHotel.unpaidCount)} />
                <DetailRow label="Paid Premiums" value={formatNaira(selectedHotel.paidPremiums)} />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] font-bold uppercase tracking-wider text-muted">{label}</span>
      <span className="text-[13px] text-ink">{value}</span>
    </div>
  )
}
