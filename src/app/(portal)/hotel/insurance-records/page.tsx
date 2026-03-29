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
import { InsuranceCertificate } from '@/components/InsuranceCertificate'
import { formatNaira, formatDate } from '@/types'
import { getInsuranceRecords, processPayment } from '../actions'

interface InsuranceRecord {
  id: number
  policyNumber: string
  guestId: number
  guestName: string
  guestNationality: string
  guestPassport: string | null
  guestNin: string | null
  guestPhone: string | null
  guestEmail: string | null
  hotelName: string
  hotelAddress: string
  roomNumber: string
  checkIn: string
  checkOut: string
  insurerName: string
  coverageType: string
  premiumAmount: number
  issueDate: string
  expiryDate: string
  paid: boolean
  paymentDate: string | null
  status: string
  createdAt: string
}

interface CertificateData {
  policyNumber: string
  guestName: string
  nationality: string
  passportNumber?: string | null
  nin?: string | null
  hotelName: string
  hotelAddress: string
  roomNumber: string
  checkIn: string | Date
  checkOut: string | Date
  coverageType: string
  premiumAmount: number
  issueDate: string | Date
  expiryDate: string | Date
  insurerName: string
  paid: boolean
}

const COVERAGE_LABELS: Record<string, string> = {
  comprehensive: 'Comprehensive',
  terrorism_medical: 'Terrorism & Medical',
  terrorism_only: 'Terrorism Only',
}

