'use client'

import { useState } from 'react'
import clsx from 'clsx'

interface Column<T> {
  key: string
  label: string
  render?: (row: T) => React.ReactNode
  className?: string
}

interface TableProps<T> {
  title: string
  columns: Column<T>[]
  data: T[]
  searchable?: boolean
  searchKeys?: string[]
  actions?: React.ReactNode
}

export function DataTable<T extends Record<string, any>>({ title, columns, data, searchable = true, searchKeys, actions }: TableProps<T>) {
  const [search, setSearch] = useState('')

  const filtered = search
    ? data.filter((row) => {
        const keys = searchKeys || columns.map((c) => c.key)
        return keys.some((k) => {
          const val = row[k]
          return val && String(val).toLowerCase().includes(search.toLowerCase())
        })
      })
    : data

  return (
    <div className="bg-white border border-border rounded-md overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-[18px] py-[14px] bg-bg border-b border-border">
        <h3 className="text-[14px] font-bold text-ink">{title}</h3>
        <div className="flex items-center gap-2.5">
          {searchable && (
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-[32px] px-3 border border-border rounded text-[13px] outline-none w-[220px] bg-white focus:border-primary text-ink placeholder:text-light"
            />
          )}
          {actions}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={clsx('bg-bg2 px-[14px] py-[9px] text-[11px] font-bold uppercase tracking-[0.5px] text-muted text-left border-b border-border', col.className)}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-[14px] py-10 text-center text-[13px] text-muted">
                  No records found
                </td>
              </tr>
            ) : (
              filtered.map((row, i) => (
                <tr key={i} className="hover:bg-primary-lighter transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className={clsx('px-[14px] py-[11px] border-b border-bg2 text-[13px] align-middle', col.className)}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
