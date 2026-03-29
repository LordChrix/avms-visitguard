'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/FormElements'
import { formatNaira, formatDate } from '@/types'
import { getAllInsuranceRecords } from '../actions'

interface RecordRow {
  id: number
  policyNumber: string
  guestName: string
  guestNationality: string
  hotelName: string
  hotelState: string
  insurerName: string
  coverageType: string
  premiumAmount: number
  issueDate: string
  expiryDate: string
  paid: boolean
  status: string
}

const coverageLabels: Record<string, string> = {
  comprehensive: 'Comprehensive',
  terrorism_medical: 'Terrorism + Medical',
  terrorism_only: 'Terrorism Only',
}

export default function AllRecordsPage() {
  const [records, setRecords] = useState<RecordRow[]>([])
  const [loading, setLoading] = useState(true)
  const [filterPaid, setFilterPaid] = useState<string>('all')
  const [filterCoverage, setFilterCoverage] = useState<string>('all')
  const [detailModal, setDetailModal] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<RecordRow | null>(null)

  useEffect(() => {
    getAllInsuranceRecords()
      .then(setRecords)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = records.filter((r) => {
    if (filterPaid !== 'all') {
      if (filterPaid === 'paid' && !r.paid) return false
      if (filterPaid === 'unpaid' && r.paid) return false
    }
    if (filterCoverage !== 'all' && r.coverageType !== filterCoverage) return false
    return true
  })

  const openDetail = (record: RecordRow) => {
    setSelectedRecord(record)
    setDetailModal(true)
  }

  const columns = [
    {
      key: 'policyNumber',
      label: 'Policy No.',
      render: (row: RecordRow) => (
        <span className="font-mono text-[12px] font-semibold text-ink">{row.policyNumber}</span>
      ),
    },
    { key: 'guestName', label: 'Guest' },
    { key: 'hotelName', label: 'Hotel' },
    { key: 'insurerName', label: 'Insurer' },
    {
      key: 'coverageType',
      label: 'Coverage',
      render: (row: RecordRow) => (
        <Badge variant="blue">{coverageLabels[row.coverageType] || row.coverageType}</Badge>
      ),
    },
    {
      key: 'premiumAmount',
      label: 'Premium',
      render: (row: RecordRow) => (
        <span className="font-semibold">{formatNaira(row.premiumAmount)}</span>
      ),
    },
    {
      key: 'issueDate',
      label: 'Issue Date',
      render: (row: RecordRow) => formatDate(row.issueDate),
    },
    {
      key: 'paid',
      label: 'Paid',
      render: (row: RecordRow) => (
        <Badge variant={row.paid ? 'green' : 'red'}>{row.paid ? 'Yes' : 'No'}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: RecordRow) => (
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="xs" onClick={() => openDetail(row)}>
            View
          </Button>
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
        title="All Insurance Records"
        description="Platform-wide insurance policies"
        breadcrumb={['NTDC', 'Insurance Records']}
      />

      {/* Table */}
      <DataTable
        title={`Insurance Records (${filtered.length})`}
        columns={columns}
        data={filtered}
        searchable
        searchKeys={['policyNumber', 'guestName', 'hotelName', 'insurerName']}
        actions={
          <div className="flex gap-2">
            <Select
              value={filterPaid}
              onChange={(e) => setFilterPaid(e.target.value)}
              className="h-8 w-[130px] text-[12px]"
            >
              <option value="all">All Payment</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </Select>
            <Select
              value={filterCoverage}
              onChange={(e) => setFilterCoverage(e.target.value)}
              className="h-8 w-[170px] text-[12px]"
            >
              <option value="all">All Coverage</option>
              <option value="comprehensive">Comprehensive</option>
              <option value="terrorism_medical">Terrorism + Medical</option>
              <option value="terrorism_only">Terrorism Only</option>
            </Select>
          </div>
        }
      />

      {/* Detail Modal */}
      <Modal
        open={detailModal}
        onClose={() => setDetailModal(false)}
        title="Insurance Record Detail"
        footer={
          <Button variant="ghost" size="sm" onClick={() => setDetailModal(false)}>Close</Button>
        }
      >
        {selectedRecord && (
          <div className="space-y-4">
            <div className="bg-bg rounded-md p-4 border border-border space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">Policy Information</div>
              <div className="grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <span className="text-muted">Policy Number:</span>{' '}
                  <span className="font-mono font-semibold text-ink">{selectedRecord.policyNumber}</span>
                </div>
                <div>
                  <span className="text-muted">Status:</span> <StatusBadge status={selectedRecord.status} />
                </div>
                <div>
                  <span className="text-muted">Coverage:</span>{' '}
                  <Badge variant="blue">{coverageLabels[selectedRecord.coverageType] || selectedRecord.coverageType}</Badge>
                </div>
                <div>
                  <span className="text-muted">Premium:</span>{' '}
                  <span className="font-semibold text-ink">{formatNaira(selectedRecord.premiumAmount)}</span>
                </div>
                <div>
                  <span className="text-muted">Payment:</span>{' '}
                  <Badge variant={selectedRecord.paid ? 'green' : 'red'}>
                    {selectedRecord.paid ? 'Paid' : 'Unpaid'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="bg-bg rounded-md p-4 border border-border space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">Guest & Hotel</div>
              <div className="grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <span className="text-muted">Guest:</span>{' '}
                  <span className="font-semibold text-ink">{selectedRecord.guestName}</span>
                </div>
                <div>
                  <span className="text-muted">Nationality:</span>{' '}
                  <span className="text-ink">{selectedRecord.guestNationality}</span>
                </div>
                <div>
                  <span className="text-muted">Hotel:</span>{' '}
                  <span className="font-semibold text-ink">{selectedRecord.hotelName}</span>
                </div>
                <div>
                  <span className="text-muted">State:</span>{' '}
                  <span className="text-ink">{selectedRecord.hotelState}</span>
                </div>
                <div>
                  <span className="text-muted">Insurer:</span>{' '}
                  <span className="font-semibold text-ink">{selectedRecord.insurerName}</span>
                </div>
              </div>
            </div>

            <div className="bg-bg rounded-md p-4 border border-border space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">Dates</div>
              <div className="grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <span className="text-muted">Issue Date:</span>{' '}
                  <span className="text-ink">{formatDate(selectedRecord.issueDate)}</span>
                </div>
                <div>
                  <span className="text-muted">Expiry Date:</span>{' '}
                  <span className="text-ink">{formatDate(selectedRecord.expiryDate)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
