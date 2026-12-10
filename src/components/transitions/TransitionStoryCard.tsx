import type { PublicTransition } from '@/lib/transitions'
import { salaryDirectionBadge, truncateExcerpt } from '@/lib/transitions'

interface TransitionStoryCardProps {
  transition: PublicTransition
  variant?: 'light' | 'dark'
}

export default function TransitionStoryCard({ transition, variant = 'light' }: TransitionStoryCardProps) {
  const dark = variant === 'dark'
  const excerpt = truncateExcerpt(transition.what_worked)

  return (
    <div
      className={dark ? 'rounded-2xl p-5 flex flex-col h-full transition-colors hover:bg-white/[0.07]' : 'card card-hover relative overflow-hidden p-5 flex flex-col h-full'}
      style={dark ? { background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)' } : undefined}
    >
      <div className="mb-4">
        <div
          className="text-xs mb-1"
          style={{ color: dark ? 'rgba(255,255,255,.35)' : 'rgb(var(--yb-slate))' }}
        >
          {transition.original_role} →
        </div>
        <div
          className="text-xl font-semibold leading-tight break-words"
          style={{ fontFamily: 'var(--font-display)', color: dark ? 'rgb(var(--yb-surface))' : 'rgb(var(--yb-ink))' }}
        >
          {transition.new_role}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {transition.time_taken_months != null && (
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: dark ? 'rgba(255,255,255,.08)' : 'rgb(var(--yb-surface))', color: dark ? 'rgba(255,255,255,.6)' : 'rgb(var(--yb-slate))' }}
          >
            {transition.time_taken_months} mo
          </span>
        )}
        {transition.salary_change && (
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: dark ? '#3D8A7A20' : 'rgb(var(--yb-sky-light))', color: 'rgb(var(--yb-sky))' }}
          >
            {salaryDirectionBadge(transition.salary_change)} salary
          </span>
        )}
      </div>

      {transition.headline && (
        <p
          className="text-sm font-medium mb-2 leading-relaxed"
          style={{ color: dark ? 'rgba(255,255,255,.7)' : 'rgb(var(--yb-ink))' }}
        >
          {transition.headline}
        </p>
      )}

      {excerpt && (
        <blockquote
          className="text-sm leading-relaxed flex-1"
          style={{
            fontFamily: 'var(--font-display)',
            fontStyle: 'italic',
            color: dark ? 'rgba(255,255,255,.45)' : 'rgb(var(--yb-slate))',
            borderLeft: `2px solid ${dark ? 'rgba(255,255,255,.15)' : 'rgb(var(--yb-line))'}`,
            paddingLeft: 12,
            margin: 0,
          }}
        >
          &ldquo;{excerpt}&rdquo;
        </blockquote>
      )}
    </div>
  )
}
