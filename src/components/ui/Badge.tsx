'use client'

import clsx from 'clsx'

const variants = {
  green: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  red: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',
  gold: 'bg-[#fdf0cc] text-[#7d5e00] border-[#e0c46a]',
  blue: 'bg-[#dce8f7] text-[#1a4a7a] border-[#a8c8ef]',
  purple: 'bg-[#ede3f7] text-[#5a2d82] border-[#c8a8e8]',
  gray: 'bg-bg2 text-muted border-border',
}

export function Badge({ variant = 'green', children }: { variant?: keyof typeof variants; children: React.ReactNode }) {
  return (
    <span className={clsx('inline-flex items-center px-2.5 py-1 rounded text-[12px] font-semibold border', variants[variant])}>
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { variant: keyof typeof variants; label: string }> = {
    active: { variant: 'green', label: 'Active' },
    paid: { variant: 'green', label: 'Paid' },
    settled: { variant: 'green', label: 'Settled' },
    compliant: { variant: 'green', label: 'Compliant' },
    insured: { variant: 'green', label: 'Insured' },
    found: { variant: 'green', label: 'Found' },
    cleared: { variant: 'green', label: 'Cleared' },
    resolved: { variant: 'green', label: 'Resolved' },
    pending: { variant: 'gold', label: 'Pending' },
    partial: { variant: 'gold', label: 'Partial' },
    investigating: { variant: 'blue', label: 'Investigating' },
    escalated: { variant: 'purple', label: 'Escalated' },
    suspended: { variant: 'red', label: 'Suspended' },
    unpaid: { variant: 'red', label: 'Unpaid' },
    'non-compliant': { variant: 'red', label: 'Non-Compliant' },
    uninsured: { variant: 'red', label: 'Uninsured' },
    wanted: { variant: 'red', label: 'Wanted' },
    failed: { variant: 'red', label: 'Failed' },
    expired: { variant: 'gray', label: 'Expired' },
    cancelled: { variant: 'gray', label: 'Cancelled' },
    closed: { variant: 'gray', label: 'Closed' },
    high: { variant: 'red', label: 'High' },
    medium: { variant: 'gold', label: 'Medium' },
    low: { variant: 'blue', label: 'Low' },
  }
  const config = map[status] || { variant: 'gray' as const, label: status }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
