'use client'

import clsx from 'clsx'

const variants = {
  green: 'bg-primary-light border-primary-border text-primary-dark',
  red: 'bg-danger-light border-danger-border text-danger',
  gold: 'bg-gold-light border-gold-border text-[#7d5e00]',
  blue: 'bg-[#e8f0fb] border-[#a8c0e8] text-[#1a3a6a]',
}

const icons: Record<string, string> = { green: '✓', red: '✕', gold: '⚠', blue: 'ℹ' }

export function Alert({ variant = 'green', children }: { variant?: keyof typeof variants; children: React.ReactNode }) {
  return (
    <div className={clsx('flex items-start gap-[10px] px-[14px] py-[10px] rounded-md border text-[13px] leading-relaxed', variants[variant])}>
      <span className="font-bold text-[15px] mt-px shrink-0">{icons[variant]}</span>
      <div>{children}</div>
    </div>
  )
}
