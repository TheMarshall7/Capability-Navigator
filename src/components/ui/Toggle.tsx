'use client'
import { clsx } from 'clsx'

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={clsx('relative h-7 w-12 flex-shrink-0 rounded-full border-none cursor-pointer transition-colors', on ? 'bg-brand-600' : 'bg-yb-slate-300')}>
      <span className={clsx('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', on ? 'left-6' : 'left-1')} />
    </button>
  )
}
