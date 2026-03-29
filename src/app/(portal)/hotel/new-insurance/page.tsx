'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { FormGroup, Select, Input, FormRow, SectionHead } from '@/components/ui/FormElements'
import { useToast } from '@/components/ui/Toast'
import { formatNaira } from '@/types'
import { getUninsuredGuests, createInsuranceRecord } from '../actions'

interface UninsuredGuest {
  id: number
  name: string
  nationality: string
  roomNumber: string
  checkIn: string
  checkOut: string
}

const COVERAGE_OPTIONS = [
  { value: 'comprehensive', label: 'Comprehensive Coverage', price: 12500 },
  { value: 'terrorism_medical', label: 'Terrorism & Medical', price: 8750 },
  { value: 'terrorism_only', label: 'Terrorism Only', price: 5000 },
]

interface SuccessData {
  policyNumber: string
  premiumAmount: number
  guestName: string
}

export default function NewInsurancePage() {
  const { data: session } = useSession()
  const router = useRouter()
  const { toast } = useToast()
  const [guests, setGuests] = useState<UninsuredGuest[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [selectedGuestId, setSelectedGuestId] = useState('')
  const [coverageType, setCoverageType] = useState('comprehensive')
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0])
  const [expiryDate, setExpiryDate] = useState('')
  const [successData, setSuccessData] = useState<SuccessData | null>(null)

  useEffect(() => {
    if (!session?.user?.hotelId) return
    getUninsuredGuests(session.user.hotelId)
      .then(setGuests)
      .catch(() => toast('Failed to load guests', 'error'))
      .finally(() => setLoading(false))
  }, [session?.user?.hotelId])

  useEffect(() => {
    if (selectedGuestId) {
      const guest = guests.find((g) => g.id === parseInt(selectedGuestId))
      if (guest) {
        setExpiryDate(guest.checkOut.split('T')[0])
      }
    }
  }, [selectedGuestId, guests])

  const premium = COVERAGE_OPTIONS.find((o) => o.value === coverageType)?.price ?? 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedGuestId) {
      toast('Please select a guest', 'error')
      return
    }
    setSubmitting(true)

    const fd = new FormData()
    fd.set('guestId', selectedGuestId)
    fd.set('coverageType', coverageType)
    fd.set('issueDate', issueDate)
    fd.set('expiryDate', expiryDate)

    const result = await createInsuranceRecord(fd)
    setSubmitting(false)

    if (result.error) {
      toast(result.error, 'error')
    } else {
      setSuccessData({
        policyNumber: result.policyNumber!,
        premiumAmount: result.premiumAmount!,
        guestName: result.guestName!,
      })
    }
  }

  const handleSuccessClose = () => {
    setSuccessData(null)
    router.push('/hotel/insurance-records')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading...</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="New Insurance Record"
        description="Issue a new policy"
        breadcrumb={['Hotel', 'Insurance', 'New']}
        actions={
          <Link href="/hotel/insurance-records">
            <Button variant="ghost">Back to Records</Button>
          </Link>
        }
      />

      {guests.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <div className="text-[2.5rem] mb-3">✓</div>
            <div className="text-[15px] font-bold text-ink mb-1">All Guests Insured</div>
            <div className="text-[13px] text-muted mb-4">Every guest currently has an active insurance record.</div>
            <Link href="/hotel/new-reservation">
              <Button variant="primary">+ Add New Reservation</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <form onSubmit={handleSubmit}>
          <Card>
            <div className="space-y-1">
              <SectionHead>Select Guest</SectionHead>
              <FormGroup label="Guest" required>
                <Select
                  value={selectedGuestId}
                  onChange={(e) => setSelectedGuestId(e.target.value)}
                  required
                >
                  <option value="">Select an uninsured guest</option>
                  {guests.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} - Room {g.roomNumber} ({g.nationality})
                    </option>
                  ))}
                </Select>
              </FormGroup>

              <SectionHead>Coverage Details</SectionHead>
              <div className="space-y-2.5 mb-4">
                {COVERAGE_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center justify-between p-3.5 rounded-lg border cursor-pointer transition-all ${
                      coverageType === opt.value
                        ? 'border-primary bg-primary-light'
                        : 'border-border bg-surface hover:border-primary-border'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="coverageRadio"
                        value={opt.value}
                        checked={coverageType === opt.value}
                        onChange={(e) => setCoverageType(e.target.value)}
                        className="accent-[#006d3c]"
                      />
                      <span className="text-[13px] font-semibold text-ink">{opt.label}</span>
                    </div>
                    <span className="text-[15px] font-extrabold text-ink">{formatNaira(opt.price)}</span>
                  </label>
                ))}
              </div>

              <FormRow>
                <FormGroup label="Issue Date" required>
                  <Input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    required
                  />
                </FormGroup>
                <FormGroup label="Expiry Date" required>
                  <Input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    required
                  />
                </FormGroup>
              </FormRow>

              <div className="bg-bg rounded-lg p-4 border border-border mt-4">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-[11px] uppercase font-bold text-muted">Premium Amount</div>
                    <div className="text-[22px] font-extrabold text-ink tracking-[-1px]">{formatNaira(premium)}</div>
                  </div>
                  <div className="text-[12px] text-muted">
                    {COVERAGE_OPTIONS.find((o) => o.value === coverageType)?.label}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Link href="/hotel/insurance-records">
                  <Button type="button" variant="ghost">Cancel</Button>
                </Link>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Issuing...' : 'Issue Insurance Record'}
                </Button>
              </div>
            </div>
          </Card>
        </form>
      )}

      {/* Success Modal */}
      <Modal
        open={!!successData}
        onClose={handleSuccessClose}
        title="Insurance Record Created"
        footer={
          <div className="flex gap-2.5">
            <Button variant="ghost" onClick={() => { setSuccessData(null); setSelectedGuestId(''); setCoverageType('comprehensive') }}>
              Issue Another
            </Button>
            <Button variant="primary" onClick={handleSuccessClose}>
              View Records
            </Button>
          </div>
        }
      >
        {successData && (
          <div className="space-y-4 text-center">
            <div className="text-[3rem]">✓</div>
            <div>
              <div className="text-[16px] font-bold text-ink mb-1">Insurance Issued Successfully</div>
              <div className="text-[14px] text-muted">{successData.guestName}</div>
            </div>
            <div className="bg-primary-light border border-primary-border rounded-lg p-4">
              <div className="text-[11px] uppercase font-bold text-primary mb-1">Policy Number</div>
              <div className="text-[18px] font-extrabold font-mono text-primary-dark">{successData.policyNumber}</div>
              <div className="text-[12px] text-muted mt-1.5">
                Premium: {formatNaira(successData.premiumAmount)}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
