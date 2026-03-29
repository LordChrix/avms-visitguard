'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { StatusBadge } from '@/components/ui/Badge'
import { FormGroup, Input, FormRow } from '@/components/ui/FormElements'
import { Alert } from '@/components/ui/Alert'
import { useToast } from '@/components/ui/Toast'
import { formatDate } from '@/types'
import { getMissingPersons, addMissingPerson, alertHotelsForMissing, closeMissingCase } from '../actions'

type MissingPerson = Awaited<ReturnType<typeof getMissingPersons>>[number]

export default function MissingPersonsPage() {
  const [data, setData] = useState<MissingPerson[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [alertResult, setAlertResult] = useState<{ missingName: string; hotelsNotified: number } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()

  const load = () => {
    setLoading(true)
    getMissingPersons()
      .then(setData)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    const formData = new FormData(e.currentTarget)
    const result = await addMissingPerson(formData)
    setSubmitting(false)
    if (result.error) {
      toast(result.error, 'error')
    } else {
      toast('Missing person report filed', 'success')
      setAddOpen(false)
      load()
    }
  }

  const handleAlertHotels = async (mp: MissingPerson) => {
    if (!confirm(`Send missing person alert for ${mp.firstName} ${mp.lastName} to ALL hotels?`)) return
    const result = await alertHotelsForMissing(mp.id)
    if (result.error) {
      toast(result.error, 'error')
    } else {
      setAlertResult({
        missingName: `${mp.firstName} ${mp.lastName}`,
        hotelsNotified: result.hotelsNotified!,
      })
      toast(`Alert sent to ${result.hotelsNotified} hotels`, 'success')
    }
  }

  const handleCloseCase = async (id: number) => {
    if (!confirm('Close this missing person case?')) return
    const result = await closeMissingCase(id)
    if ('error' in result) {
      toast((result as any).error, 'error')
    } else {
      toast('Case closed', 'success')
      load()
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (row: MissingPerson) => (
        <span className="font-semibold text-ink">{row.firstName} {row.lastName}</span>
      ),
    },
    {
      key: 'dob',
      label: 'DOB',
      render: (row: MissingPerson) => row.dob ? formatDate(row.dob) : <span className="text-light">—</span>,
    },
    {
      key: 'nin',
      label: 'NIN',
      render: (row: MissingPerson) => row.nin || <span className="text-light">—</span>,
    },
    { key: 'lastKnownLocation', label: 'Last Known Location' },
    { key: 'reportedBy', label: 'Reported By' },
    {
      key: 'status',
      label: 'Status',
      render: (row: MissingPerson) => <StatusBadge status={row.status} />,
    },
    {
      key: 'createdAt',
      label: 'Filed',
      render: (row: MissingPerson) => <span className="text-[12px] text-light">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row: MissingPerson) => (
        <div className="flex gap-1.5">
          {row.status === 'active' && (
            <>
              <Button size="xs" variant="danger" onClick={() => handleAlertHotels(row)}>
                Alert Hotels
              </Button>
              <Button size="xs" variant="ghost" onClick={() => handleCloseCase(row.id)}>
                Close Case
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted text-sm">Loading cases...</div>
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Missing Persons"
        description="Active missing person cases"
        breadcrumb={['Law Enforcement', 'Missing Persons']}
      />

      {/* Alert Confirmation */}
      {alertResult && (
        <Alert variant="green">
          Missing person alert for <strong>{alertResult.missingName}</strong> successfully dispatched to <strong>{alertResult.hotelsNotified}</strong> hotel(s). All properties have been notified.
        </Alert>
      )}

      <DataTable
        title="Missing Persons Cases"
        columns={columns}
        data={data}
        searchKeys={['firstName', 'lastName', 'nin', 'lastKnownLocation', 'reportedBy']}
        actions={
          <Button size="sm" variant="danger" onClick={() => setAddOpen(true)}>
            + Report Missing Person
          </Button>
        }
      />

      {/* Add Missing Person Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Report Missing Person"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="danger" size="sm" type="submit" form="add-missing-form" disabled={submitting}>
              {submitting ? 'Filing...' : 'File Report'}
            </Button>
          </>
        }
      >
        <form id="add-missing-form" onSubmit={handleAdd} className="space-y-3.5">
          <FormRow>
            <FormGroup label="First Name" required>
              <Input name="firstName" required />
            </FormGroup>
            <FormGroup label="Last Name" required>
              <Input name="lastName" required />
            </FormGroup>
          </FormRow>
          <FormRow>
            <FormGroup label="Date of Birth">
              <Input name="dob" type="date" />
            </FormGroup>
            <FormGroup label="NIN">
              <Input name="nin" />
            </FormGroup>
          </FormRow>
          <FormGroup label="Last Known Location" required>
            <Input name="lastKnownLocation" required placeholder="City, state or specific address" />
          </FormGroup>
          <FormGroup label="Reported By" required>
            <Input name="reportedBy" required placeholder="Name of reporting officer or family member" />
          </FormGroup>
        </form>
      </Modal>
    </div>
  )
}