export default function InsuranceRecordsPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [records, setRecords] = useState<InsuranceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRecord, setSelectedRecord] = useState<InsuranceRecord | null>(null)
  const [paying, setPaying] = useState(false)
  const [certData, setCertData] = useState<CertificateData | null>(null)

  const loadData = () => {
    if (!session?.user?.hotelId) return
    setLoading(true)
    getInsuranceRecords(session.user.hotelId)
      .then(setRecords)
      .catch(() => toast('Failed to load insurance records', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [session?.user?.hotelId])

  const handlePay = async (record: InsuranceRecord) => {
    setPaying(true)
    const fd = new FormData()
    fd.set('recordIds', JSON.stringify([record.id]))
    fd.set('paymentMethod', 'bank_transfer')

    const result = await processPayment(fd)
    setPaying(false)

    if (result.error) {
      toast(result.error, 'error')
    } else {
      toast(`Payment processed: ${formatNaira(result.totalPaid!)}`, 'success')
      loadData()
      setSelectedRecord(null)
    }
  }

  const handlePrintCert = (record: InsuranceRecord) => {
    setCertData({
      policyNumber: record.policyNumber,
      guestName: record.guestName,
      nationality: record.guestNationality,
      passportNumber: record.guestPassport,
      nin: record.guestNin,
      hotelName: record.hotelName,
      hotelAddress: record.hotelAddress,
      roomNumber: record.roomNumber,
      checkIn: record.checkIn,
      checkOut: record.checkOut,
      coverageType: record.coverageType,
      premiumAmount: record.premiumAmount,
      issueDate: record.issueDate,
      expiryDate: record.expiryDate,
      insurerName: record.insurerName,
      paid: record.paid,
    })
  }

  const columns = [
    {
      key: 'policyNumber',
      label: 'Policy No.',
      width: '130px',
      render: (row: InsuranceRecord) => (
        <span className="font-mono text-[12px] font-semibold text-ink">{row.policyNumber}</span>
      ),
    },
    {
      key: 'guestName',
      label: 'Guest',
      width: '1fr',
    },
    {
      key: 'coverageType',
      label: 'Coverage',
      render: (row: InsuranceRecord) => COVERAGE_LABELS[row.coverageType] || row.coverageType,
    },
    {
      key: 'premiumAmount',
      label: 'Premium',
      render: (row: InsuranceRecord) => <span className="font-semibold">{formatNaira(row.premiumAmount)}</span>,
    },
    {
      key: 'issueDate',
      label: 'Issue Date',
      render: (row: InsuranceRecord) => formatDate(row.issueDate),
    },
    {
      key: 'expiryDate',
      label: 'Expiry',
      render: (row: InsuranceRecord) => formatDate(row.expiryDate),
    },
    {
      key: 'paid',
      label: 'Payment',
      render: (row: InsuranceRecord) => <StatusBadge status={row.paid ? 'paid' : 'unpaid'} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: InsuranceRecord) => (
        <div className="flex items-center gap-1.5">
          <Button size="xs" variant="ghost" onClick={() => setSelectedRecord(row)}>
            View
          </Button>
          <Button size="xs" variant="outline" onClick={() => handlePrintCert(row)}>
            Print
          </Button>
          {!row.paid && (
            <Button size="xs" variant="gold" onClick={() => handlePay(row)} disabled={paying}>
              Pay
            </Button>
          )}
        </div>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading insurance records...</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Insurance Records"
        description="Policy management"
        breadcrumb={['Hotel', 'Insurance Records']}
        actions={
          <Link href="/hotel/new-insurance">
            <Button variant="primary">+ New Insurance Record</Button>
          </Link>
        }
      />

      <DataTable
        title={`Insurance Records (${records.length})`}
        columns={columns}
        data={records}
        searchable
        searchKeys={['policyNumber', 'guestName', 'coverageType']}
      />

      {/* Detail Modal */}
      <Modal open={!!selectedRecord} onClose={() => setSelectedRecord(null)} title="Insurance Record Details" wide>
        {selectedRecord && (
          <div className="space-y-4">
            <div className="bg-primary-light border border-primary-border rounded-lg p-4 text-center">
              <div className="text-[11px] uppercase font-bold text-primary mb-1">Policy Number</div>
              <div className="text-[20px] font-extrabold font-mono text-primary-dark">{selectedRecord.policyNumber}</div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Guest Name</div>
                <div className="text-[14px] font-semibold text-ink">{selectedRecord.guestName}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Nationality</div>
                <div className="text-[14px] text-ink">{selectedRecord.guestNationality}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Passport</div>
                <div className="text-[14px] font-mono text-ink">{selectedRecord.guestPassport || '-'}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase font-bold text-muted mb-1">Insurance Partner</div>
                <div className="text-[14px] text-ink">{selectedRecord.insurerName}</div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-3">Coverage Details</div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[11px] uppercase font-bold text-muted mb-1">Coverage Type</div>
                  <div className="text-[14px] text-ink">{COVERAGE_LABELS[selectedRecord.coverageType] || selectedRecord.coverageType}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase font-bold text-muted mb-1">Premium Amount</div>
                  <div className="text-[14px] font-bold text-ink">{formatNaira(selectedRecord.premiumAmount)}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase font-bold text-muted mb-1">Issue Date</div>
                  <div className="text-[14px] text-ink">{formatDate(selectedRecord.issueDate)}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase font-bold text-muted mb-1">Expiry Date</div>
                  <div className="text-[14px] text-ink">{formatDate(selectedRecord.expiryDate)}</div>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-3">Payment Status</div>
              <div className="flex items-center gap-3 mb-3">
                <StatusBadge status={selectedRecord.paid ? 'paid' : 'unpaid'} />
                {selectedRecord.paymentDate && (
                  <span className="text-[12px] text-muted">Paid on {formatDate(selectedRecord.paymentDate)}</span>
                )}
              </div>
              {!selectedRecord.paid && (
                <Button variant="gold" size="sm" onClick={() => handlePay(selectedRecord)} disabled={paying}>
                  {paying ? 'Processing...' : 'Process Payment'}
                </Button>
              )}
            </div>

            <div className="border-t border-border pt-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-3">Timeline</div>
              <div className="space-y-2">
                <div className="flex items-center gap-3 text-[13px]">
                  <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  <span className="text-muted">Policy issued</span>
                  <span className="text-ink font-medium ml-auto">{formatDate(selectedRecord.issueDate)}</span>
                </div>
                {selectedRecord.paymentDate && (
                  <div className="flex items-center gap-3 text-[13px]">
                    <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                    <span className="text-muted">Payment received</span>
                    <span className="text-ink font-medium ml-auto">{formatDate(selectedRecord.paymentDate)}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-[13px]">
                  <span className="w-2 h-2 rounded-full bg-gold shrink-0" />
                  <span className="text-muted">Policy expires</span>
                  <span className="text-ink font-medium ml-auto">{formatDate(selectedRecord.expiryDate)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Certificate Print Modal */}
      {certData && (
        <InsuranceCertificate data={certData} onClose={() => setCertData(null)} />
      )}
    </div>
  )
}
