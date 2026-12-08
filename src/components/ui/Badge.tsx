import { type ReactNode } from 'react'
import { clsx } from 'clsx'

export function Badge({ children, color = 'accent' }: { children: ReactNode; color?: 'accent' | 'teal' | 'warn' }) {
  const styles = {
    accent: 'bg-[#EAF3FF] text-[#0050D6] ring-1 ring-inset ring-[#D4E8FF]',
    teal: 'bg-[#E3F4FE] text-[#0070C9] ring-1 ring-inset ring-[#C3E6FC]',
    warn: 'bg-[#FEF7E8] text-[#B7791F] ring-1 ring-inset ring-[#FBE5B6]',
  }
  return <span className={clsx('inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full tracking-wide', styles[color])}>{children}</span>
}
