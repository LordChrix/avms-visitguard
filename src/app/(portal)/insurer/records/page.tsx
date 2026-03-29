'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/FormElements'
import { formatNaira, formatDate, formatDateTime } from '@/types'
import { InsuranceCertificate } from '@/components/InsuranceCertificate'
import { getGuestRecords } from '../actions'

interface GuestRecord {
  id: number
  policyNumber: string
  guestName: string
  guestFirstName: string
  guestLastName: string
  guestNationality: string
  guestPhone: string | null
  guestEmail: string | null
  guestPassport: string | null
  guestNin: string | null
  guestCheckIn: string
  guestCheckOut: string
  guestRoomNumber: string
  hotelId: number
  hotelName: string
  hotelState: string
  hotelAddress: string
  hotelEmail: string
  hotelPhone: string
  coverageType: string
  premiumAmount: number
  issueDate: string
  expiryDate: string
  status: string
  paid: boolean
  paymentDate: string | null
  createdAt: string
}

const coverageLabels: Record<string, string> = {
  comprehensive: 'Comprehensive',
  terrorism_medical: 'Terrorism & Medical',
  terrorism_only: 'Terrorism Only',
}

export default function GuestRecordsPage() {
  const { data: session } = useSession()
  const [records, setRecords] = useState<GuestRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRecord, setSelectedRecord] = useState<GuestRecord | null>(null)
  const [certRecord, setCertRecord] = useState<GuestRecord | null>(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [coverageFilter, setCoverageFilter] = useState('')

  useEffect(() => {
    if (session?.user?.insurerId) {
      getGuestRecords(session.user.insurerId)
        .then(setRecords)
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [session])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm">Loading guest records...</div>
      </div>
    )
  }

  // Apply filters
  const filtered = records.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false
    if (coverageFilter && r.coverageType !== coverageFilter) return false
    return true
  })

  const columns = [
    {
      key: 'policyNumber',
      label: 'Policy No.',
      render: (row: GuestRecord) => (
        <span className="font-mono font-semibold text-primary">{row.policyNumber}</span>
      ),
    },
    {
      key: 'guestName',
      label: 'Guest',
      render: (row: GuestRecord) => (
        <div>
          <div className="font-semibold text-ink">{row.guestName}</div>
          <div className="text-[11px] text-muted">{row.guestNationality}</div>
        </div>
      ),
    },
    {
      key: 'hotelName',
      label: 'Hotel',
    },
    {
      key: 'coverageType',
      label: 'Coverage',
      render: (row: GuestRecord) => (
        <Badge variant="blue">{coverageLabels[row.coverageType] || row.coverageType}</Badge>
      ),
    },
    {
      key: 'premiumAmount',
      label: 'Premium',
      render: (row: GuestRecord) => (
        <span className="font-semibold">{formatNaira(row.premiumAmount)}</span>
      ),
    },
    {
      key: 'issueDate',
      label: 'Issue Date',
      render: (row: GuestRecord) => formatDate(row.issueDate),
    },
    {
      key: 'expiryDate',
      label: 'Expiry',
      render: (row: GuestRecord) => formatDate(row.expiryDate),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: GuestRecord) => (
        <div className="flex flex-col gap-1">
          <StatusBadge status={row.status} />
          {!row.paid && <Badge variant="red">Unpaid</Badge>}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: GuestRecord) => (
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="xs" onClick={() => setSelectedRecord(row)}>
            View
          </Button>
          <Button variant="outline" size="xs" onClick={() => setCertRecord(row)}>
            Print Certificate
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Guest Records"
        description="All insurance policies"
        breadcrumb={['Insurance', 'Guest Records']}
      />

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">Status:</span>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="!w-[150px] !h-8 !text-[12px]"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">Coverage:</span>
          <Select
            value={coverageFilter}
            onChange={(e) => setCoverageFilter(e.target.value)}
            className="!w-[180px] !h-8 !text-[12px]"
          >
            <option value="">All Coverage Types</option>
            <option value="comprehensive">Comprehensive</option>
            <option value="terrorism_medical">Terrorism & Medical</option>
            <option value="terrorism_only">Terrorism Only</option>
          </Select>
        </div>
        {(statusFilter || coverageFilter) && (
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              setStatusFilter('')
              setCoverageFilter('')
            }}
          >
            Clear Filters
          </Button>
        )}
        <div className="ml-auto text-[12px] text-muted font-medium">
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      <DataTable
        title="Insurance Records"
        columns={columns}
        data={filtered}
        searchable
        searchKeys={['policyNumber', 'guestName', 'hotelName']}
      />

      {/* Print Certificate */}
      {certRecord && (
        <InsuranceCertificate
          data={{
            policyNumber: certRecord.policyNumber,
            guestName: certRecord.guestName,
            nationality: certRecord.guestNationality,
            passportNumber: certRecord.guestPassport,
            nin: certRecord.guestNin,
            hotelName: certRecord.hotelName,
            hotelAddress: certRecord.hotelAddress,
            roomNumber: certRecord.guestRoomNumber,
            checkIn: certRecord.guestCheckIn,
            checkOut: certRecord.guestCheckOut,
            coverageType: certRecord.coverageType,
            premiumAmount: certRecord.premiumAmount,
            issueDate: certRecord.issueDate,
            expiryDate: certRecord.expiryDate,
            insurerName: '',
            paid: certRecord.paid,
          }}
          onClose={() => setCertRecord(null)}
        />
      )}

      {/* Detail Modal */}
      <Modal
        open={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
        title="Policy Detail"
        wide
      >
        {selectedRecord && (
          <div className="space-y-5">
            {/* Policy Information */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary pb-2 border-b-2 border-primary-light mb-3">
                Policy Information
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                <DetailRow label="Policy Number" value={selectedRecord.policyNumber} />
                <DetailRow label="Status">
                  <StatusBadge status={selectedRecord.status} />
                </DetailRow>
                <DetailRow label="Coverage Type" value={coverageLabels[selectedRecord.coverageType] || selectedRecord.coverageType} />
                <DetailRow label="Premium Amount" value={formatNaira(selectedRecord.premiumAmount)} />
                <DetailRow label="Issue Date" value={formatDate(selectedRecord.issueDate)} />
                <DetailRow label="Expiry Date" value={formatDate(selectedRecord.expiryDate)} />
                <DetailRow label="Payment Status">
                  {selectedRecord.paid ? <Badge variant="green">Paid</Badge> : <Badge variant="red">Unpaid</Badge>}
                </DetailRow>
                {selectedRecord.paymentDate && (
                  <DetailRow label="Payment Date" value={formatDateTime(selectedRecord.paymentDate)} />
                )}
              </div>
            </div>

            {/* Guest Information */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary pb-2 border-b-2 border-primary-light mb-3">
                Guest Information
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                <DetailRow label="Full Name" value={`${selectedRecord.guestFirstName} ${selectedRecord.guestLastName}`} />
                <DetailRow label="Nationality" value={selectedRecord.guestNationality} />
                {selectedRecord.guestPassport && <DetailRow label="Passport" value={selectedRecord.guestPassport} />}
                {selectedRecord.guestNin && <DetailRow label="NIN" value={selectedRecord.guestNin} />}
                {selectedRecord.guestPhone && <DetailRow label="Phone" value={selectedRecord.guestPhone} />}
                {selectedRecord.guestEmail && <DetailRow label="Email" value={selectedRecord.guestEmail} />}
                <DetailRow label="Room Number" value={selectedRecord.guestRoomNumber} />
                <DetailRow label="Check-In" value={formatDate(selectedRecord.guestCheckIn)} />
                <DetailRow label="Check-Out" value={formatDate(selectedRecord.guestCheckOut)} />
              </div>
            </div>

            {/* Hotel Information */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary pb-2 border-b-2 border-primary-light mb-3">
                Hotel Information
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                <DetailRow label="Hotel Name" value={selectedRecord.hotelName} />
                <DetailRow label="State" value={selectedRecord.hotelState} />
                <DetailRow label="Address" value={selectedRecord.hotelAddress} />
                <DetailRow label="Email" value={selectedRecord.hotelEmail} />
                <DetailRow label="Phone" value={selectedRecord.hotelPhone} />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function DetailRow({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] font-bold uppercase tracking-wider text-muted">{label}</span>
      {children || <span className="text-[13px] text-ink">{value || '--'}</span>}
    </div>
  )
}
