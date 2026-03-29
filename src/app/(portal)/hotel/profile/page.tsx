'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { Alert } from '@/components/ui/Alert'
import { FormGroup, Input, Select, FormRow, SectionHead } from '@/components/ui/FormElements'
import { useToast } from '@/components/ui/Toast'
import { formatDate } from '@/types'
import { getHotelProfile, updateHotelProfile } from '../actions'

interface HotelProfile {
  id: number
  name: string
  starRating: number
  address: string
  state: string
  phone: string
  email: string
  insurerName: string
  complianceStatus: string
  complianceScore: number
  totalGuests: number
  lastPayment: string | null
}

export default function HotelProfilePage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [profile, setProfile] = useState<HotelProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState('')
  const [starRating, setStarRating] = useState('3')
  const [address, setAddress] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  useEffect(() => {
    if (!session?.user?.hotelId) return
    setLoading(true)
    getHotelProfile(session.user.hotelId)
      .then((data) => {
        setProfile(data)
        setName(data.name)
        setStarRating(String(data.starRating))
        setAddress(data.address)
        setEmail(data.email)
        setPhone(data.phone)
      })
      .catch(() => toast('Failed to load hotel profile', 'error'))
      .finally(() => setLoading(false))
  }, [session?.user?.hotelId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const fd = new FormData()
    fd.set('name', name)
    fd.set('starRating', starRating)
    fd.set('address', address)
    fd.set('email', email)
    fd.set('phone', phone)

    const result = await updateHotelProfile(fd)
    setSaving(false)

    if (result.error) {
      toast(result.error, 'error')
    } else {
      toast('Hotel profile updated successfully', 'success')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading profile...</div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Failed to load hotel profile.</div>
      </div>
    )
  }

  const complianceVariant = profile.complianceStatus === 'compliant'
    ? 'green' as const
    : profile.complianceStatus === 'partial'
      ? 'gold' as const
      : 'red' as const

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hotel Profile"
        description="Hotel settings and information"
        breadcrumb={['Hotel', 'Profile']}
      />

      <Alert variant={complianceVariant}>
        {profile.complianceStatus === 'compliant'
          ? `Compliance Score: ${profile.complianceScore}% - Your hotel is fully compliant with NTDA requirements.`
          : profile.complianceStatus === 'partial'
            ? `Compliance Score: ${profile.complianceScore}% - Partial compliance. Please review and address outstanding issues.`
            : `Compliance Score: ${profile.complianceScore}% - Non-compliant. Immediate action required.`
        }
      </Alert>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <div className="text-[11px] uppercase font-bold text-muted mb-1">Compliance Status</div>
          <div className="mt-1"><StatusBadge status={profile.complianceStatus} /></div>
          <div className="text-[11px] text-light mt-1">Score: {profile.complianceScore}%</div>
        </Card>
        <Card>
          <div className="text-[11px] uppercase font-bold text-muted mb-1">Total Guests</div>
          <div className="text-[24px] font-extrabold text-ink">{profile.totalGuests}</div>
          <div className="text-[11px] text-light">All time</div>
        </Card>
        <Card>
          <div className="text-[11px] uppercase font-bold text-muted mb-1">Last Payment</div>
          <div className="text-[14px] font-semibold text-ink">
            {profile.lastPayment ? formatDate(profile.lastPayment) : 'No payments'}
          </div>
        </Card>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <div className="space-y-1">
            <SectionHead>Hotel Information</SectionHead>
            <FormRow>
              <FormGroup label="Hotel Name" required>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </FormGroup>
              <FormGroup label="Star Rating" required>
                <Select value={starRating} onChange={(e) => setStarRating(e.target.value)}>
                  <option value="1">1 Star</option>
                  <option value="2">2 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="5">5 Stars</option>
                </Select>
              </FormGroup>
            </FormRow>
            <FormGroup label="Full Address" required>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
            </FormGroup>
            <FormRow>
              <FormGroup label="Email" required>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </FormGroup>
              <FormGroup label="Phone" required>
                <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </FormGroup>
            </FormRow>

            <SectionHead>Insurance Partner</SectionHead>
            <FormGroup label="Assigned Insurance Company">
              <Input value={profile.insurerName} readOnly />
            </FormGroup>
            <div className="text-[11px] text-muted">
              Insurance partner assignment is managed by NTDA. Contact the admin portal to request a change.
            </div>

            <SectionHead>State</SectionHead>
            <FormGroup label="State / Territory">
              <Input value={profile.state} readOnly />
            </FormGroup>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setName(profile.name)
                  setStarRating(String(profile.starRating))
                  setAddress(profile.address)
                  setEmail(profile.email)
                  setPhone(profile.phone)
                }}
              >
                Reset
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </Card>
      </form>
    </div>
  )
}
