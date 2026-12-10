
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import { Btn } from '@/components/ui/Btn'
import { LiveBadge, ProgressRing, Reveal, Stagger, StaggerItem } from '@/components/motion'
import { PageGuide } from '@/components/motion/PageGuide'
import RoadmapExportButton from '@/components/export/RoadmapExportButton'
import {
  ArrowLeft, Briefcase, CalendarRange, CheckCircle2, CircleDashed, Clock, DoorOpen, ExternalLink, Flag, Gauge,
  GraduationCap, ListChecks, MessageCircle, PenLine, Search, Share2, Trophy, Zap,
} from 'lucide-react'
import type { Roadmap } from '@/types'
import MilestoneList from './MilestoneList'
import { AffiliateOffers } from '@/components/AffiliateOffers'
import { careerForTitle } from '@/lib/assessment/career-pay'

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string')
}

function normalizeRoadmap(raw: unknown): Roadmap {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Roadmap>
  return {
    startingPoint: typeof r.startingPoint === 'string' ? r.startingPoint : '',
    targetCareer: typeof r.targetCareer === 'string' ? r.targetCareer : '',
    existingStrengths: asStringArray(r.existingStrengths),
    skillGaps: asStringArray(r.skillGaps),
    suggestedLearning: asStringArray(r.suggestedLearning),
    portfolioEvidence: asStringArray(r.portfolioEvidence),
    entryRoutes: asStringArray(r.entryRoutes),
    jobSearchTerms: asStringArray(r.jobSearchTerms),
    firstThreeActions: asStringArray(r.firstThreeActions),
    threeMonthPlan: asStringArray(r.threeMonthPlan),
    sixMonthPlan: asStringArray(r.sixMonthPlan),
    twelveMonthPlan: asStringArray(r.twelveMonthPlan),
  }
}

