'use client'

import { useEffect, useCallback } from 'react'
import clsx from 'clsx'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  wide?: boolean
  children: React.ReactNode
  footer?: React.ReactNode
}

export function Modal({ open, onClose, title, wide, children, footer }: ModalProps) {
  const handleEsc = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
  }, [onClose])

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleEsc)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = ''
    }
  }, [open, handleEsc])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,20,8,0.6)] backdrop-blur-[6px]" onClick={onClose}>
      <div
        className={clsx(
          'bg-white rounded-lg shadow-lg border border-border animate-fade-in-scale',
          'max-h-[85vh] flex flex-col',
          wide ? 'w-[720px]' : 'w-[500px]',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-[14px] border-b border-border">
          <h3 className="text-[15px] font-bold text-ink">{title}</h3>
          <button onClick={onClose} className="text-muted hover:text-ink text-xl leading-none cursor-pointer px-1">&times;</button>
        </div>
        <div className="px-5 py-5 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-5 py-[14px] border-t border-border bg-bg flex justify-end gap-[10px]">{footer}</div>
        )}
      </div>
    </div>
  )
}
