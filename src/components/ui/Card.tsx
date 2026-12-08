import { type CSSProperties, type ReactNode } from 'react'
import { clsx } from 'clsx'

export function Card({ children, className, onClick, style }: { children: ReactNode; className?: string; onClick?: () => void; style?: CSSProperties }) {
  return (
    <div
      onClick={onClick}
      style={style}
      className={clsx(
        'card p-6',
        onClick && 'cursor-pointer card-hover',
        className,
      )}
    >
      {children}
    </div>
  )
}
