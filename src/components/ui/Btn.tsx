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
    'bg-gradient-to-b from-[#1A74FB] to-[#0061F9] text-white shadow-[0_1px_0_rgba(255,255,255,.25)_inset,0_6px_16px_-6px_rgba(0,97,249,.6)] hover:from-[#0061F9] hover:to-[#0050D6] hover:shadow-[0_1px_0_rgba(255,255,255,.25)_inset,0_10px_22px_-8px_rgba(0,97,249,.7)] hover:-translate-y-px',
  outline: 'bg-white text-[#0A2257] border border-solid border-[#D5DEEC] hover:border-[#8CC8FD] hover:text-[#0050D6] hover:bg-[#F8FAFF]',
  ghost: 'bg-transparent text-[#5B6B85] hover:bg-[#EAF3FF] hover:text-[#0050D6]',
  teal: 'bg-[#0A8FE8] text-white shadow-[0_6px_16px_-6px_rgba(10,143,232,.6)] hover:bg-[#0070C9] hover:-translate-y-px',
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
