'use client'

interface PageHeaderProps {
  title: string
  description?: string
  actions?: React.ReactNode
  breadcrumb?: string[]
}

export function PageHeader({ title, description, actions, breadcrumb }: PageHeaderProps) {
  return (
    <div className="mb-5">
      {breadcrumb && breadcrumb.length > 0 && (
        <div className="flex items-center gap-1.5 text-[12px] text-muted mb-1">
          {breadcrumb.map((item, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-light">/</span>}
              <span className={i === breadcrumb.length - 1 ? 'text-ink font-medium' : ''}>{item}</span>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-extrabold text-ink" style={{ letterSpacing: '-1px' }}>{title}</h1>
          {description && <p className="text-[13px] text-muted mt-0.5">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}

interface SectionHeaderProps {
  title: string
  description?: string
  actions?: React.ReactNode
}

export function SectionHeader({ title, description, actions }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-3 mt-5 first:mt-0">
      <div>
        <h2 className="text-[11px] font-bold uppercase tracking-[0.6px] text-muted">{title}</h2>
        {description && <p className="text-[11px] text-light mt-0.5">{description}</p>}
      </div>
      {actions && <div>{actions}</div>}
    </div>
  )
}
