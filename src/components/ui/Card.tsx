'use client'

import clsx from 'clsx'

interface CardProps {
  title?: string
  subtitle?: string
  children: React.ReactNode
  className?: string
  hover?: boolean
}

export function Card({ title, subtitle, children, className = '', hover = false }: CardProps) {
  return (
    <div className={clsx('bg-white border border-border rounded-md', hover && 'hover:border-primary/40 transition-colors cursor-pointer', className)}>
      {title && (
        <div className="px-5 py-3 border-b border-border">
          <div className="text-[11px] font-bold uppercase tracking-[0.6px] text-muted">{title}</div>
          {subtitle && <p className="text-[11px] text-light mt-0.5">{subtitle}</p>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  )
}
