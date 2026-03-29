'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Alert'
import { FormGroup, Input, FormRow } from '@/components/ui/FormElements'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { formatDate } from '@/types'
import { getRevenueConfig, updateRevenueConfig } from '../actions'

interface RevenueConfigData {
  id: number
  insurerPercent: number
  ntdaPercent: number
  statePercent: number
  techPercent: number
  updatedAt: string
  updatedBy: string | null
}

const STAKEHOLDERS = [
  { key: 'insurerPercent', label: 'Insurance Partners', color: 'bg-primary', textColor: 'text-primary', description: 'NAICOM-licensed underwriters' },
  { key: 'ntdaPercent', label: 'NTDA / Federal Govt', color: 'bg-gold', textColor: 'text-gold', description: 'Nigeria Tourism Development Authority' },
  { key: 'statePercent', label: 'State Government', color: 'bg-blue', textColor: 'text-blue', description: 'State tourism boards' },
  { key: 'techPercent', label: 'PPP Tech Partner', color: 'bg-purple', textColor: 'text-purple', description: 'AVMS VisitGuard technology' },
] as const

export default function RevenueConfigPage() {
  const { toast } = useToast()
  const [config, setConfig] = useState<RevenueConfigData | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [formValues, setFormValues] = useState({
    insurerPercent: '55',
    ntdaPercent: '20',
    statePercent: '15',
    techPercent: '10',
  })

  const loadData = async () => {
    try {
      const data = await getRevenueConfig()
      setConfig(data)
      setFormValues({
        insurerPercent: String(data.insurerPercent),
        ntdaPercent: String(data.ntdaPercent),
        statePercent: String(data.statePercent),
        techPercent: String(data.techPercent),
      })
    } catch {
      toast('Failed to load revenue config', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const total = () => {
    const vals = Object.values(formValues).map((v) => parseFloat(v) || 0)
    return vals.reduce((a, b) => a + b, 0)
  }

  const isValid = () => Math.abs(total() - 100) < 0.01

  const handleSave = async () => {
    if (!isValid()) {
      toast(`Percentages must total 100%. Current: ${total().toFixed(1)}%`, 'error')
      return
    }

    setSubmitting(true)
    const formData = new FormData()
    formData.set('insurerPercent', formValues.insurerPercent)
    formData.set('ntdaPercent', formValues.ntdaPercent)
    formData.set('statePercent', formValues.statePercent)
    formData.set('techPercent', formValues.techPercent)

    try {
      const result = await updateRevenueConfig(formData)
      if (result.error) {
        toast(result.error, 'error')
      } else {
        toast('Revenue configuration updated successfully', 'success')
        setEditing(false)
        setShowConfirm(false)
        loadData()
      }
    } catch {
      toast('Failed to update revenue config', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading revenue configuration...</div>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Failed to load configuration.</div>
      </div>
    )
  }

  const currentValues = editing ? formValues : {
    insurerPercent: String(config.insurerPercent),
    ntdaPercent: String(config.ntdaPercent),
    statePercent: String(config.statePercent),
    techPercent: String(config.techPercent),
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Revenue Configuration"
        description="Split percentage management"
        breadcrumb={['Admin', 'Revenue Config']}
        actions={!editing ? <Button size="sm" onClick={() => setEditing(true)}>Edit Configuration</Button> : undefined}
      />

      <Alert variant="gold">
        Requires Multi-Authority Approval -- Changes to the revenue split configuration require approval from the NTDA Director, DSS Representative, and CBN Officer before taking effect on live transactions.
      </Alert>

      {/* Revenue Split Visualization Bar */}
      <Card title="Current Revenue Split">
        <div className="mb-4">
          <div className="flex rounded-lg overflow-hidden h-12">
            {STAKEHOLDERS.map((s) => {
              const pct = parseFloat(currentValues[s.key]) || 0
              return (
                <div
                  key={s.key}
                  className={`${s.color} flex items-center justify-center text-white text-[12px] font-bold transition-all duration-300`}
                  style={{ width: `${pct}%` }}
                >
                  {pct > 8 ? `${pct}%` : ''}
                </div>
              )
            })}
          </div>
        </div>
        <div className="flex gap-5 text-[12px] text-muted">
          {STAKEHOLDERS.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${s.color} inline-block`} />
              {s.label}
            </span>
          ))}
        </div>
      </Card>

      {/* Stakeholder percentage cards */}
      <div className="grid grid-cols-4 gap-4">
        {STAKEHOLDERS.map((s) => {
          const pct = parseFloat(currentValues[s.key]) || 0
          return (
            <Card key={s.key}>
              <div className="flex items-start justify-between mb-2">
                <div className={`w-3 h-3 rounded-full ${s.color} mt-0.5`} />
                <span className={`text-[28px] font-extrabold ${s.textColor} tracking-[-1.5px]`}>{pct}%</span>
              </div>
              <div className="text-[13px] font-bold text-ink">{s.label}</div>
              <div className="text-[11px] text-muted mt-0.5">{s.description}</div>
            </Card>
          )
        })}
      </div>

      {/* Edit Form */}
      {editing && (
        <Card title="Edit Split Percentages">
          <div className="space-y-4">
            <FormRow>
              {STAKEHOLDERS.map((s) => (
                <FormGroup key={s.key} label={s.label} required>
                  <div className="relative">
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={formValues[s.key]}
                      onChange={(e) => setFormValues((prev) => ({ ...prev, [s.key]: e.target.value }))}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted text-[13px]">%</span>
                  </div>
                </FormGroup>
              ))}
            </FormRow>

            <div className={`flex items-center gap-2 px-3 py-2 rounded-md text-[13px] font-semibold ${
              isValid()
                ? 'bg-primary-light text-primary'
                : 'bg-danger-light text-danger'
            }`}>
              <span>Total: {total().toFixed(1)}%</span>
              {isValid()
                ? <span className="text-[12px] font-normal ml-1">-- Valid configuration</span>
                : <span className="text-[12px] font-normal ml-1">-- Must equal exactly 100%</span>
              }
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
              <Button variant="ghost" onClick={() => {
                setEditing(false)
                setFormValues({
                  insurerPercent: String(config.insurerPercent),
                  ntdaPercent: String(config.ntdaPercent),
                  statePercent: String(config.statePercent),
                  techPercent: String(config.techPercent),
                })
              }}>
                Cancel
              </Button>
              <Button
                disabled={!isValid()}
                onClick={() => setShowConfirm(true)}
              >
                Save Configuration
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Confirmation Dialog */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center backdrop-blur-sm" onClick={() => setShowConfirm(false)}>
          <div className="bg-surface rounded-xl shadow-xl border border-border w-[480px] p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-bold text-ink mb-3">Confirm Revenue Split Update</h3>
            <p className="text-[13px] text-muted mb-4">
              You are about to update the revenue split configuration. This will affect how all future insurance premiums are distributed.
            </p>
            <div className="bg-bg rounded-lg p-3 mb-4">
              {STAKEHOLDERS.map((s) => (
                <div key={s.key} className="flex justify-between text-[13px] py-1">
                  <span className="text-muted">{s.label}</span>
                  <span className="font-bold">{formValues[s.key]}%</span>
                </div>
              ))}
              <div className="flex justify-between text-[13px] py-1 border-t border-border mt-1 pt-2">
                <span className="font-bold text-ink">Total</span>
                <span className="font-bold text-primary">{total().toFixed(1)}%</span>
              </div>
            </div>
            <Alert variant="gold">
              This change will be logged and requires multi-authority approval before taking effect on live disbursements.
            </Alert>
            <div className="flex justify-end gap-2.5 mt-4">
              <Button variant="ghost" onClick={() => setShowConfirm(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={submitting}>
                {submitting ? 'Updating...' : 'Confirm Update'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Approval Status Section */}
      <Card title="Approval Status">
        <p className="text-[13px] text-muted mb-4">
          Revenue split changes require approval from all three authorities before taking effect.
        </p>
        <div className="space-y-3">
          {[
            { title: 'NTDA Director', name: 'Dr. Folake Ajayi-Obe', status: 'Approved', approved: true },
            { title: 'DSS Representative', name: 'Col. Ibrahim Musa', status: 'Pending Review', approved: false },
            { title: 'CBN Officer', name: 'Mrs. Chidinma Nwosu', status: 'Pending Review', approved: false },
          ].map((item) => (
            <div key={item.title} className="flex items-center justify-between py-2.5 px-3 rounded-md bg-bg">
              <div className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded flex items-center justify-center text-[11px] ${
                  item.approved
                    ? 'bg-primary text-white'
                    : 'border-2 border-border bg-surface'
                }`}>
                  {item.approved && '✓'}
                </div>
                <div>
                  <div className="text-[13px] font-semibold text-ink">{item.title}</div>
                  <div className="text-[11px] text-muted">{item.name}</div>
                </div>
              </div>
              <Badge variant={item.approved ? 'green' : 'gold'}>
                {item.status}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Audit Trail */}
      <Card title="Configuration History">
        <div className="space-y-0">
          {[
            { date: '15 Mar 2026', user: 'Admin Okonkwo', action: 'Updated split: Insurer 55%, NTDA 20%, State 15%, Tech 10%', status: 'approved' },
            { date: '02 Jan 2026', user: 'Admin Okonkwo', action: 'Updated split: Insurer 50%, NTDA 25%, State 15%, Tech 10%', status: 'superseded' },
            { date: '18 Nov 2025', user: 'System', action: 'Initial configuration: Insurer 55%, NTDA 20%, State 15%, Tech 10%', status: 'approved' },
            { date: '01 Sep 2025', user: 'System', action: 'Revenue split module deployed', status: 'system' },
          ].map((entry, i) => (
            <div key={i} className="flex items-start gap-3 py-3 border-b border-bg2 last:border-b-0">
              <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] text-ink">{entry.action}</div>
                <div className="text-[11px] text-muted mt-0.5">
                  {entry.date} &middot; by {entry.user}
                </div>
              </div>
              <Badge variant={entry.status === 'approved' ? 'green' : entry.status === 'superseded' ? 'gray' : 'blue'}>
                {entry.status === 'approved' ? 'Active' : entry.status === 'superseded' ? 'Superseded' : 'System'}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Last updated info */}
      <div className="text-[11px] text-muted text-right">
        Last updated: {formatDate(config.updatedAt)}
        {config.updatedBy && <span> by {config.updatedBy}</span>}
      </div>
    </div>
  )
}
