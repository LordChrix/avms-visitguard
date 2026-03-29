'use client'

import { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react'
import clsx from 'clsx'

interface FormGroupProps {
  label: string
  children: React.ReactNode
  required?: boolean
}

export function FormGroup({ label, children, required }: FormGroupProps) {
  return (
    <div className="flex flex-col gap-[5px]">
      <label className="text-[11px] font-bold uppercase tracking-[0.6px] text-muted">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      {children}
    </div>
  )
}

const inputClass = 'h-[38px] px-3 border-[1.5px] border-border rounded-md text-[13px] text-ink bg-white outline-none w-full transition-colors focus:border-primary focus:shadow-[0_0_0_3px_rgba(0,109,60,0.1)] placeholder:text-light'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...props }, ref) => (
    <input ref={ref} className={clsx(inputClass, props.readOnly && 'bg-bg text-muted cursor-default', className)} {...props} />
  )
)
Input.displayName = 'Input'

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className = '', children, ...props }, ref) => (
    <select ref={ref} className={clsx(inputClass, 'cursor-pointer', className)} {...props}>{children}</select>
  )
)
Select.displayName = 'Select'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className = '', ...props }, ref) => (
    <textarea
      ref={ref}
      className={clsx('px-3 py-[10px] border-[1.5px] border-border rounded-md text-[13px] text-ink bg-white outline-none w-full transition-colors resize-y min-h-[80px] leading-relaxed focus:border-primary focus:shadow-[0_0_0_3px_rgba(0,109,60,0.1)] placeholder:text-light', className)}
      {...props}
    />
  )
)
Textarea.displayName = 'Textarea'

export function FormRow({ children, cols = 2 }: { children: React.ReactNode; cols?: 2 | 3 }) {
  return <div className={clsx('grid gap-[14px]', cols === 3 ? 'grid-cols-3' : 'grid-cols-2')}>{children}</div>
}

export function SectionHead({ children }: { children: React.ReactNode }) {
  return <div className="text-[11px] font-bold uppercase tracking-[0.8px] text-primary pb-2 border-b-2 border-primary-light mt-5 mb-[14px]">{children}</div>
}
