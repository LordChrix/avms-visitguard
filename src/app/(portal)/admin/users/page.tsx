'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Badge, StatusBadge } from '@/components/ui/Badge'
import { FormGroup, Input, Select, FormRow, SectionHead } from '@/components/ui/FormElements'
import { Card } from '@/components/ui/Card'
import { useToast } from '@/components/ui/Toast'
import { formatDateTime } from '@/types'
import { getUsers, createUser, toggleUserStatus, getHotelsList, getInsurersList } from '../actions'

interface User {
  id: number
  name: string
  email: string
  phone: string | null
  role: string
  portal: string
  status: string
  avatar: string | null
  lastLogin: string | null
  createdAt: string
  hotelName: string | null
  insurerName: string | null
  hotelId: number | null
  insurerId: number | null
}

interface Entity {
  id: number
  name: string
}

const ROLE_MAP: Record<string, { role: string; portal: string }> = {
  'admin': { role: 'ADMIN', portal: 'admin' },
  'hotel_manager': { role: 'HOTEL_MANAGER', portal: 'hotel' },
  'insurance_agent': { role: 'INSURANCE_AGENT', portal: 'insurer' },
  'ntdc_inspector': { role: 'NTDC_INSPECTOR', portal: 'ntdc' },
  'law_enforcement': { role: 'LAW_ENFORCEMENT', portal: 'law' },
}

const PORTAL_LABELS: Record<string, string> = {
  admin: 'Admin',
  hotel: 'Hotel',
  insurer: 'Insurance',
  ntdc: 'NTDC',
  law: 'Law Enforcement',
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'System Admin',
  HOTEL_MANAGER: 'Hotel Manager',
  INSURANCE_AGENT: 'Insurance Agent',
  NTDC_INSPECTOR: 'NTDC Inspector',
  LAW_ENFORCEMENT: 'Intelligence Analyst',
}

