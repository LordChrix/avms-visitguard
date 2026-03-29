'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { FormGroup, Input, Select, FormRow, SectionHead } from '@/components/ui/FormElements'
import { StatusBadge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { formatNaira } from '@/types'
import { createReservation } from '../actions'

const COVERAGE_OPTIONS = [
  { value: 'comprehensive', label: 'Comprehensive Coverage', price: 12500 },
  { value: 'terrorism_medical', label: 'Terrorism & Medical', price: 8750 },
  { value: 'terrorism_only', label: 'Terrorism Only', price: 5000 },
]

const COUNTRIES = [
  'Nigeria', 'United States', 'United Kingdom', 'Canada', 'Germany', 'France',
  'China', 'Japan', 'India', 'South Africa', 'Ghana', 'Kenya', 'Brazil',
  'Australia', 'Italy', 'Spain', 'Netherlands', 'Switzerland', 'UAE',
  'Saudi Arabia', 'Egypt', 'Cameroon', 'Senegal', 'Tanzania', 'Ethiopia',
  'South Korea', 'Singapore', 'Malaysia', 'Indonesia', 'Thailand',
  'Russia', 'Mexico', 'Argentina', 'Colombia', 'Chile', 'Peru',
  'Portugal', 'Belgium', 'Austria', 'Sweden', 'Norway', 'Denmark',
  'Finland', 'Ireland', 'Poland', 'Czech Republic', 'Turkey', 'Israel',
  'Lebanon', 'Morocco', 'Tunisia', 'Algeria', 'Libya', 'Angola',
  'Mozambique', 'Zimbabwe', 'Zambia', 'Botswana', 'Namibia', 'Uganda',
  'Rwanda', 'Ivory Coast', 'Mali', 'Niger', 'Chad', 'Togo', 'Benin',
  'Sierra Leone', 'Liberia', 'Guinea', 'Gabon', 'Congo', 'Somalia',
  'Sudan', 'Pakistan', 'Bangladesh', 'Sri Lanka', 'Nepal', 'Philippines',
  'Vietnam', 'Myanmar', 'New Zealand', 'Fiji', 'Jamaica', 'Trinidad and Tobago',
  'Cuba', 'Haiti', 'Dominican Republic', 'Honduras', 'Guatemala', 'Costa Rica',
  'Panama', 'Venezuela', 'Ecuador', 'Bolivia', 'Paraguay', 'Uruguay',
].sort()

const PURPOSE_OPTIONS = [
  'Business', 'Tourism', 'Conference', 'Transit', 'Medical', 'Diplomatic', 'Education', 'Family Visit', 'Other',
]

interface SuccessData {
  guestName: string
  policyNumber: string | null
  premiumAmount: number | null
  coverageType: string | null
}

export default function NewReservationPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [coverageType, setCoverageType] = useState('comprehensive')
  const [successData, setSuccessData] = useState<SuccessData | null>(null)

  const premium = COVERAGE_OPTIONS.find((o) => o.value === coverageType)?.price ?? 0

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)

    const formData = new FormData(e.currentTarget)
    formData.set('coverageType', coverageType)
    formData.set('premiumAmount', String(premium))

    const result = await createReservation(formData)
    setSubmitting(false)

    if (result.error) {
      toast(result.error, 'error')
    } else if (result.success) {
      setSuccessData({
        guestName: result.guestName!,
        policyNumber: result.policyNumber ?? null,
        premiumAmount: result.premiumAmount ?? null,
        coverageType: result.coverageType ?? null,
      })
    }
  }

  const handleSuccessClose = () => {
    setSuccessData(null)
    router.push('/hotel/reservations')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="New Reservation"
        description="Register a new guest"
        breadcrumb={['Hotel', 'Reservations', 'New']}
        actions={
          <Link href="/hotel/reservations">
            <Button variant="ghost">Back to Reservations</Button>
          </Link>
        }
      />

      <form onSubmit={handleSubmit}>
        <Card>
          <div className="space-y-1">
            <SectionHead>Guest Information</SectionHead>
            <FormRow>
              <FormGroup label="First Name" required>
                <Input name="firstName" placeholder="Enter first name" required />
              </FormGroup>
              <FormGroup label="Last Name" required>
                <Input name="lastName" placeholder="Enter last name" required />
              </FormGroup>
            </FormRow>
            <FormRow cols={3}>
              <FormGroup label="Nationality" required>
                <Select name="nationality" required>
                  <option value="">Select country</option>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </FormGroup>
              <FormGroup label="Date of Birth">
                <Input name="dob" type="date" />
              </FormGroup>
              <FormGroup label="Passport Number">
                <Input name="passportNumber" placeholder="e.g. A12345678" />
              </FormGroup>
            </FormRow>
            <FormRow cols={3}>
              <FormGroup label="NIN">
                <Input name="nin" placeholder="National Identification Number" />
              </FormGroup>
              <FormGroup label="Phone">
                <Input name="phone" type="tel" placeholder="+234..." />
              </FormGroup>
              <FormGroup label="Email">
                <Input name="email" type="email" placeholder="guest@email.com" />
              </FormGroup>
            </FormRow>

            <SectionHead>Reservation Details</SectionHead>
            <FormRow cols={3}>
              <FormGroup label="Room Number" required>
                <Input name="roomNumber" placeholder="e.g. 401" required />
              </FormGroup>
              <FormGroup label="Check-In Date" required>
                <Input name="checkIn" type="date" required />
              </FormGroup>
              <FormGroup label="Check-Out Date" required>
                <Input name="checkOut" type="date" required />
              </FormGroup>
            </FormRow>
            <FormRow>
              <FormGroup label="Purpose of Stay">
                <Select name="purpose">
                  <option value="">Select purpose</option>
                  {PURPOSE_OPTIONS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </Select>
              </FormGroup>
              <FormGroup label="Number of Guests">
                <Input name="numberOfGuests" type="number" min={1} defaultValue={1} />
              </FormGroup>
            </FormRow>

            <SectionHead>Insurance Coverage</SectionHead>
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

            <div className="bg-bg rounded-lg p-4 border border-border">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-[11px] uppercase font-bold text-muted">Premium Amount</div>
                  <div className="text-[22px] font-extrabold text-ink tracking-[-1px]">{formatNaira(premium)}</div>
                </div>
                <StatusBadge status="pending" />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Link href="/hotel/reservations">
                <Button type="button" variant="ghost">Cancel</Button>
              </Link>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Reservation & Issue Insurance'}
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {/* Success Modal */}
      <Modal
        open={!!successData}
        onClose={handleSuccessClose}
        title="Reservation Created"
        footer={
          <div className="flex gap-2.5">
            <Button variant="ghost" onClick={() => { setSuccessData(null); router.push('/hotel/new-reservation') }}>
              Add Another
            </Button>
            <Button variant="primary" onClick={handleSuccessClose}>
              View Reservations
            </Button>
          </div>
        }
      >
        {successData && (
          <div className="space-y-4 text-center">
            <div className="text-[3rem]">✓</div>
            <div>
              <div className="text-[16px] font-bold text-ink mb-1">Successfully Registered</div>
              <div className="text-[14px] text-muted">{successData.guestName}</div>
            </div>
            {successData.policyNumber && (
              <div className="bg-primary-light border border-primary-border rounded-lg p-4">
                <div className="text-[11px] uppercase font-bold text-primary mb-1">Policy Number</div>
                <div className="text-[18px] font-extrabold font-mono text-primary-dark">{successData.policyNumber}</div>
                <div className="text-[12px] text-muted mt-1.5">
                  {COVERAGE_OPTIONS.find((o) => o.value === successData.coverageType)?.label} &middot;{' '}
                  {successData.premiumAmount ? formatNaira(successData.premiumAmount) : ''}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
