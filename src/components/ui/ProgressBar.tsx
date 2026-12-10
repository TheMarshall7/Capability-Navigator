'use client'
import { AnimatedBar } from '@/components/motion'

export function ProgressBar({ value, max = 100, color = 'rgb(var(--yb-600))' }: { value: number; max?: number; color?: string }) {
  return <AnimatedBar value={value} max={max} color={color} height={6} track="rgb(var(--yb-slate-50))" />
}