export default function UsersPage() {
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [hotels, setHotels] = useState<Entity[]>([])
  const [insurers, setInsurers] = useState<Entity[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [viewUser, setViewUser] = useState<User | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [selectedRoleKey, setSelectedRoleKey] = useState('')

  const loadData = async () => {
    try {
      const [usersData, hotelsData, insurersData] = await Promise.all([
        getUsers(),
        getHotelsList(),
        getInsurersList(),
      ])
      setUsers(usersData)
      setHotels(hotelsData)
      setInsurers(insurersData)
    } catch {
      toast('Failed to load users', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    const formData = new FormData(e.currentTarget)

    const mapping = ROLE_MAP[selectedRoleKey]
    if (mapping) {
      formData.set('role', mapping.role)
      formData.set('portal', mapping.portal)
    }

    try {
      const result = await createUser(formData)
      if (result.error) {
        toast(result.error, 'error')
      } else {
        toast('User created successfully', 'success')
        setShowCreate(false)
        setSelectedRoleKey('')
        loadData()
      }
    } catch {
      toast('Failed to create user', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleStatus = async (userId: number) => {
    try {
      const result = await toggleUserStatus(userId)
      if (result.error) {
        toast(result.error, 'error')
      } else {
        toast(`User ${result.newStatus === 'active' ? 'activated' : 'suspended'} successfully`, 'success')
        loadData()
      }
    } catch {
      toast('Failed to update user status', 'error')
    }
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (row: User) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-primary-light text-primary text-[11px] font-bold flex items-center justify-center shrink-0">
            {getInitials(row.name)}
          </div>
          <div>
            <div className="font-semibold text-ink text-[13px]">{row.name}</div>
            <div className="text-[11px] text-muted">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (row: User) => (
        <span className="text-[12px] font-medium">{ROLE_LABELS[row.role] ?? row.role}</span>
      ),
    },
    {
      key: 'portal',
      label: 'Portal',
      render: (row: User) => <Badge variant="blue">{PORTAL_LABELS[row.portal] ?? row.portal}</Badge>,
    },
    {
      key: 'entity',
      label: 'Entity',
      render: (row: User) => (
        <span className="text-[12px] text-muted">{row.hotelName ?? row.insurerName ?? '--'}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: User) => <StatusBadge status={row.status} />,
    },
    {
      key: 'lastLogin',
      label: 'Last Login',
      render: (row: User) => (
        <span className="text-[12px] text-muted">{row.lastLogin ? formatDateTime(row.lastLogin) : 'Never'}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: User) => (
        <div className="flex items-center gap-1.5">
          <Button size="xs" variant="ghost" onClick={() => setViewUser(row)}>View</Button>
          <Button
            size="xs"
            variant={row.status === 'active' ? 'danger' : 'primary'}
            onClick={() => handleToggleStatus(row.id)}
          >
            {row.status === 'active' ? 'Suspend' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading users...</div>
      </div>
    )
  }

  const showHotelSelect = selectedRoleKey === 'hotel_manager'
  const showInsurerSelect = selectedRoleKey === 'insurance_agent'

  return (
    <div className="space-y-5">
      <PageHeader
        title="User Management"
        description="Manage system users and roles"
        breadcrumb={['Admin', 'Users']}
        actions={<Button size="sm" onClick={() => setShowCreate(true)}>+ Create User</Button>}
      />

      <DataTable
        title="All Users"
        columns={columns}
        data={users}
        searchable
        searchKeys={['name', 'email', 'role', 'portal']}
        actions={
          <Button size="sm" onClick={() => setShowCreate(true)}>+ Create User</Button>
        }
      />

      {/* Create User Modal */}
      <Modal open={showCreate} onClose={() => { setShowCreate(false); setSelectedRoleKey('') }} title="Create New User" wide>
        <form onSubmit={handleCreate} className="space-y-3.5">
          <SectionHead>Personal Information</SectionHead>
          <FormRow>
            <FormGroup label="Full Name" required>
              <Input name="name" required placeholder="e.g. Adebayo Ogunlesi" />
            </FormGroup>
            <FormGroup label="Email Address" required>
              <Input name="email" type="email" required placeholder="user@domain.com" />
            </FormGroup>
          </FormRow>
          <FormGroup label="Phone Number">
            <Input name="phone" placeholder="+234-XXX-XXX-XXXX" />
          </FormGroup>

          <SectionHead>Role & Access</SectionHead>
          <FormRow>
            <FormGroup label="Portal / Role" required>
              <Select
                value={selectedRoleKey}
                onChange={(e) => setSelectedRoleKey(e.target.value)}
                required
              >
                <option value="">Select role...</option>
                <option value="admin">Admin - System Administrator</option>
                <option value="hotel_manager">Hotel - Hotel Manager</option>
                <option value="insurance_agent">Insurance - Insurance Agent</option>
                <option value="ntdc_inspector">NTDC - NTDC Inspector</option>
                <option value="law_enforcement">Law Enforcement - Intelligence Analyst</option>
              </Select>
            </FormGroup>
            {showHotelSelect && (
              <FormGroup label="Assign to Hotel" required>
                <Select name="hotelId" required>
                  <option value="">Select hotel...</option>
                  {hotels.map((h) => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </Select>
              </FormGroup>
            )}
            {showInsurerSelect && (
              <FormGroup label="Assign to Insurer" required>
                <Select name="insurerId" required>
                  <option value="">Select insurer...</option>
                  {insurers.map((ins) => (
                    <option key={ins.id} value={ins.id}>{ins.name}</option>
                  ))}
                </Select>
              </FormGroup>
            )}
          </FormRow>

          <SectionHead>Security</SectionHead>
          <FormRow>
            <FormGroup label="Password" required>
              <Input name="password" type="password" required placeholder="Min. 6 characters" />
            </FormGroup>
            <FormGroup label="Confirm Password" required>
              <Input name="confirmPassword" type="password" required placeholder="Re-enter password" />
            </FormGroup>
          </FormRow>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-border mt-5">
            <Button variant="ghost" type="button" onClick={() => { setShowCreate(false); setSelectedRoleKey('') }}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create User'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View User Modal */}
      <Modal open={!!viewUser} onClose={() => setViewUser(null)} title="User Details" wide>
        {viewUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-primary-light text-primary text-lg font-bold flex items-center justify-center">
                {getInitials(viewUser.name)}
              </div>
              <div>
                <div className="text-lg font-bold text-ink">{viewUser.name}</div>
                <div className="text-[13px] text-muted">{viewUser.email}</div>
              </div>
              <div className="ml-auto">
                <StatusBadge status={viewUser.status} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card title="Account Info">
                <div className="space-y-2.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Role</span>
                    <span className="font-semibold">{ROLE_LABELS[viewUser.role] ?? viewUser.role}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Portal</span>
                    <Badge variant="blue">{PORTAL_LABELS[viewUser.portal] ?? viewUser.portal}</Badge>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Phone</span>
                    <span className="font-medium">{viewUser.phone ?? '--'}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Created</span>
                    <span className="font-medium">{formatDateTime(viewUser.createdAt)}</span>
                  </div>
                </div>
              </Card>
              <Card title="Activity">
                <div className="space-y-2.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Last Login</span>
                    <span className="font-medium">{viewUser.lastLogin ? formatDateTime(viewUser.lastLogin) : 'Never'}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Entity</span>
                    <span className="font-medium">{viewUser.hotelName ?? viewUser.insurerName ?? 'None'}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted">Status</span>
                    <StatusBadge status={viewUser.status} />
                  </div>
                </div>
              </Card>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-border mt-3">
              <Button
                variant={viewUser.status === 'active' ? 'danger' : 'primary'}
                size="sm"
                onClick={() => {
                  handleToggleStatus(viewUser.id)
                  setViewUser(null)
                }}
              >
                {viewUser.status === 'active' ? 'Suspend User' : 'Activate User'}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setViewUser(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
