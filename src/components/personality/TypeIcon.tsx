// Icon badge for each of the 16 types: the character's signature prop, in its group's colours.
import { Backpack, Briefcase, Camera, Castle, ChartColumnIncreasing, ClipboardCheck, Coffee, Glasses, HeartPulse, Laptop, Lightbulb, Mic, Palette, BookOpen, Sprout, Zap, type LucideIcon } from 'lucide-react'
import { clsx } from 'clsx'
import { CHARACTERS, GROUPS, type TypeCode } from '@/lib/personality/characters'

export const TYPE_ICONS: Record<TypeCode, LucideIcon> = {
  INTJ: Castle, INTP: Laptop, ENTJ: ChartColumnIncreasing, ENTP: Zap,
  INFJ: Lightbulb, INFP: BookOpen, ENFJ: Sprout, ENFP: Backpack,
  ISTJ: ClipboardCheck, ISFJ: HeartPulse, ESTJ: Briefcase, ESFJ: Coffee,
  ISTP: Camera, ISFP: Palette, ESTP: Glasses, ESFP: Mic,
}

export function TypeIcon({ code, size = 'md', className }: { code: TypeCode; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const Icon = TYPE_ICONS[code]
  const g = GROUPS[CHARACTERS[code].group]
  const box = size === 'lg' ? 'h-12 w-12 rounded-2xl [&>svg]:h-6 [&>svg]:w-6' : size === 'sm' ? 'h-7 w-7 rounded-lg [&>svg]:h-3.5 [&>svg]:w-3.5' : 'h-9 w-9 rounded-xl [&>svg]:h-[18px] [&>svg]:w-[18px]'
  return (
    <span className={clsx('inline-flex flex-shrink-0 items-center justify-center text-white shadow-[inset_0_-2px_0_rgba(0,0,0,.12),0_6px_14px_-6px_rgba(0,0,0,.35)]', box, className)}
      style={{ background: `linear-gradient(145deg, ${g.color}, ${g.deep})` }} aria-hidden>
      <Icon strokeWidth={2.2} />
    </span>
  )
}

/** The four-letter code as a pill in the group colour, like the reference sheet. */
export function TypePill({ code, className }: { code: TypeCode; className?: string }) {
  const g = GROUPS[CHARACTERS[code].group]
  return <span className={clsx('inline-flex rounded-full px-3 py-0.5 font-display text-[13px] font-extrabold tracking-wide text-white', className)} style={{ background: g.color }}>{code}</span>
}