function RoadmapSection({ title, items, tone, icon, action }: { title: string; items?: string[]; tone: string; icon: React.ReactNode; action?: (item: string) => string }) {
  if (!items?.length) return null
  return (
    <div className="card h-full p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg text-white [&>svg]:h-4 [&>svg]:w-4" style={{ background: tone }}>{icon}</span>
        <span className="font-display text-[15px] font-bold">{title}</span>
      </div>
      <Stagger className="flex flex-col gap-2">
        {items.map((item, i) => (
          <StaggerItem key={i}>
            <div className="flex gap-2.5 rounded-xl bg-canvas p-3 text-sm leading-relaxed">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: tone }}>{i + 1}</span>
              <span className="text-slate">{item}{action && <Link href={action(item)} className="mt-1.5 flex w-fit items-center gap-1 text-[12.5px] font-semibold text-brand-700 no-underline hover:underline">Plan and build this <ExternalLink className="h-3 w-3" /></Link>}</span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  )
}

export default async function RoadmapPage({ params }: { params: { pathwayId: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const { data: pathway, error } = await supabase
    .from('career_pathways')
    .select('*')
    .eq('id', params.pathwayId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (error || !pathway) notFound()

  const r = normalizeRoadmap(pathway.roadmap_json)

  const q = encodeURIComponent(pathway.title)
  const resources = [
    { name: 'LinkedIn Jobs', href: `https://www.linkedin.com/jobs/search/?keywords=${q}`, icon: <Search /> },
    { name: 'Indeed', href: `https://www.indeed.com/jobs?q=${q}`, icon: <Search /> },
    { name: 'Reed', href: `https://www.reed.co.uk/jobs?keywords=${q}`, icon: <Search /> },
    { name: 'Coursera', href: `https://www.coursera.org/search?query=${q}`, icon: <GraduationCap /> },
    { name: 'Udemy', href: `https://www.udemy.com/courses/search/?q=${q}`, icon: <GraduationCap /> },
    { name: 'FutureLearn', href: `https://www.futurelearn.com/search?q=${q}`, icon: <GraduationCap /> },
  ]
  const phases = [
    { label: 'First 3 months', items: r.threeMonthPlan, color: 'rgb(var(--yb-600))' },
    { label: 'Months 4 to 6', items: r.sixMonthPlan, color: 'rgb(var(--yb-sky))' },
    { label: 'Months 7 to 12', items: r.twelveMonthPlan, color: 'rgb(var(--yb-sky))' },
  ]

  return (
    <div className="page-shell-medium">
      <Link href="/pathways" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate no-underline hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" /> Back to pathways
      </Link>

      <Reveal>
        <div className="relative mb-6 overflow-clip rounded-3xl bg-ink-gradient p-6 text-white shadow-[0_24px_60px_-30px_rgb(var(--yb-ink)/.6)] sm:p-8">
          <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="min-w-0 max-w-[480px]">
              <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-200">Transition roadmap</div>
              <h1 className="mt-1.5 font-display text-[28px] font-extrabold leading-tight tracking-tight sm:text-[34px]">Becoming a {pathway.title}</h1>
              <div className="mt-4 flex flex-wrap gap-2 text-[12.5px]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15"><Clock className="h-3.5 w-3.5" /> {pathway.estimated_transition_time}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15"><Gauge className="h-3.5 w-3.5" /> {pathway.difficulty} effort</span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <RoadmapExportButton title={pathway.title} overlap={pathway.capability_overlap} time={pathway.estimated_transition_time} difficulty={pathway.difficulty} roadmap={r} />
                <Link href={`/cv-builder?pathwayId=${pathway.id}`}><Btn size="sm" variant="outline"><PenLine className="h-4 w-4" /> Build CV</Btn></Link>
              </div>
            </div>
            <ProgressRing value={pathway.capability_overlap} size={124} stroke={10} color="#FFFFFF" track="rgba(255,255,255,.22)" sublabel="you already have" light />
          </div>
        </div>
      </Reveal>

      <PageGuide
        id="roadmap"
        className="mb-6"
        title="Turning a pathway into a plan"
        encouragement="Progress beats perfection, one milestone at a time."
        steps={[
          { icon: <CheckCircle2 />, title: 'See what you already have', text: 'Your existing strengths are the head start. The gaps are the short list of things to build.' },
          { icon: <Zap />, title: 'Do your first 3 actions', text: 'Small, concrete steps you can start this week. They build momentum fast.' },
          { icon: <CalendarRange />, title: 'Follow the timeline', text: 'The 3, 6 and 12-month phases break the move into manageable stages.' },
          { icon: <ListChecks />, title: 'Tick off milestones', text: 'Each completed milestone raises your readiness score on the dashboard.' },
        ]}
      />

      {/* Strengths vs gaps */}
      <Stagger className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <StaggerItem>
          <div className="card h-full p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-[15px] font-bold">You already have</span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11.5px] font-bold text-emerald-700">{r.existingStrengths.length}</span>
            </div>
            {r.existingStrengths.map(s => (
              <div key={s} className="flex items-start gap-2.5 border-b border-line py-2.5 last:border-0">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
                <span className="text-sm">{s}</span>
              </div>
            ))}
          </div>
        </StaggerItem>
        <StaggerItem>
          <div className="card h-full p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-[15px] font-bold">Gaps to close</span>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11.5px] font-bold text-amber-700">{r.skillGaps.length}</span>
            </div>
            {r.skillGaps.map(g => (
              <div key={g} className="flex items-start gap-2.5 border-b border-line py-2.5 last:border-0">
                <CircleDashed className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
                <span className="text-sm">{g}</span>
              </div>
            ))}
          </div>
        </StaggerItem>
      </Stagger>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <RoadmapSection title="First 3 actions" items={r.firstThreeActions} tone="rgb(var(--yb-600))" icon={<Zap />} />
        <RoadmapSection title="Suggested learning" items={r.suggestedLearning} tone="rgb(var(--yb-sky))" icon={<GraduationCap />} />
        <RoadmapSection title="Portfolio evidence" items={r.portfolioEvidence} tone="rgb(var(--yb-sky))" icon={<Briefcase />}
          action={item => `/tools/portfolio-piece?${new URLSearchParams({ target: r.targetCareer || pathway.title, idea: item }).toString()}`} />
      </div>
      <AffiliateOffers placement="roadmap" careerId={careerForTitle(r.targetCareer || pathway.title)?.id} industry={careerForTitle(r.targetCareer || pathway.title)?.industry} categories={['course', 'certificate', 'tool']} text={[pathway.title, ...r.suggestedLearning].join(' ')} className="mb-6" />

      {/* Timeline */}
      <Reveal className="mb-6">
        <div className="card p-5 sm:p-6">
          <div className="mb-5 font-display text-[17px] font-bold">Your 12-month timeline</div>
          <div className="relative">
            <div className="absolute bottom-2 left-[15px] top-2 w-[2px] bg-gradient-to-b from-yb-600 via-yb-sky to-yb-sky opacity-30" />
            <Stagger className="flex flex-col gap-6">
              {phases.map(ph => (
                <StaggerItem key={ph.label}>
                  <div className="relative pl-11">
                    <span className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-white" style={{ background: ph.color }}>
                      <Flag className="h-3.5 w-3.5" />
                    </span>
                    <div className="text-[13px] font-bold uppercase tracking-[0.1em]" style={{ color: ph.color }}>{ph.label}</div>
                    <ul className="mt-2 space-y-1.5 pl-0">
                      {(ph.items ?? []).map((item, i) => (
                        <li key={i} className="list-none rounded-lg bg-canvas px-3 py-2 text-sm leading-relaxed text-slate">{item}</li>
                      ))}
                    </ul>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </Reveal>

      {/* Entry routes + job search terms */}
      {(r.entryRoutes.length > 0 || r.jobSearchTerms.length > 0) && (
        <Reveal className="mb-6">
          <div className="card p-5">
            {r.entryRoutes.length > 0 && (
              <div className="mb-5">
                <div className="mb-3 font-display text-[15px] font-bold">Entry routes</div>
                {r.entryRoutes.map((e, i) => (
                  <div key={i} className="flex gap-2.5 border-b border-line py-2.5 text-sm leading-relaxed text-slate last:border-0">
                    <DoorOpen className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-500" />{e}
                  </div>
                ))}
              </div>
            )}
            {r.jobSearchTerms.length > 0 && (
              <div>
                <div className="mb-3 font-display text-[15px] font-bold">Search terms to use</div>
                <div className="flex flex-wrap gap-2">
                  {r.jobSearchTerms.map(t => (
                    <a key={t} href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(t)}`} target="_blank" rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-sm text-ink no-underline transition-colors hover:border-brand-300 hover:text-brand-700">
                      <Search className="h-3.5 w-3.5 text-slate" />{t}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Reveal>
      )}

      <Reveal className="mb-6">
        <div className="card p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <span className="font-display text-[17px] font-bold">Your milestones</span>
            <LiveBadge label="Saves as you go" />
          </div>
          <MilestoneList pathwayId={pathway.id} roadmap={r} />
        </div>
      </Reveal>

      {/* Resources */}
      <Reveal>
        <div className="card p-5">
          <div className="mb-4 font-display text-[15px] font-bold">Search live jobs & courses</div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {resources.map(x => (
              <a key={x.name} href={x.href} target="_blank" rel="noreferrer"
                className="group flex items-center gap-2.5 rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink no-underline transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:bg-white">
                <span className="text-brand-500 [&>svg]:h-4 [&>svg]:w-4">{x.icon}</span>
                <span className="flex-1">{x.name}</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate opacity-0 transition-opacity group-hover:opacity-100" />
              </a>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/share"><Btn><Share2 className="h-4 w-4" /> Share this roadmap</Btn></Link>
        <Link href="/coach"><Btn variant="outline"><MessageCircle className="h-4 w-4" /> Ask the coach</Btn></Link>
        <Link href="/outcome"><Btn variant="outline"><Trophy className="h-4 w-4" /> Log my outcome</Btn></Link>
      </div>
    </div>
  )
}
