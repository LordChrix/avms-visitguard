'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { StatusBadge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'
import { FormGroup, Select, Textarea, SectionHead } from '@/components/ui/FormElements'
import { useToast } from '@/components/ui/Toast'
import { formatNaira, formatDate } from '@/types'
import { getUnpaidRecords, processPayment, payAllPending } from '../actions'

interface UnpaidRecord {
  id: number
  policyNumber: string
  guestName: string
  coverageType: string
  premiumAmount: number
  issueDate: string
  expiryDate: string
  status: string
}

const COVERAGE_LABELS: Record<string, string> = {
  comprehensive: 'Comprehensive',
  terrorism_medical: 'Terrorism & Medical',
  terrorism_only: 'Terrorism Only',
}

const PAYMENT_METHODS = [
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'card', label: 'Card Payment' },
  { value: 'ussd', label: 'USSD' },
  { value: 'direct_debit', label: 'Direct Debit' },
]

export default function PaymentsPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [records, setRecords] = useState<UnpaidRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer')
  const [narration, setNarration] = useState('')
  const [paying, setPaying] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [payAction, setPayAction] = useState<'selected' | 'all'>('selected')

  const loadData = () => {
    if (!session?.user?.hotelId) return
    setLoading(true)
    getUnpaidRecords(session.user.hotelId)
      .then((data) => {
        setRecords(data)
        setSelectedIds(new Set())
      })
      .catch(() => toast('Failed to load unpaid records', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [session?.user?.hotelId])

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    if (selectedIds.size === records.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(records.map((r) => r.id)))
    }
  }

  const selectedTotal = records
    .filter((r) => selectedIds.has(r.id))
    .reduce((sum, r) => sum + r.premiumAmount, 0)

  const allTotal = records.reduce((sum, r) => sum + r.premiumAmount, 0)

  const handlePaySelected = () => {
    if (selectedIds.size === 0) {
      toast('Please select at least one record', 'warning')
      return
    }
    setPayAction('selected')
    setShowConfirm(true)
  }

  const handlePayAll = () => {
    setPayAction('all')
    setShowConfirm(true)
  }

  const handleConfirmPayment = async () => {
    setPaying(true)

    if (payAction === 'all') {
      const result = await payAllPending(session!.user.hotelId!)
      setPaying(false)
      setShowConfirm(false)

      if (result.error) {
        toast(result.error, 'error')
      } else {
        toast(`Successfully paid ${result.count} record(s) totalling ${formatNaira(result.totalPaid!)}`, 'success')
        loadData()
      }
    } else {
      const fd = new FormData()
      fd.set('recordIds', JSON.stringify(Array.from(selectedIds)))
      fd.set('paymentMethod', paymentMethod)

      const result = await processPayment(fd)
      setPaying(false)
      setShowConfirm(false)

      if (result.error) {
        toast(result.error, 'error')
      } else {
        toast(`Successfully paid ${result.count} record(s) totalling ${formatNaira(result.totalPaid!)}`, 'success')
        loadData()
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading payment records...</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Make Payment"
        description="Process insurance premiums"
        breadcrumb={['Hotel', 'Payments']}
      />

      {records.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <div className="text-[2.5rem] mb-3">✓</div>
            <div className="text-[15px] font-bold text-ink mb-1">No Pending Payments</div>
            <div className="text-[13px] text-muted">All insurance records have been settled.</div>
          </div>
        </Card>
      ) : (
        <>
          <Alert variant="gold">
            You have {records.length} unpaid insurance record{records.length > 1 ? 's' : ''} totalling{' '}
            <strong>{formatNaira(allTotal)}</strong>. Please settle all outstanding payments to maintain compliance.
          </Alert>

          <div className="grid grid-cols-3 gap-4">
            <Card>
              <div className="text-[11px] uppercase font-bold text-muted mb-1">Outstanding Records</div>
              <div className="text-[24px] font-extrabold text-ink">{records.length}</div>
            </Card>
            <Card>
              <div className="text-[11px] uppercase font-bold text-muted mb-1">Total Outstanding</div>
              <div className="text-[24px] font-extrabold text-gold">{formatNaira(allTotal)}</div>
            </Card>
            <Card>
              <div className="text-[11px] uppercase font-bold text-muted mb-1">Selected Amount</div>
              <div className="text-[24px] font-extrabold text-ink">
                {selectedIds.size > 0 ? formatNaira(selectedTotal) : '-'}
              </div>
              <div className="text-[11px] text-light">{selectedIds.size} record{selectedIds.size !== 1 ? 's' : ''} selected</div>
            </Card>
          </div>

          {/* Unpaid records list */}
          <div className="bg-surface border border-border rounded-[10px] overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-[18px] py-3.5 bg-bg border-b border-border">
              <h3 className="text-sm font-bold">Unpaid Insurance Records</h3>
              <div className="flex items-center gap-2.5">
                <label className="flex items-center gap-2 text-[12px] text-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedIds.size === records.length && records.length > 0}
                    onChange={toggleAll}
                    className="accent-[#006d3c]"
                  />
                  Select All
                </label>
              </div>
            </div>
            <div className="divide-y divide-bg2">
              {records.map((record) => (
                <label
                  key={record.id}
                  className={`flex items-center gap-4 px-[18px] py-3.5 cursor-pointer transition-colors ${
                    selectedIds.has(record.id) ? 'bg-primary-lighter' : 'hover:bg-primary-lighter'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.has(record.id)}
                    onChange={() => toggleSelect(record.id)}
                    className="accent-[#006d3c] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono text-[12px] font-semibold text-ink">{record.policyNumber}</span>
                      <StatusBadge status={record.status} />
                    </div>
                    <div className="text-[13px] text-ink font-medium">{record.guestName}</div>
                    <div className="text-[11px] text-muted">
                      {COVERAGE_LABELS[record.coverageType] || record.coverageType} &middot; Issued {formatDate(record.issueDate)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[15px] font-bold text-ink">{formatNaira(record.premiumAmount)}</div>
                    <div className="text-[11px] text-muted">Expires {formatDate(record.expiryDate)}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Payment options */}
          <Card title="Payment Options">
            <div className="space-y-4">
              <FormGroup label="Payment Method" required>
                <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </Select>
              </FormGroup>
              <FormGroup label="Transaction Narration">
                <Textarea
                  value={narration}
                  onChange={(e) => setNarration(e.target.value)}
                  placeholder="Optional payment narration..."
                />
              </FormGroup>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="gold"
                  className="flex-1"
                  onClick={handlePayAll}
                >
                  Pay All Outstanding ({formatNaira(allTotal)})
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={handlePaySelected}
                  disabled={selectedIds.size === 0}
                >
                  Pay Selected ({selectedIds.size > 0 ? formatNaira(selectedTotal) : '0'})
                </Button>
              </div>
            </div>
          </Card>
        </>
      )}

      {/* Payment Confirmation Modal */}
      <Modal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Confirm Payment"
        footer={
          <div className="flex gap-2.5">
            <Button variant="ghost" onClick={() => setShowConfirm(false)} disabled={paying}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmPayment} disabled={paying}>
              {paying ? 'Processing...' : 'Confirm Payment'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="bg-bg rounded-lg p-4 border border-border text-center">
            <div className="text-[11px] uppercase font-bold text-muted mb-1">Total Amount</div>
            <div className="text-[28px] font-extrabold text-ink tracking-[-1.5px]">
              {formatNaira(payAction === 'all' ? allTotal : selectedTotal)}
            </div>
            <div className="text-[12px] text-muted mt-1">
              {payAction === 'all' ? records.length : selectedIds.size} insurance record{(payAction === 'all' ? records.length : selectedIds.size) !== 1 ? 's' : ''}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-[13px]">
            <div>
              <div className="text-[11px] uppercase font-bold text-muted mb-1">Payment Method</div>
              <div className="text-ink font-medium">
                {PAYMENT_METHODS.find((m) => m.value === paymentMethod)?.label}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase font-bold text-muted mb-1">Records</div>
              <div className="text-ink font-medium">
                {payAction === 'all' ? 'All outstanding' : `${selectedIds.size} selected`}
              </div>
            </div>
          </div>

          {narration && (
            <div>
              <div className="text-[11px] uppercase font-bold text-muted mb-1">Narration</div>
              <div className="text-[13px] text-ink">{narration}</div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
