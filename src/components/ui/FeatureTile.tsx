import Link from 'next/link'
import { type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { alpha } from '@/lib/theme/alpha'

/** Linked feature card with a coloured icon chip — used for dashboard tools. */
export function FeatureTile({
  href,
  icon,
  title,
  text,
  cta,
  tone = 'rgb(var(--yb-600))',
  badge,
}: {
  href: string
  icon: ReactNode
  title: ReactNode
  text: ReactNode
  cta: string
  tone?: string
  badge?: ReactNode
}) {
  return (
    <Link href={href} className="group block h-full no-underline">
      <div className="card card-hover relative h-full overflow-hidden p-5">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-90" style={{ background: `linear-gradient(180deg, ${alpha(tone, 0.08)}, transparent)` }} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, ${tone}, ${alpha(tone, 0.33)})` }} />
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: alpha(tone, 0.2) }}
        />
        <div className="relative flex items-start justify-between gap-3">
          <span
            className="flex h-11 w-11 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 items-center justify-center rounded-xl text-white [&>svg]:h-5 [&>svg]:w-5"
            style={{ background: `linear-gradient(135deg, ${tone}, ${alpha(tone, 0.8)})`, boxShadow: `0 8px 18px -8px ${tone}` }}
          >
            {icon}
          </span>
          {badge}
        </div>
        <div className="relative mt-4 font-display text-[15.5px] font-bold text-ink">{title}</div>
        <div className="mt-1.5 text-[13px] leading-relaxed text-slate">{text}</div>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold" style={{ color: tone }}>
          {cta}
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
