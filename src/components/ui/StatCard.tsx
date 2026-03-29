'use client'

import clsx from 'clsx'

const accentColors = {
  green: 'border-t-primary-medium',
  red: 'border-t-danger',
  gold: 'border-t-gold',
  blue: 'border-t-blue',
  purple: 'border-t-purple',
}

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  color?: keyof typeof accentColors
  icon?: string
}

export function StatCard({ label, value, sub, color = 'green' }: StatCardProps) {
  return (
    <div className={clsx('bg-white border border-border rounded-md p-[18px_20px] border-t-[3px]', accentColors[color])}>
      <div className="text-[11px] font-semibold uppercase tracking-[0.6px] text-muted mb-1.5">{label}</div>
      <div className="text-[28px] font-extrabold text-ink tracking-[-1.5px] leading-none">{value}</div>
      {sub && <div className="text-[11px] text-light mt-1">{sub}</div>}
    </div>
  )
}
