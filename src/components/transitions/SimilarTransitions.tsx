import Link from 'next/link'
import type { PublicTransition } from '@/lib/transitions'
import { truncateExcerpt } from '@/lib/transitions'

interface SimilarTransitionsProps {
  transitions: PublicTransition[]
  userRole: string
  variant?: 'profile' | 'pathways'
}

export default function SimilarTransitions({
  transitions,
  userRole,
  variant = 'profile',
}: SimilarTransitionsProps) {
  if (!transitions.length || !userRole) return null

  const rows = transitions.slice(0, 3)
  const filterHref = `/transitions?from=${encodeURIComponent(userRole)}`

  return (
    <div className={variant === 'profile' ? 'mb-5' : 'mb-8'}>
      <div className="text-xs font-bold tracking-widest text-[#0A8FE8] mb-2">
        PEOPLE LIKE YOU
      </div>
      <h2
        className="text-xl font-semibold mb-4"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        People like you made these moves
      </h2>
      <div className="flex flex-col gap-3">
        {rows.map((t, i) => (
          <div
            key={`${t.original_role}-${t.new_role}-${i}`}
            className="p-4 rounded-xl border border-[#DCE6F5] bg-white"
          >
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs text-[#5B6B85]">{t.original_role}</span>
              <span className="text-xs text-[#5B6B85]">→</span>
              <span className="text-sm font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                {t.new_role}
              </span>
              {t.time_taken_months != null && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#F5F8FD] text-[#5B6B85] sm:ml-auto">
                  {t.time_taken_months} mo
                </span>
              )}
            </div>
            {t.what_worked && (
              <p className="text-sm text-[#5B6B85] leading-relaxed line-clamp-2">
                {truncateExcerpt(t.what_worked, 120)}
              </p>
            )}
          </div>
        ))}
      </div>
      <Link
        href={filterHref}
        className="inline-block mt-4 text-sm font-medium text-[#0A8FE8] no-underline hover:text-[#0070C9] transition-colors"
      >
        See more transitions like yours →
      </Link>
    </div>
  )
}
