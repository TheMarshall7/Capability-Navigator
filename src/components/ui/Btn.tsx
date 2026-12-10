'use client'
import { type ButtonHTMLAttributes, type ReactNode } from 'react'
import { clsx } from 'clsx'

type BtnVariant = 'primary' | 'outline' | 'ghost' | 'teal' | 'danger'
type BtnSize = 'sm' | 'md' | 'lg'

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant
  size?: BtnSize
  loading?: boolean
  children: ReactNode
}

const btnBase =
  'group relative inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 cursor-pointer border-none select-none active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100'
const btnSizes: Record<BtnSize, string> = {
  sm: 'px-4 py-2 text-[13px]',
  md: 'px-6 py-3 text-[15px]',
  lg: 'px-8 py-4 text-[16px]',
}
const btnVariants: Record<BtnVariant, string> = {
  primary:
    'bg-gradient-to-b from-yb-500 to-yb-600 text-white shadow-[0_1px_0_rgba(255,255,255,.25)_inset,0_6px_16px_-6px_rgb(var(--yb-600)/.6)] hover:from-yb-600 hover:to-yb-700 hover:shadow-[0_1px_0_rgba(255,255,255,.25)_inset,0_10px_22px_-8px_rgb(var(--yb-600)/.7)] hover:-translate-y-px',
  outline: 'bg-white text-yb-ink border border-solid border-yb-line hover:border-yb-200 hover:text-yb-700 hover:bg-yb-surface',
  ghost: 'bg-transparent text-yb-slate hover:bg-yb-50 hover:text-yb-700',
  teal: 'bg-yb-sky text-white shadow-[0_6px_16px_-6px_rgb(var(--yb-sky)/.6)] hover:bg-yb-700 hover:-translate-y-px',
  danger: 'bg-[#FEE2E2] text-[#DC2626] hover:bg-[#FECACA]',
}

export function Btn({ variant = 'primary', size = 'md', loading, children, className, ...props }: BtnProps) {
  return (
    <button
      className={clsx(btnBase, btnSizes[size], btnVariants[variant], variant === 'primary' && size !== 'sm' && 'btn-magnetic', className)}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : null}
      {children}
    </button>
  )
}
