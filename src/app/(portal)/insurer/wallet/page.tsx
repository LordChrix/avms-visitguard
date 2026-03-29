'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/ui/Table'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Card } from '@/components/ui/Card'
import { Alert } from '@/components/ui/Alert'
import { FormGroup, Input } from '@/components/ui/FormElements'
import { useToast } from '@/components/ui/Toast'
import { formatNaira, formatDateTime } from '@/types'
import { getWalletData, requestWithdrawal } from '../actions'

interface WalletTransaction {
  id: number
  reference: string
  policyNumber: string
  amountReceived: number
  status: string
  createdAt: string
}

interface WalletInfo {
  balance: number
  bankName: string
  accountNumber: string
  transactions: WalletTransaction[]
}

export default function WalletPage() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [wallet, setWallet] = useState<WalletInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawPin, setWithdrawPin] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadWallet = () => {
    if (session?.user?.insurerId) {
      getWalletData(session.user.insurerId)
        .then(setWallet)
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }

  useEffect(() => {
    loadWallet()
  }, [session])

  const handleWithdrawal = async () => {
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.set('amount', withdrawAmount)
      formData.set('pin', withdrawPin)

      const result = await requestWithdrawal(formData)

      if (result.success) {
        toast(result.message || 'Withdrawal requested successfully', 'success')
        setShowWithdrawModal(false)
        setWithdrawAmount('')
        setWithdrawPin('')
        loadWallet()
      } else {
        toast(result.error || 'Withdrawal failed', 'error')
      }
    } catch {
      toast('An error occurred processing your request', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm">Loading wallet data...</div>
      </div>
    )
  }

  if (!wallet) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted text-sm">Unable to load wallet data.</div>
      </div>
    )
  }

  const settledTransactions = wallet.transactions.filter((t) => t.status === 'settled')
  const totalReceived = settledTransactions.reduce((sum, t) => sum + t.amountReceived, 0)

  const columns = [
    {
      key: 'reference',
      label: 'Reference',
      render: (row: WalletTransaction) => (
        <span className="font-mono text-[12px]">{row.reference}</span>
      ),
    },
    {
      key: 'policyNumber',
      label: 'Policy',
      render: (row: WalletTransaction) => (
        <span className="font-mono font-semibold text-primary">{row.policyNumber}</span>
      ),
    },
    {
      key: 'amountReceived',
      label: 'Amount Received',
      render: (row: WalletTransaction) => (
        <span className="font-semibold text-ink">{formatNaira(row.amountReceived)}</span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row: WalletTransaction) => (
        <span className="text-[12px]">{formatDateTime(row.createdAt)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row: WalletTransaction) => <StatusBadge status={row.status} />,
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Revenue Wallet"
        description="Earnings and withdrawals"
        breadcrumb={['Insurance', 'Wallet']}
      />

      {/* Balance Card */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-surface border border-border rounded-[10px] p-6 shadow-sm border-t-[3px] border-t-gold">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-muted mb-2">Available Balance</div>
          <div className="text-[42px] font-extrabold text-ink tracking-[-2px] leading-none">{formatNaira(wallet.balance)}</div>
          <div className="text-[12px] text-muted mt-2">
            Bank: {wallet.bankName} &middot; Account: {wallet.accountNumber}
          </div>
          <div className="mt-4">
            <Button
              onClick={() => setShowWithdrawModal(true)}
              variant="primary"
              size="md"
              disabled={wallet.balance <= 0}
            >
              Request Withdrawal
            </Button>
          </div>
        </div>

        <Card title="Wallet Summary">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-muted">Total Received</span>
              <span className="font-bold text-ink">{formatNaira(totalReceived)}</span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-muted">Transactions</span>
              <span className="font-bold text-ink">{wallet.transactions.length}</span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-muted">Settled</span>
              <span className="font-bold text-primary-dark">{settledTransactions.length}</span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-muted">Pending</span>
              <span className="font-bold text-gold">{wallet.transactions.filter((t) => t.status === 'pending').length}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Transaction History */}
      <DataTable
        title="Transaction History"
        columns={columns}
        data={wallet.transactions}
        searchable
        searchKeys={['reference', 'policyNumber']}
      />

      {/* Withdrawal Modal */}
      <Modal
        open={showWithdrawModal}
        onClose={() => {
          setShowWithdrawModal(false)
          setWithdrawAmount('')
          setWithdrawPin('')
        }}
        title="Request Withdrawal"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowWithdrawModal(false)}>Cancel</Button>
            <Button
              onClick={handleWithdrawal}
              disabled={submitting || !withdrawAmount || !withdrawPin}
            >
              {submitting ? 'Processing...' : 'Submit Request'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Alert variant="blue">
            Funds will be transferred to your registered bank account: {wallet.bankName} ({wallet.accountNumber}).
          </Alert>

          <div className="bg-bg rounded-lg p-3.5 text-center">
            <div className="text-[11px] text-muted uppercase font-bold">Available Balance</div>
            <div className="text-2xl font-extrabold text-ink mt-1">{formatNaira(wallet.balance)}</div>
          </div>

          <FormGroup label="Withdrawal Amount" required>
            <Input
              type="number"
              placeholder="Enter amount"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              min="1"
              max={wallet.balance}
            />
            {withdrawAmount && parseFloat(withdrawAmount) > wallet.balance && (
              <span className="text-danger text-[11px] mt-1">Amount exceeds available balance</span>
            )}
          </FormGroup>

          <FormGroup label="Authorization PIN" required>
            <Input
              type="password"
              placeholder="Enter 4-digit PIN"
              value={withdrawPin}
              onChange={(e) => setWithdrawPin(e.target.value.slice(0, 4))}
              maxLength={4}
            />
          </FormGroup>
        </div>
      </Modal>
    </div>
  )
}
