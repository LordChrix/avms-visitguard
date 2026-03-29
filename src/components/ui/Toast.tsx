'use client'

import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import clsx from 'clsx'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface Toast {
  id: number
  message: string
  type: ToastType
}

interface ToastContextType {
  toast: (message: string, type?: ToastType) => void
}

const ToastContext = createContext<ToastContextType>({ toast: () => {} })
export const useToast = () => useContext(ToastContext)

let nextId = 0

const colors: Record<ToastType, string> = {
  success: 'bg-primary-light border-primary-border text-primary-dark',
  error: 'bg-danger-light border-danger-border text-danger',
  warning: 'bg-gold-light border-gold-border text-[#7d5e00]',
  info: 'bg-[#e8f0fb] border-[#a8c0e8] text-[#1a3a6a]',
}

const icons: Record<ToastType, string> = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' }

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = nextId++
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500)
  }, [])

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={clsx('flex items-center gap-[10px] px-[14px] py-[10px] rounded-md border text-[13px] font-medium shadow-md animate-fade-in', colors[t.type])}
          >
            <span className="font-bold text-[15px]">{icons[t.type]}</span>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
