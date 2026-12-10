import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import { Btn } from '@/components/ui/Btn'
import { PageHeader } from '@/components/ui/PageHeader'
import { LiveDot, ProgressRing, Stagger, StaggerItem } from '@/components/motion'
import { PageGuide } from '@/components/motion/PageGuide'
import { Clock, Compass, Footprints, Gauge, Map, PenLine, Plus, Puzzle, Star } from 'lucide-react'
import {
  getSimilarTransitions,
  getTransitionStats,
  matchPathwayStat,
  parseQuestionnaireRole,
} from '@/lib/transitions'
import SimilarTransitions from '@/components/transitions/SimilarTransitions'
import { MatchProvider, MatchStatusBar, PathwayExplain } from '@/components/match/Match'
import { Telescope } from 'lucide-react'

const DIFF: Record<string, { label: string; cls: string; bars: number }> = {
  Low: { label: 'Low', cls: 'text-emerald-700 bg-emerald-50 ring-emerald-200', bars: 1 },
  Medium: { label: 'Medium', cls: 'text-amber-700 bg-amber-50 ring-amber-200', bars: 2 },
  High: { label: 'High', cls: 'text-rose-700 bg-rose-50 ring-rose-200', bars: 3 },
}

function Difficulty({ d }: { d: string }) {
  const x = DIFF[d] ?? { label: d, cls: 'text-slate bg-canvas ring-line', bars: 2 }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ${x.cls}`}>
      <span className="flex items-end gap-[2px]">
        {[1, 2, 3].map(n => (
          <span key={n} className="w-[3px] rounded-sm" style={{ height: 4 + n * 3, background: 'currentColor', opacity: n <= x.bars ? 1 : 0.25 }} />
        ))}
      </span>
      {x.label} effort
    </span>
  )
}

export default async function PathwaysPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const [
    { data: pathways },
    { data: roleAnswer },
  ] = await Promise.all([
    supabase.from('career_pathways').select('*').eq('user_id', user.id)
      .order('capability_overlap', { ascending: false }),
    supabase.from('questionnaire_answers').select('answer_value')
      .eq('user_id', user.id).eq('question_key', 'role').maybeSingle(),
  ])

  if (!pathways || pathways.length === 0) redirect('/generating')

  const userRole = parseQuestionnaireRole(roleAnswer?.answer_value)

  const [similarTransitions, transitionStats] = userRole
    ? await Promise.all([
        getSimilarTransitions(userRole, 3),
        getTransitionStats(userRole),
      ])
    : [[], []]

  return (
    <div className="page-shell-wide">
      <PageHeader
        eyebrow={<><Compass className="h-3.5 w-3.5" /> Based on your capability profile</>}
        title="Your suggested pathways"
        subtitle={<>Realistic directions based on what you can already do. The overlap shows how much of each role you can do <em>today</em>, not how much you’re “worth”.</>}
      />

      <PageGuide
        id="pathways"
        className="mb-6"
        title="Choosing a pathway"
        encouragement="Curious about a role we didn’t suggest? Try the What-If Explorer in the Toolkit."
        steps={[
          { icon: <Gauge />, title: 'Compare your match', text: 'Each score is worked out from your own evidence. Press “Why this match?” to see exactly how, and correct anything that’s wrong.' },
          { icon: <Puzzle />, title: 'Check the gaps', text: 'Capability gaps are the specific skills to build. Most are learnable in weeks, not years.' },
          { icon: <Map />, title: 'Open the roadmap', text: 'Each pathway has a step-by-step 3, 6 and 12-month plan with milestones you can tick off.' },
          { icon: <PenLine />, title: 'Build a tailored CV', text: 'Generate a CV rewritten for that pathway, then download it as a polished PDF or Word file.' },
        ]}
      />

      <MatchProvider>
      <MatchStatusBar />
      <Link href="/discover" className="mb-5 flex items-center gap-3 rounded-2xl border border-dashed border-brand-200 bg-brand-50/50 p-4 no-underline hover:border-brand-400" data-tour="discover-link">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card"><Telescope className="h-5 w-5" /></span>
        <span className="flex-1"><span className="block text-[14.5px] font-semibold text-ink">Find careers you’d never have searched for</span><span className="block text-[12.5px] text-slate">Matched on what you actually did, not your job title.</span></span>
        <span className="text-[13px] font-semibold text-brand-600">Discover →</span>
      </Link>

      <SimilarTransitions
        transitions={similarTransitions}
        userRole={userRole}
        variant="pathways"
      />

      <Stagger className="flex flex-col gap-5">
        {pathways.map((p, i) => {
          const missing: string[] = p.missing_skills_json || []
          const evidence = matchPathwayStat(transitionStats, userRole, p.title)
          const medianMonths = evidence?.median_months != null
            ? Math.round(evidence.median_months)
            : null
          const top = i === 0

          return (
            <StaggerItem key={p.id}>
              <div className={`card relative overflow-hidden p-5 sm:p-6 ${top ? 'ring-2 ring-brand-500/70' : ''}`}>
                {top && <div className="absolute inset-x-0 top-0 h-1 bg-brand-gradient" />}
                <div className="flex flex-wrap items-start gap-5">
                  <ProgressRing value={p.capability_overlap} size={92} stroke={8} color={top ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-sky))'} sublabel="overlap" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-[20px] font-bold text-ink">{p.title}</h3>
                      {top && <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-0.5 text-[11.5px] font-semibold text-white"><Star className="h-3 w-3 fill-white" /> Top match</span>}
                    </div>
                    <p className="max-w-[560px] text-sm leading-relaxed text-slate">{p.match_reason}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Difficulty d={p.difficulty} />
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 text-[12px] font-semibold text-ink ring-1 ring-line">
                        <Clock className="h-3.5 w-3.5 text-slate" /> {p.estimated_transition_time}
                      </span>
                      {evidence && medianMonths != null && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-light px-2.5 py-1 text-[12px] font-semibold text-sky ring-1 ring-yb-100">
                          <LiveDot color="rgb(var(--yb-sky))" /> {evidence.transition_count} people made this move · median {medianMonths} mo
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <PathwayExplain pathwayId={p.id} title={p.title} />

                {missing.length > 0 && (
                  <div className="mt-5">
                    <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-slate">Capability gaps to build</div>
                    <div className="flex flex-wrap gap-2">
                      {missing.map(m => (
                        <span key={m} className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-amber-300 bg-amber-50/60 px-2.5 py-1 text-[12.5px] font-medium text-amber-800">
                          <Plus className="h-3 w-3" /> {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {p.first_step && (
                  <div className="mt-5 flex gap-3 rounded-xl bg-brand-50/70 p-3.5">
                    <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-white text-brand-600 shadow-card"><Footprints className="h-4 w-4" /></span>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-600">Your first step</div>
                      <div className="mt-0.5 text-sm leading-relaxed text-ink">{p.first_step}</div>
                    </div>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link href={`/roadmap/${p.id}`} className="w-full no-underline sm:w-auto">
                    <Btn size="sm" className="w-full sm:w-auto"><Map className="h-4 w-4" /> View full roadmap</Btn>
                  </Link>
                  <Link href={`/cv-builder?pathwayId=${p.id}`} className="w-full no-underline sm:w-auto">
                    <Btn size="sm" variant="outline" className="w-full sm:w-auto"><PenLine className="h-4 w-4" /> Build a CV for this pathway</Btn>
                  </Link>
                  <Link href="/tools/credential-bridge" className="w-full no-underline sm:w-auto">
                    <Btn size="sm" variant="ghost" className="w-full sm:w-auto">No formal qualification? Bridge it</Btn>
                  </Link>
                </div>
              </div>
            </StaggerItem>
          )
        })}
      </Stagger>
      </MatchProvider>
    </div>
  )
}
