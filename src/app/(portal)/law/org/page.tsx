'use client'

import { useEffect, useState, useMemo } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { StatusBadge } from '@/components/ui/Badge'
import { FormGroup, Input, Select, FormRow } from '@/components/ui/FormElements'
import { useToast } from '@/components/ui/Toast'
import { formatDateTime } from '@/types'
import { getLawUsers, addLawUser } from '../actions'

type LawUser = Awaited<ReturnType<typeof getLawUsers>>[number]

const ROLE_LABELS: Record<string, string> = {
  intelligence_analyst: 'Intelligence Analyst',
  field_officer: 'Field Officer',
  unit_commander: 'Unit Commander',
  liaison_officer: 'Liaison Officer',
}

export default function OrgManagementPage() {
  const [data, setData] = useState<LawUser[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [filterRole, setFilterRole] = useState('')
  const { toast } = useToast()

  const load = () => {
    setLoading(true)
    getLawUsers()
      .then(setData)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    if (!filterRole) return data
    return data.filter((u) => u.role === filterRole)
  }, [data, filterRole])

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    const formData = new FormData(e.currentTarget)
    const result = await addLawUser(formData)
    setSubmitting(false)
    if (result.error) {
      toast(result.error, 'error')
    } else {
      toast('Agent added successfully', 'success')
      setAddOpen(false)
      load()
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (row: LawUser) => <span className="font-semibold text-ink">{row.name}</span>,
    },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (row: LawUser) => (
        <span className="text-[12px] font-medium">{ROLE_LABELS[row.role] || row.role}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: LawUser) => <StatusBadge status={row.status} />,
    },
    {
      key: 'lastLogin',
      label: 'Last Login',
      render: (row: LawUser) => (
        <span className="text-[12px] text-light">
          {row.lastLogin ? formatDateTime(row.lastLogin) : 'Never'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Added',
      render: (row: LawUser) => (
        <span className="text-[12px] text-light">{formatDateTime(row.createdAt)}</span>
      ),
    },
  ]

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted text-sm">Loading personnel...</div>
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Organization Management"
        description="Agent and analyst management"
        breadcrumb={['Law Enforcement', 'Organization']}
      />

      {/* Filter */}
      <div className="flex items-center gap-3">
        <Select
          className="!w-[200px] !h-8 !text-[12px]"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="intelligence_analyst">Intelligence Analyst</option>
          <option value="field_officer">Field Officer</option>
          <option value="unit_commander">Unit Commander</option>
          <option value="liaison_officer">Liaison Officer</option>
        </Select>
        {filterRole && (
          <Button size="xs" variant="ghost" onClick={() => setFilterRole('')}>
            Clear
          </Button>
        )}
      </div>

      <DataTable
        title={`Personnel (${filtered.length})`}
        columns={columns}
        data={filtered}
        searchKeys={['name', 'email', 'role']}
        actions={
          <Button size="sm" variant="danger" onClick={() => setAddOpen(true)}>
            + Add Agent
          </Button>
        }
      />

      {/* Add Agent Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Agent"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="danger" size="sm" type="submit" form="add-agent-form" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Agent'}
            </Button>
          </>
        }
      >
        <form id="add-agent-form" onSubmit={handleAdd} className="space-y-3.5">
          <FormGroup label="Full Name" required>
            <Input name="name" required placeholder="Agent full name" />
          </FormGroup>
          <FormGroup label="Agency">
            <Input name="agency" placeholder="e.g. DSS, NPF, NIA" />
          </FormGroup>
          <FormRow>
            <FormGroup label="Email" required>
              <Input name="email" type="email" required />
            </FormGroup>
            <FormGroup label="Role" required>
              <Select name="role" required>
                <option value="">Select role...</option>
                <option value="intelligence_analyst">Intelligence Analyst</option>
                <option value="field_officer">Field Officer</option>
                <option value="unit_commander">Unit Commander</option>
                <option value="liaison_officer">Liaison Officer</option>
              </Select>
            </FormGroup>
          </FormRow>
          <FormGroup label="Temporary Password">
            <Input name="password" type="password" placeholder="Leave blank for default: Temp1234!" />
          </FormGroup>
        </form>
      </Modal>
    </div>
  )
}
