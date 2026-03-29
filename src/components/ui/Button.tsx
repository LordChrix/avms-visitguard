'use client'

import { ButtonHTMLAttributes, forwardRef } from 'react'
import clsx from 'clsx'

const variantStyles = {
  primary: 'bg-primary text-white border-primary hover:bg-primary-dark active:bg-[#003d1f]',
  danger: 'bg-danger text-white border-danger hover:bg-[#9a2419] active:bg-[#7d1d14]',
  gold: 'bg-gold text-white border-gold hover:bg-[#9a7210] active:bg-[#7d5c0d]',
  ghost: 'bg-white text-ink2 border-border hover:bg-bg2 active:bg-[#d8e0d9]',
  outline: 'bg-transparent text-primary border-primary hover:bg-primary-light active:bg-primary-border/30',
  link: 'bg-transparent text-primary border-transparent px-0 h-auto hover:text-primary-dark hover:underline',
}

const sizeStyles = {
  xs: 'h-[26px] px-[10px] text-[11px]',
  sm: 'h-[30px] px-3 text-[12px]',
  md: 'h-[36px] px-4 text-[13px]',
  lg: 'h-[44px] px-6 text-[15px]',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variantStyles
  size?: keyof typeof sizeStyles
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading = false, className = '', children, disabled, ...props }, ref) => {
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        className={clsx(
          'inline-flex items-center justify-center gap-1.5 rounded-md border font-semibold leading-none',
          'transition-colors duration-150 whitespace-nowrap cursor-pointer',
          variantStyles[variant],
          sizeStyles[size],
          isDisabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          className,
        )}
        disabled={isDisabled}
        {...props}
      >
        {loading && (
          <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        )}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
