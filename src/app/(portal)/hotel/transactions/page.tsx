'use client'

import { useEffect, useState, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { StatusBadge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { FormGroup, Input, FormRow } from '@/components/ui/FormElements'
import { useToast } from '@/components/ui/Toast'
import { formatNaira, formatDate } from '@/types'
import { getTransactions } from '../actions'

interface Transaction {
  id: number
  reference: string
  guestName: string
  amount: number
  paymentMethod: string | null
  status: string
  createdAt: string
}

const METHOD_LABELS: Record<string, string> = {
  bank_transfer: 'Bank Transfer',
  card: 'Card',
  ussd: 'USSD',
  direct_debit: 'Direct Debit',
}

export default function TransactionsPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  useEffect(() => {
    if (!session?.user?.hotelId) return
    setLoading(true)
    getTransactions(session.user.hotelId)
      .then(setTransactions)
      .catch(() => toast('Failed to load transactions', 'error'))
      .finally(() => setLoading(false))
  }, [session?.user?.hotelId])

  const filtered = useMemo(() => {
    let result = transactions
    if (dateFrom) {
      const from = new Date(dateFrom)
      from.setHours(0, 0, 0, 0)
      result = result.filter((tx) => new Date(tx.createdAt) >= from)
    }
    if (dateTo) {
      const to = new Date(dateTo)
      to.setHours(23, 59, 59, 999)
      result = result.filter((tx) => new Date(tx.createdAt) <= to)
    }
    return result
  }, [transactions, dateFrom, dateTo])

  const totalAmount = filtered.reduce((sum, tx) => sum + tx.amount, 0)
  const settledCount = filtered.filter((tx) => tx.status === 'settled').length

  const columns = [
    {
      key: 'reference',
      label: 'Reference',
      render: (row: Transaction) => (
        <span className="font-mono text-[12px] font-semibold text-ink">{row.reference}</span>
      ),
    },
    { key: 'guestName', label: 'Guest' },
    {
      key: 'amount',
      label: 'Amount',
      render: (row: Transaction) => <span className="font-semibold">{formatNaira(row.amount)}</span>,
    },
    {
      key: 'paymentMethod',
      label: 'Payment Method',
      render: (row: Transaction) => METHOD_LABELS[row.paymentMethod || ''] || row.paymentMethod || '-',
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row: Transaction) => formatDate(row.createdAt),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: Transaction) => <StatusBadge status={row.status} />,
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm font-medium">Loading transactions...</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Transactions"
        description="Payment history"
        breadcrumb={['Hotel', 'Transactions']}
      />

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <div className="text-[11px] uppercase font-bold text-muted mb-1">Total Transactions</div>
          <div className="text-[24px] font-extrabold text-ink">{filtered.length}</div>
        </Card>
        <Card>
          <div className="text-[11px] uppercase font-bold text-muted mb-1">Total Amount</div>
          <div className="text-[24px] font-extrabold text-ink">{formatNaira(totalAmount)}</div>
        </Card>
        <Card>
          <div className="text-[11px] uppercase font-bold text-muted mb-1">Settled</div>
          <div className="text-[24px] font-extrabold text-primary">{settledCount}</div>
          <div className="text-[11px] text-light">of {filtered.length} transactions</div>
        </Card>
      </div>

      <Card title="Filter by Date">
        <FormRow>
          <FormGroup label="From">
            <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </FormGroup>
          <FormGroup label="To">
            <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </FormGroup>
        </FormRow>
        {(dateFrom || dateTo) && (
          <button
            onClick={() => { setDateFrom(''); setDateTo('') }}
            className="text-[12px] text-primary font-semibold mt-2 cursor-pointer hover:underline"
          >
            Clear filters
          </button>
        )}
      </Card>

      <DataTable
        title={`Transactions (${filtered.length})`}
        columns={columns}
        data={filtered}
        searchable
        searchKeys={['reference', 'guestName']}
      />
    </div>
  )
}
