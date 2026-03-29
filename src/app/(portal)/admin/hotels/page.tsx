'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { StatusBadge } from '@/components/ui/Badge'
import { FormGroup, Input, Select, FormRow, SectionHead } from '@/components/ui/FormElements'
import { Card } from '@/components/ui/Card'
import { useToast } from '@/components/ui/Toast'
import { formatDate } from '@/types'
import { getHotels, createHotel, getInsurersList } from '../actions'

interface Hotel {
  id: number
  name: string
  starRating: number
  address: string
  state: string
  phone: string
  email: string
  insurerName: string
  insurerId: number
  totalGuests: number
  guestCount: number
  pendingPayments: number
  complianceStatus: string
  complianceScore: number
  lastPayment: string | null
  createdAt: string
}

interface Entity {
  id: number
  name: string
}

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
  'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau',
  'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
]

export default function HotelsPage() {
  const { toast } = useToast()
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [insurers, setInsurers] = useState<Entity[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [viewHotel, setViewHotel] = useState<Hotel | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const loadData = async () => {
    try {
      const [hotelsData, insurersData] = await Promise.all([
        getHotels(),
        getInsurersList(),
      ])
      setHotels(hotelsData)
      setInsurers(insurersData)
    } catch {
      toast('Failed to load hotels', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    const formData = new FormData(e.currentTarget)
    try {
      const result = await createHotel(formData)
      if (result.error) {
        toast(result.error, 'error')
      } else {
        toast('Hotel registered successfully', 'success')
        setShowCreate(false)
        loadData()
      }
    } catch {
      toast('Failed to register hotel', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const starDisplay = (rating: number) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating)
  }

  const columns = [
    {
      key: 'name',
      label: 'Hotel',
      render: (row: Hotel) => (
        <div>
          <div className="font-semibold text-ink text-[13px]">{row.name}</div>
          <div className="text-[11px] text-muted">{row.address}</div>
          <div className="text-[11px] text-gold">{starDisplay(row.starRating)}</div>
        </div>
      ),
    },
    {
      key: 'state',
      label: 'Location',
      render: (row: Hotel) => (
        <span className="text-[12px]">{row.state}</span>
      ),
    },
    {
      key: 'insurerName',
      label: 'Insurer',
      render: (row: Hotel) => (
        <span className="text-[12px] font-medium">{row.insurerName}</span>
      ),
    },
    {
      key: 'guestCount',
      label: 'Guests',
      render: (row: Hotel) => (
        <span className="font-semibold text-[13px]">{row.guestCount}</span>
      ),
    },
    {
      key: 'pendingPayments',
      label: 'Pending',
      render: (row: Hotel) => (
        <span className={`font-semibold text-[13px] ${row.pendingPayments > 0 ? 'text-danger' : 'text-muted'}`}>
          {row.pendingPayments}
        </span>
      ),
    },
    {
      key: 'lastPayment',
      label: 'Last Payment',
      render: (row: Hotel) => (
        <span className="text-[12px] text-muted">
          {row.lastPayment ? formatDate(row.lastPayment) : 'None'}
        </span>
      ),
    },
    {
      key: 'complianceStatus',
      label: 'Compliance',
      render: (row: Hotel) => (
        <div className="flex flex-col gap-0.5">
          <StatusBadge status={row.complianceStatus} />
          <span className="text-[10px] text-muted">{row.complianceScore}% score</span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: Hotel) => (
        <div className="flex items-center gap-1.5">
          <Button size="xs" variant="ghost" onClick={() => setViewHotel(row)}>View</Button>
        </div>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading hotels...</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hotels"
        description="Registered hotels and compliance"
        breadcrumb={['Admin', 'Hotels']}
        actions={<Button size="sm" onClick={() => setShowCreate(true)}>+ Register Hotel</Button>}
      />

      <DataTable
        title="Registered Hotels"
        columns={columns}
        data={hotels}
        searchable
        searchKeys={['name', 'state', 'insurerName', 'address']}
        actions={
          <Button size="sm" onClick={() => setShowCreate(true)}>+ Register Hotel</Button>
        }
      />

      {/* Register Hotel Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Register New Hotel" wide>
        <form onSubmit={handleCreate} className="space-y-3.5">
          <SectionHead>Hotel Information</SectionHead>
          <FormRow>
            <FormGroup label="Hotel Name" required>
              <Input name="name" required placeholder="e.g. Eko Hotels & Suites" />
            </FormGroup>
            <FormGroup label="Star Rating" required>
              <Select name="starRating" required>
                <option value="">Select rating...</option>
                <option value="1">1 Star</option>
                <option value="2">2 Stars</option>
                <option value="3">3 Stars</option>
                <option value="4">4 Stars</option>
                <option value="5">5 Stars</option>
              </Select>
            </FormGroup>
          </FormRow>
          <FormGroup label="Address" required>
            <Input name="address" required placeholder="Full street address" />
          </FormGroup>
          <FormRow>
            <FormGroup label="State" required>
              <Select name="state" required>
                <option value="">Select state...</option>
                {NIGERIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </FormGroup>
            <FormGroup label="Insurance Partner" required>
              <Select name="insurerId" required>
                <option value="">Select insurer...</option>
                {insurers.map((ins) => (
                  <option key={ins.id} value={ins.id}>{ins.name}</option>
                ))}
              </Select>
            </FormGroup>
          </FormRow>

          <SectionHead>Contact</SectionHead>
          <FormRow>
            <FormGroup label="Phone Number" required>
              <Input name="phone" required placeholder="+234-XXX-XXX-XXXX" />
            </FormGroup>
            <FormGroup label="Email Address" required>
              <Input name="email" type="email" required placeholder="hotel@example.com" />
            </FormGroup>
          </FormRow>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-border mt-5">
            <Button variant="ghost" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Registering...' : 'Register Hotel'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Hotel Modal */}
      <Modal open={!!viewHotel} onClose={() => setViewHotel(null)} title="Hotel Details" wide>
        {viewHotel && (
          <div className="space-y-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="text-lg font-bold text-ink">{viewHotel.name}</div>
                <div className="text-[13px] text-muted">{viewHotel.address}</div>
                <div className="text-[13px] text-gold mt-0.5">{starDisplay(viewHotel.starRating)}</div>
              </div>
              <StatusBadge status={viewHotel.complianceStatus} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card title="Details">
                <div className="space-y-2.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">State</span>
                    <span className="font-semibold">{viewHotel.state}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Phone</span>
                    <span className="font-medium">{viewHotel.phone}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Email</span>
                    <span className="font-medium">{viewHotel.email}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Insurance Partner</span>
                    <span className="font-semibold">{viewHotel.insurerName}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Registered</span>
                    <span className="font-medium">{formatDate(viewHotel.createdAt)}</span>
                  </div>
                </div>
              </Card>
              <Card title="Statistics">
                <div className="space-y-2.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Total Guests</span>
                    <span className="font-bold text-ink">{viewHotel.guestCount}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Pending Payments</span>
                    <span className={`font-bold ${viewHotel.pendingPayments > 0 ? 'text-danger' : 'text-muted'}`}>
                      {viewHotel.pendingPayments}
                    </span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Compliance Score</span>
                    <span className="font-bold">{viewHotel.complianceScore}%</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Last Payment</span>
                    <span className="font-medium">{viewHotel.lastPayment ? formatDate(viewHotel.lastPayment) : 'None'}</span>
                  </div>
                </div>
              </Card>
            </div>

            <div className="flex justify-end pt-3 border-t border-border mt-3">
              <Button variant="ghost" size="sm" onClick={() => setViewHotel(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
