import Link from 'next/link'
import { getPublicTransitions } from '@/lib/transitions'
import TransitionStoryCard from '@/components/transitions/TransitionStoryCard'

export default async function TransitionsTeaserSection() {
  const recent = await getPublicTransitions({ limit: 3 })
  // Only real, opted-in moves are ever shown. With none yet, the section stays hidden.
  if (recent.length === 0) return null
  const display = recent

  return (
    <div className="py-12 sm:py-20 px-4 sm:px-8 border-t border-yb-line-2" style={{ background: '#FFFFFF' }}>
      <div className="max-w-[900px] mx-auto">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-7 h-px bg-yb-sky" />
          <span className="text-[11px] tracking-[2px] text-yb-sky font-semibold">
            FROM OUR USERS
          </span>
        </div>
        <h2
          className="page-title text-yb-ink leading-tight mb-3"
          style={{ fontSize: 'clamp(28px,4vw,42px)' }}
        >
          These aren&apos;t predictions. They&apos;re records.
        </h2>
        <p className="text-[15px] text-yb-slate leading-relaxed max-w-[520px] mb-10">
          Real moves logged by people who made the transition, with timelines and what actually worked.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {display.map((t, i) => (
            <TransitionStoryCard key={`${t.original_role}-${t.new_role}-${i}`} transition={t} variant="light" />
          ))}
        </div>

        <Link
          href="/transitions"
          className="inline-flex px-6 py-3 border border-yb-200 bg-white rounded-xl text-sm font-semibold text-yb-ink no-underline hover:border-yb-600 transition-colors"
        >
          Browse all transition stories →
        </Link>
      </div>
    </div>
  )
}
