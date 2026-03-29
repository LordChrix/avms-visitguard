'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatDate } from '@/types'
import { getAllReservations } from '../actions'

interface ReservationRow {
  id: number
  firstName: string
  lastName: string
  guestName: string
  nationality: string
  phone: string | null
  email: string | null
  hotelName: string
  hotelState: string
  roomNumber: string
  checkIn: string
  checkOut: string
  purpose: string
  numberOfGuests: number
  insuranceStatus: string
}

export default function AllReservationsPage() {
  const [reservations, setReservations] = useState<ReservationRow[]>([])
  const [loading, setLoading] = useState(true)
  const [detailModal, setDetailModal] = useState(false)
  const [selectedGuest, setSelectedGuest] = useState<ReservationRow | null>(null)

  useEffect(() => {
    getAllReservations()
      .then(setReservations)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const openDetail = (guest: ReservationRow) => {
    setSelectedGuest(guest)
    setDetailModal(true)
  }

  const columns = [
    {
      key: 'guestName',
      label: 'Guest',
      render: (row: ReservationRow) => (
        <div>
          <div className="font-semibold text-ink">{row.guestName}</div>
          <div className="text-[11px] text-muted">{row.email || 'No email'}</div>
        </div>
      ),
    },
    { key: 'nationality', label: 'Nationality' },
    {
      key: 'hotelName',
      label: 'Hotel',
      render: (row: ReservationRow) => (
        <div>
          <div className="text-[13px] font-medium">{row.hotelName}</div>
          <div className="text-[11px] text-muted">{row.hotelState}</div>
        </div>
      ),
    },
    { key: 'roomNumber', label: 'Room' },
    {
      key: 'checkIn',
      label: 'Check-In',
      render: (row: ReservationRow) => formatDate(row.checkIn),
    },
    {
      key: 'checkOut',
      label: 'Check-Out',
      render: (row: ReservationRow) => formatDate(row.checkOut),
    },
    {
      key: 'purpose',
      label: 'Purpose',
      render: (row: ReservationRow) => (
        <span className="text-[12px] capitalize">{row.purpose}</span>
      ),
    },
    {
      key: 'insuranceStatus',
      label: 'Insurance',
      render: (row: ReservationRow) => <StatusBadge status={row.insuranceStatus} />,
    },
    {
      key: 'actions',
      label: '',
      render: (row: ReservationRow) => (
        <Button variant="ghost" size="xs" onClick={() => openDetail(row)}>
          View
        </Button>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading reservations...</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="All Reservations"
        description="Platform-wide guest bookings"
        breadcrumb={['NTDC', 'Reservations']}
      />

      {/* Table */}
      <DataTable
        title={`Reservations (${reservations.length})`}
        columns={columns}
        data={reservations}
        searchable
        searchKeys={['guestName', 'nationality', 'hotelName', 'hotelState', 'roomNumber']}
      />

      {/* Guest Detail Modal */}
      <Modal
        open={detailModal}
        onClose={() => setDetailModal(false)}
        title="Guest Reservation Detail"
        footer={
          <Button variant="ghost" size="sm" onClick={() => setDetailModal(false)}>Close</Button>
        }
      >
        {selectedGuest && (
          <div className="space-y-4">
            <div className="bg-bg rounded-md p-4 border border-border space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">Guest Information</div>
              <div className="grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <span className="text-muted">Full Name:</span>{' '}
                  <span className="font-semibold text-ink">{selectedGuest.firstName} {selectedGuest.lastName}</span>
                </div>
                <div>
                  <span className="text-muted">Nationality:</span>{' '}
                  <span className="text-ink">{selectedGuest.nationality}</span>
                </div>
                <div>
                  <span className="text-muted">Phone:</span>{' '}
                  <span className="text-ink">{selectedGuest.phone || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted">Email:</span>{' '}
                  <span className="text-ink">{selectedGuest.email || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted">Party Size:</span>{' '}
                  <span className="font-semibold text-ink">{selectedGuest.numberOfGuests}</span>
                </div>
                <div>
                  <span className="text-muted">Insurance:</span>{' '}
                  <StatusBadge status={selectedGuest.insuranceStatus} />
                </div>
              </div>
            </div>

            <div className="bg-bg rounded-md p-4 border border-border space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">Stay Details</div>
              <div className="grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <span className="text-muted">Hotel:</span>{' '}
                  <span className="font-semibold text-ink">{selectedGuest.hotelName}</span>
                </div>
                <div>
                  <span className="text-muted">State:</span>{' '}
                  <span className="text-ink">{selectedGuest.hotelState}</span>
                </div>
                <div>
                  <span className="text-muted">Room:</span>{' '}
                  <span className="font-semibold text-ink">{selectedGuest.roomNumber}</span>
                </div>
                <div>
                  <span className="text-muted">Purpose:</span>{' '}
                  <span className="text-ink capitalize">{selectedGuest.purpose}</span>
                </div>
                <div>
                  <span className="text-muted">Check-In:</span>{' '}
                  <span className="text-ink">{formatDate(selectedGuest.checkIn)}</span>
                </div>
                <div>
                  <span className="text-muted">Check-Out:</span>{' '}
                  <span className="text-ink">{formatDate(selectedGuest.checkOut)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
