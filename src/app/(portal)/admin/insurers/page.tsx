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
import { formatNaira, formatDate } from '@/types'
import { getInsurers, createInsurer } from '../actions'

interface Insurer {
  id: number
  name: string
  naicomLicense: string
  rcNumber: string
  email: string
  phone: string
  bankName: string
  accountNumber: string
  walletBalance: number
  totalRecords: number
  premiumCollected: number
  status: string
  hotelCount: number
  recordCount: number
  createdAt: string
}

const NIGERIAN_BANKS = [
  'Access Bank', 'Zenith Bank', 'GTBank', 'First Bank', 'UBA',
  'Stanbic IBTC', 'Fidelity Bank', 'Union Bank', 'Sterling Bank',
  'Polaris Bank', 'Wema Bank', 'Keystone Bank', 'Ecobank',
  'FCMB', 'Heritage Bank', 'Jaiz Bank', 'Unity Bank',
]

export default function InsurersPage() {
  const { toast } = useToast()
  const [insurers, setInsurers] = useState<Insurer[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [viewInsurer, setViewInsurer] = useState<Insurer | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const loadData = async () => {
    try {
      const data = await getInsurers()
      setInsurers(data)
    } catch {
      toast('Failed to load insurers', 'error')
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
      const result = await createInsurer(formData)
      if (result.error) {
        toast(result.error, 'error')
      } else {
        toast('Insurer added successfully', 'success')
        setShowCreate(false)
        loadData()
      }
    } catch {
      toast('Failed to add insurer', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Company',
      render: (row: Insurer) => (
        <div>
          <div className="font-semibold text-ink text-[13px]">{row.name}</div>
          <div className="text-[11px] text-muted">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'naicomLicense',
      label: 'NAICOM License',
      render: (row: Insurer) => (
        <span className="font-mono text-[12px] font-semibold">{row.naicomLicense}</span>
      ),
    },
    {
      key: 'hotelCount',
      label: 'Hotels',
      render: (row: Insurer) => (
        <span className="font-semibold text-[13px]">{row.hotelCount}</span>
      ),
    },
    {
      key: 'totalRecords',
      label: 'Total Records',
      render: (row: Insurer) => (
        <span className="text-[13px]">{row.recordCount}</span>
      ),
    },
    {
      key: 'premiumCollected',
      label: 'Premium Collected',
      render: (row: Insurer) => (
        <span className="font-semibold text-[13px]">{formatNaira(row.premiumCollected)}</span>
      ),
    },
    {
      key: 'walletBalance',
      label: 'Wallet Balance',
      render: (row: Insurer) => (
        <span className="font-semibold text-primary text-[13px]">{formatNaira(row.walletBalance)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: Insurer) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: Insurer) => (
        <div className="flex items-center gap-1.5">
          <Button size="xs" variant="ghost" onClick={() => setViewInsurer(row)}>View</Button>
        </div>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading insurers...</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Insurance Companies"
        description="NAICOM-licensed insurance partners"
        breadcrumb={['Admin', 'Insurers']}
        actions={<Button size="sm" onClick={() => setShowCreate(true)}>+ Add Insurer</Button>}
      />

      <DataTable
        title="Insurance Partners"
        columns={columns}
        data={insurers}
        searchable
        searchKeys={['name', 'naicomLicense', 'email']}
        actions={
          <Button size="sm" onClick={() => setShowCreate(true)}>+ Add Insurer</Button>
        }
      />

      {/* Add Insurer Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Add Insurance Company" wide>
        <form onSubmit={handleCreate} className="space-y-3.5">
          <SectionHead>Company Information</SectionHead>
          <FormGroup label="Company Name" required>
            <Input name="name" required placeholder="e.g. AIICO Insurance Plc" />
          </FormGroup>
          <FormRow>
            <FormGroup label="NAICOM License Number" required>
              <Input name="naicomLicense" required placeholder="e.g. NAICOM-LIC-0042" />
            </FormGroup>
            <FormGroup label="RC Number" required>
              <Input name="rcNumber" required placeholder="e.g. RC-28379" />
            </FormGroup>
          </FormRow>

          <SectionHead>Contact</SectionHead>
          <FormRow>
            <FormGroup label="Email Address" required>
              <Input name="email" type="email" required placeholder="contact@insurer.com" />
            </FormGroup>
            <FormGroup label="Phone Number" required>
              <Input name="phone" required placeholder="+234-X-XXX-XXXX" />
            </FormGroup>
          </FormRow>

          <SectionHead>Banking Details</SectionHead>
          <FormRow>
            <FormGroup label="Bank Name" required>
              <Select name="bankName" required>
                <option value="">Select bank...</option>
                {NIGERIAN_BANKS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </Select>
            </FormGroup>
            <FormGroup label="Account Number" required>
              <Input name="accountNumber" required placeholder="10-digit NUBAN" maxLength={10} />
            </FormGroup>
          </FormRow>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-border mt-5">
            <Button variant="ghost" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Insurer'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Insurer Modal */}
      <Modal open={!!viewInsurer} onClose={() => setViewInsurer(null)} title="Insurer Details" wide>
        {viewInsurer && (
          <div className="space-y-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="text-lg font-bold text-ink">{viewInsurer.name}</div>
                <div className="text-[13px] text-muted font-mono">{viewInsurer.naicomLicense}</div>
              </div>
              <StatusBadge status={viewInsurer.status} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card title="Company Details">
                <div className="space-y-2.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">RC Number</span>
                    <span className="font-semibold">{viewInsurer.rcNumber}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Email</span>
                    <span className="font-medium">{viewInsurer.email}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Phone</span>
                    <span className="font-medium">{viewInsurer.phone}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Bank</span>
                    <span className="font-medium">{viewInsurer.bankName}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Account</span>
                    <span className="font-mono font-medium">{viewInsurer.accountNumber}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Registered</span>
                    <span className="font-medium">{formatDate(viewInsurer.createdAt)}</span>
                  </div>
                </div>
              </Card>
              <Card title="Financial Summary">
                <div className="space-y-2.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Partnered Hotels</span>
                    <span className="font-bold text-ink">{viewInsurer.hotelCount}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Insurance Records</span>
                    <span className="font-bold text-ink">{viewInsurer.recordCount}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Premium Collected</span>
                    <span className="font-bold text-primary">{formatNaira(viewInsurer.premiumCollected)}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Wallet Balance</span>
                    <span className="font-bold text-primary">{formatNaira(viewInsurer.walletBalance)}</span>
                  </div>
                </div>
              </Card>
            </div>

            <div className="flex justify-end pt-3 border-t border-border mt-3">
              <Button variant="ghost" size="sm" onClick={() => setViewInsurer(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
