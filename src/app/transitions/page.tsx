import { PageGuide } from '@/components/motion/PageGuide'
import { PageHeader } from '@/components/ui/PageHeader'
import { LiveDot } from '@/components/motion'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import {
  getPublicTransitions,
  getDistinctTransitionRoles,
  getTransitionStats,
  getStatForRolePair,
} from '@/lib/transitions'
import { EXAMPLE_TRANSITIONS } from '@/lib/example-transitions'
import TransitionFilters from '@/components/transitions/TransitionFilters'
import TransitionStoryCard from '@/components/transitions/TransitionStoryCard'

interface PageProps {
  searchParams: { from?: string; to?: string }
}

export default async function TransitionsPage({ searchParams }: PageProps) {
  const fromFilter = searchParams.from ?? ''
  const toFilter = searchParams.to ?? ''
  const hasFilters = !!(fromFilter || toFilter)

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [transitions, roleOptions, stats] = await Promise.all([
    getPublicTransitions({
      fromRole: fromFilter || undefined,
      toRole: toFilter || undefined,
      limit: 50,
    }),
    getDistinctTransitionRoles(),
    fromFilter && toFilter
      ? getTransitionStats(fromFilter, toFilter)
      : Promise.resolve([]),
  ])

  const pairStat = fromFilter && toFilter ? getStatForRolePair(stats, fromFilter, toFilter) : null
  const showStatsBanner = pairStat != null && pairStat.transition_count >= 3
  const medianMonths = pairStat?.median_months != null ? Math.round(pairStat.median_months) : null

  const noPublicData = transitions.length === 0 && !hasFilters
  const showExamples = noPublicData
  const displayTransitions = showExamples ? EXAMPLE_TRANSITIONS : transitions
  const filteredEmpty = hasFilters && transitions.length === 0

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow={<><LiveDot color="#0A8FE8" /> Transition records</>}
        title="Real transitions, real timelines"
        subtitle="Actual moves logged by people on Youbility, not predictions or AI estimates. Every story is anonymised and shared with permission."
      />

      {roleOptions.fromRoles.length > 0 && (
        <div className="mb-8">
          <TransitionFilters
            fromRoles={roleOptions.fromRoles}
            toRoles={roleOptions.toRoles}
            currentFrom={fromFilter}
            currentTo={toFilter}
          />
        </div>
      )}

      {showStatsBanner && pairStat && medianMonths != null && (
        <div className="mb-6 px-5 py-4 rounded-xl bg-[#E3F4FE] border border-[#3D8A7A30] text-sm text-[#0A2257]">
          <span className="font-semibold text-[#0A8FE8]">
            {pairStat.transition_count} people made this move · median {medianMonths} months
          </span>
        </div>
      )}

      {showExamples && (
        <div className="mb-6 px-5 py-4 rounded-xl bg-[#EAF3FF] border border-[#E07A5F30]">
          <div className="text-xs font-bold tracking-widest text-[#0061F9] mb-1">EXAMPLE TRANSITIONS</div>
          <p className="text-sm text-[#5B6B85] leading-relaxed">
            Real user stories appear here as people log their moves.
          </p>
        </div>
      )}

      {filteredEmpty ? (
        <div className="text-center py-16 px-6">
          <p className="text-[#5B6B85] mb-6 leading-relaxed max-w-md mx-auto">
            No one has logged this exact move yet. Be the first.
          </p>
          <Link
            href={user ? '/outcome' : '/auth'}
            className="inline-flex px-6 py-3 bg-[#0061F9] text-white rounded-xl text-sm font-semibold no-underline hover:bg-[#0050D6] transition-colors"
          >
            {user ? 'Log your outcome →' : 'Sign up and log your move →'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {displayTransitions.map((t, i) => (
            <TransitionStoryCard key={`${t.original_role}-${t.new_role}-${i}`} transition={t} />
          ))}
        </div>
      )}

      <p className="text-xs text-[#5B6B85] text-center leading-relaxed">
        Stories are anonymised and shared with permission.
      </p>
    </div>
  )
}
