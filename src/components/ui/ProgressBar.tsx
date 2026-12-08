'use client'
import { AnimatedBar } from '@/components/motion'

export function ProgressBar({ value, max = 100, color = '#0061F9' }: { value: number; max?: number; color?: string }) {
  return <AnimatedBar value={value} max={max} color={color} height={6} track="#E8EEF7" />
}
