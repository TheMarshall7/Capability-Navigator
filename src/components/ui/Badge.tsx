import { type ReactNode } from 'react'
import { clsx } from 'clsx'

export function Badge({ children, color = 'accent' }: { children: ReactNode; color?: 'accent' | 'teal' | 'warn' }) {
  const styles = {
    accent: 'bg-yb-50 text-yb-700 ring-1 ring-inset ring-yb-100',
    teal: 'bg-yb-sky-light text-yb-700 ring-1 ring-inset ring-yb-100',
    warn: 'bg-[#FEF7E8] text-[#B7791F] ring-1 ring-inset ring-[#FBE5B6]',
  }
  return <span className={clsx('inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full tracking-wide', styles[color])}>{children}</span>
}
