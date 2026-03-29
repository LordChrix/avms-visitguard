'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { formatDate, formatNaira } from '@/types'
import { getReservations, createInsuranceRecord } from '../actions'

interface Guest {
  id: number
  firstName: string
  lastName: string
  name: string
  nationality: string
  dob: string | null
  passportNumber: string | null
  nin: string | null
  phone: string | null
  email: string | null
  roomNumber: string
  checkIn: string
  checkOut: string
  purpose: string | null
  numberOfGuests: number
  insuranceStatus: string
  policyNumber: string | null
  coverageType: string | null
  premiumAmount: number | null
  createdAt: string
}

const COVERAGE_LABELS: Record<string, string> = {
  comprehensive: 'Comprehensive',
  terrorism_medical: 'Terrorism & Medical',
  terrorism_only: 'Terrorism Only',
}

export default function ReservationsPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [guests, setGuests] = useState<Guest[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)
  const [insureGuest, setInsureGuest] = useState<Guest | null>(null)
  const [insuring, setInsuring] = useState(false)
  const [coverageType, setCoverageType] = useState('comprehensive')

  const loadData = () => {
    if (!session?.user?.hotelId) return
    setLoading(true)
    getReservations(session.user.hotelId)
      .then(setGuests)
      .catch(() => toast('Failed to load reservations', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [session?.user?.hotelId])

  const handleQuickInsure = async () => {
    if (!insureGuest) return
    setInsuring(true)

    const fd = new FormData()
    fd.set('guestId', String(insureGuest.id))
    fd.set('coverageType', coverageType)
    fd.set('issueDate', new Date().toISOString().split('T')[0])
    fd.set('expiryDate', insureGuest.checkOut.split('T')[0])

    const result = await createInsuranceRecord(fd)
    setInsuring(false)

    if (result.error) {
      toast(result.error, 'error')
    } else {
      toast(`Insurance issued: ${result.policyNumber}`, 'success')
      setInsureGuest(null)
      loadData()
    }
  }

  const columns = [
    { key: 'name', label: 'Guest', render: (row: Guest) => (
      <span className="font-semibold text-ink">{row.name}</span>
    )},
    { key: 'nationality', label: 'Nationality' },
    { key: 'passportNin', label: 'Passport/NIN', render: (row: Guest) => (
      <span className="font-mono text-[12px]">{row.passportNumber || row.nin || '-'}</span>
    )},
    { key: 'roomNumber', label: 'Room' },
    { key: 'checkIn', label: 'Check-In', render: (row: Guest) => formatDate(row.checkIn) },
    { key: 'checkOut', label: 'Check-Out', render: (row: Guest) => formatDate(row.checkOut) },
    { key: 'purpose', label: 'Purpose', render: (row: Guest) => row.purpose || '-' },
    { key: 'insuranceStatus', label: 'Insurance', render: (row: Guest) => <StatusBadge status={row.insuranceStatus} /> },
    { key: 'actions', label: 'Actions', render: (row: Guest) => (
      <div className="flex items-center gap-1.5">
        <Button size="xs" variant="ghost" onClick={() => setSelectedGuest(row)}>View</Button>
        {row.insuranceStatus !== 'insured' && (
          <Button size="xs" variant="primary" onClick={() => { setInsureGuest(row); setCoverageType('comprehensive') }}>
            Insure
          </Button>
        )}
      </div>
    )},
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
        title="Reservations"
        description="Guest reservation records"
        breadcrumb={['Hotel', 'Reservations']}
        actions={
          <Link href="/hotel/new-reservation">
            <Button variant="primary">+ New Reservation</Button>
          </Link>
        }
      />

      <DataTable
        title={`All Reservations (${guests.length})`}
        columns={columns}
        data={guests}
        searchable
        searchKeys={['name', 'nationality', 'passportNumber', 'nin', 'roomNumber']}
      />

      {/* Guest Detail Modal */}
      <Modal open={!!selectedGuest} onClose={() => setSelectedGuest(null)} title="Guest Details" wide>
        {selectedGuest && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Full Name</div>
                <div className="text-[14px] font-semibold text-ink">{selectedGuest.name}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Nationality</div>
                <div className="text-[14px] text-ink">{selectedGuest.nationality}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Passport Number</div>
                <div className="text-[14px] font-mono text-ink">{selectedGuest.passportNumber || '-'}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">NIN</div>
                <div className="text-[14px] font-mono text-ink">{selectedGuest.nin || '-'}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Date of Birth</div>
                <div className="text-[14px] text-ink">{selectedGuest.dob ? formatDate(selectedGuest.dob) : '-'}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Phone</div>
                <div className="text-[14px] text-ink">{selectedGuest.phone || '-'}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Email</div>
                <div className="text-[14px] text-ink">{selectedGuest.email || '-'}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Number of Guests</div>
                <div className="text-[14px] text-ink">{selectedGuest.numberOfGuests}</div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-3">Reservation Details</div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[11px] uppercase font-bold text-muted mb-1">Room Number</div>
                  <div className="text-[14px] font-semibold text-ink">{selectedGuest.roomNumber}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase font-bold text-muted mb-1">Purpose</div>
                  <div className="text-[14px] text-ink">{selectedGuest.purpose || '-'}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase font-bold text-muted mb-1">Check-In</div>
                  <div className="text-[14px] text-ink">{formatDate(selectedGuest.checkIn)}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase font-bold text-muted mb-1">Check-Out</div>
                  <div className="text-[14px] text-ink">{formatDate(selectedGuest.checkOut)}</div>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-3">Insurance Status</div>
              <div className="flex items-center gap-3 mb-3">
                <StatusBadge status={selectedGuest.insuranceStatus} />
                {selectedGuest.policyNumber && (
                  <span className="font-mono text-[12px] text-muted">{selectedGuest.policyNumber}</span>
                )}
              </div>
              {selectedGuest.coverageType && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-[11px] uppercase font-bold text-muted mb-1">Coverage Type</div>
                    <div className="text-[14px] text-ink">{COVERAGE_LABELS[selectedGuest.coverageType] || selectedGuest.coverageType}</div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase font-bold text-muted mb-1">Premium</div>
                    <div className="text-[14px] font-semibold text-ink">{selectedGuest.premiumAmount ? formatNaira(selectedGuest.premiumAmount) : '-'}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-border pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-3">Timeline</div>
              <div className="space-y-2">
                <div className="flex items-center gap-3 text-[13px]">
                  <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  <span className="text-muted">Reservation created</span>
                  <span className="text-ink font-medium ml-auto">{formatDate(selectedGuest.createdAt)}</span>
                </div>
                <div className="flex items-center gap-3 text-[13px]">
                  <span className="w-2 h-2 rounded-full bg-blue shrink-0" />
                  <span className="text-muted">Check-in date</span>
                  <span className="text-ink font-medium ml-auto">{formatDate(selectedGuest.checkIn)}</span>
                </div>
                <div className="flex items-center gap-3 text-[13px]">
                  <span className="w-2 h-2 rounded-full bg-gold shrink-0" />
                  <span className="text-muted">Check-out date</span>
                  <span className="text-ink font-medium ml-auto">{formatDate(selectedGuest.checkOut)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Quick Insure Modal */}
      <Modal
        open={!!insureGuest}
        onClose={() => setInsureGuest(null)}
        title="Quick Insure Guest"
        footer={
          <div className="flex gap-2.5">
            <Button variant="ghost" onClick={() => setInsureGuest(null)}>Cancel</Button>
            <Button variant="primary" onClick={handleQuickInsure} disabled={insuring}>
              {insuring ? 'Issuing...' : 'Issue Insurance'}
            </Button>
          </div>
        }
      >
        {insureGuest && (
          <div className="space-y-4">
            <div className="bg-bg rounded-lg p-3.5 border border-border">
              <div className="text-[13px] font-semibold text-ink">{insureGuest.name}</div>
              <div className="text-[12px] text-muted mt-0.5">
                Room {insureGuest.roomNumber} &middot; {insureGuest.nationality} &middot; {formatDate(insureGuest.checkIn)} - {formatDate(insureGuest.checkOut)}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">Coverage Type</div>
              <div className="space-y-2">
                {[
                  { value: 'comprehensive', label: 'Comprehensive Coverage', price: 12500 },
                  { value: 'terrorism_medical', label: 'Terrorism & Medical', price: 8750 },
                  { value: 'terrorism_only', label: 'Terrorism Only', price: 5000 },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                      coverageType === opt.value
                        ? 'border-primary bg-primary-light'
                        : 'border-border bg-surface hover:border-primary-border'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="coverage"
                        value={opt.value}
                        checked={coverageType === opt.value}
                        onChange={(e) => setCoverageType(e.target.value)}
                        className="accent-[#006d3c]"
                      />
                      <span className="text-[13px] font-medium text-ink">{opt.label}</span>
                    </div>
                    <span className="text-[13px] font-bold text-ink">{formatNaira(opt.price)}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
