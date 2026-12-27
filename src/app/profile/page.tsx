
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import { Card } from '@/components/ui/Card'
import { Btn } from '@/components/ui/Btn'
import type { CoreCapability, HiddenStrength } from '@/types'
import { getSimilarTransitions, parseQuestionnaireRole } from '@/lib/transitions'
import SimilarTransitions from '@/components/transitions/SimilarTransitions'
import ProfileExportButton from '@/components/export/ProfileExportButton'
import { AnimatedBar, CountUp, Reveal, Stagger, StaggerItem } from '@/components/motion'
import { PageGuide } from '@/components/motion/PageGuide'
import { ProfileCharacter } from '@/components/personality/ProfileCharacter'
import { CapabilityProof, EvidenceProvider, EvidenceSummary } from '@/components/evidence/Evidence'
import { ArrowRight, Brain, Compass, Eye, Quote, RefreshCw, Share2, Sparkles, Workflow } from 'lucide-react'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

export default async function ProfilePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  const [
    { data: userData },
    { data: report },
    { data: roleAnswer },
    { data: pathwayRows },
  ] = await Promise.all([
    supabase.from('users').select('name, email').eq('id', user.id).single(),
    supabase.from('capability_reports').select('*').eq('user_id', user.id)
      .order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('questionnaire_answers').select('answer_value')
      .eq('user_id', user.id).eq('question_key', 'role').maybeSingle(),
    supabase.from('career_pathways').select('title, capability_overlap, match_reason, estimated_transition_time, difficulty')
      .eq('user_id', user.id).order('capability_overlap', { ascending: false }),
  ])

  if (!report) redirect('/generating')

  const userRole = parseQuestionnaireRole(roleAnswer?.answer_value)
  const similarTransitions = userRole
    ? await getSimilarTransitions(userRole, 3)
    : []

  const capabilities: CoreCapability[] = report.core_capabilities_json || []
  const hiddenStrengths: HiddenStrength[] = report.hidden_strengths_json || []
  const name = userData?.name || user.email?.split('@')[0] || 'You'

  const exportData = {
    name,
    generatedAt: report.created_at,
    summary: report.summary,
    capabilities,
    hiddenStrengths,
    workStyle: report.work_style_summary,
    cvUndersells: report.cv_underrepresentation_summary,
    pathways: (pathwayRows ?? []).map(p => ({
      title: p.title,
      overlap: p.capability_overlap,
      reason: p.match_reason,
      time: p.estimated_transition_time,
      difficulty: p.difficulty,
    })),
  }
  const topPathways = (pathwayRows ?? []).slice(0, 3)

  return (
    <div className="page-shell-medium">
      {/* Header */}
      <Reveal>
        <div className="relative mb-6 overflow-clip rounded-3xl bg-ink-gradient p-6 text-white shadow-[0_24px_60px_-30px_rgb(var(--yb-ink)/.6)] sm:p-8">
          <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="relative flex flex-col-reverse gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-200">Capability profile</div>
                <h1 className="mt-1.5 font-display text-[30px] font-extrabold tracking-tight sm:text-[36px]">{name}</h1>
                <p className="mt-1 text-[13.5px] text-white/60">Generated {new Date(report.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ProfileExportButton data={exportData} />
                <Link href="/share"><Btn variant="outline" size="sm"><Share2 className="h-4 w-4" /> Share</Btn></Link>
              </div>
            </div>
            <p className="mt-6 max-w-[620px] text-[16.5px] leading-relaxed text-white/90">{report.summary}</p>
            <div className="mt-6 grid grid-cols-3 gap-3 sm:max-w-[460px]">
              {[
                { n: capabilities.length, l: 'core capabilities' },
                { n: hiddenStrengths.length, l: 'hidden strengths' },
                { n: pathwayRows?.length ?? 0, l: 'pathways found' },
              ].map(x => (
                <div key={x.l} className="rounded-2xl bg-white/[0.08] px-3 py-3 ring-1 ring-white/10">
                  <div className="font-display text-[26px] font-extrabold leading-none"><CountUp value={x.n} /></div>
                  <div className="mt-1 text-[11.5px] text-white/60">{x.l}</div>
                </div>
              ))}
            </div>
          </div>
          {PERSONALITY_TYPES_ENABLED && <div className="mx-auto flex-shrink-0 sm:mx-0"><ProfileCharacter /></div>}
          </div>
        </div>
      </Reveal>

      <PageGuide
        id="profile"
        className="mb-6"
        title="Reading your capability profile"
        encouragement="This is evidence, not a verdict, you’re more than this page."
        steps={[
          { icon: <Brain />, title: 'Start with your core capabilities', text: 'These are the abilities your experience proves, each one comes with the evidence we found.' },
          { icon: <Sparkles />, title: 'Look for your hidden strengths', text: 'Things your CV undersells that most hiring systems would miss. These are often your edge.' },
          { icon: <Compass />, title: 'Explore your pathways', text: 'See which roles your abilities already overlap with, and what it would take to get there.' },
          { icon: <Share2 />, title: 'Validate and share', text: 'Ask a mentor or colleague to confirm what rings true. Download a PDF to keep or send.' },
        ]}
      />

      <EvidenceProvider>
      {capabilities.length > 0 && <EvidenceSummary capabilities={capabilities.map(c => c.title)} />}
      {/* Core capabilities */}
      {capabilities.length > 0 && (
        <section className="mb-8">
          <Reveal className="mb-4 flex items-end justify-between">
            <div>
              <div className="eyebrow">What you can do</div>
              <h2 className="mt-1 font-display text-[20px] font-bold">Core capabilities</h2>
            </div>
          </Reveal>
          <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {capabilities.map((c, i) => (
              <StaggerItem key={c.title}>
                <div className="card card-hover h-full p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-50 font-display text-[14px] font-extrabold text-brand-600 ring-1 ring-brand-100">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display text-[15.5px] font-bold text-ink">{c.title}</div>
                      <div className="mt-1.5 text-sm leading-relaxed text-slate">{c.explanation}</div>
                    </div>
                  </div>
                  {c.evidence && (
                    <div className="mt-4 flex gap-2 rounded-xl bg-brand-50/70 px-3 py-2.5 text-[12.5px] leading-relaxed text-brand-800">
                      <Quote className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-brand-500" />
                      <span>{c.evidence}</span>
                    </div>
                  )}
                  <CapabilityProof capability={c.title} />
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      </EvidenceProvider>

      {/* Hidden strengths */}
      {hiddenStrengths.length > 0 && (
        <section className="mb-8">
          <Reveal className="mb-4">
            <div className="eyebrow text-sky">What your CV misses</div>
            <h2 className="mt-1 font-display text-[20px] font-bold">Hidden strengths</h2>
            <p className="mt-1 text-sm text-slate">Capabilities your CV may underrepresent, and that traditional recruitment systems are likely to miss.</p>
          </Reveal>
          <Stagger className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {hiddenStrengths.map((h) => (
              <StaggerItem key={h.title}>
                <div className="relative h-full overflow-hidden rounded-2xl border border-yb-100 bg-gradient-to-br from-sky-light to-white p-5">
                  <Sparkles className="absolute right-4 top-4 h-4 w-4 text-sky/40" />
                  <div className="font-display text-[15px] font-bold text-ink">{h.title}</div>
                  <div className="mt-1.5 text-sm leading-relaxed text-slate">{h.explanation}</div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      {/* Pathways teaser */}
      {topPathways.length > 0 && (
        <Reveal className="mb-8">
          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <div className="eyebrow">Where this could take you</div>
                <h2 className="mt-1 font-display text-[18px] font-bold">Top pathway matches</h2>
              </div>
              <Link href="/pathways" className="text-[13.5px] font-semibold text-brand-600 no-underline hover:underline">See all →</Link>
            </div>
            <div className="space-y-3.5">
              {topPathways.map((p, i) => (
                <div key={p.title}>
                  <div className="mb-1.5 flex justify-between text-[14px]">
                    <span className="font-semibold text-ink">{p.title}</span>
                    <span className="font-bold tabular-nums text-brand-600"><CountUp value={p.capability_overlap} suffix="%" /></span>
                  </div>
                  <AnimatedBar value={p.capability_overlap} delay={i * 0.12} color={i === 0 ? 'linear-gradient(90deg,rgb(var(--yb-500)),rgb(var(--yb-700)))' : 'rgb(var(--yb-sky))'} />
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      )}

      <SimilarTransitions
        transitions={similarTransitions}
        userRole={userRole}
        variant="profile"
      />

      {/* Work style + CV underrep */}
      <Stagger className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {report.work_style_summary && (
          <StaggerItem>
            <Card className="h-full">
              <div className="mb-3 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Workflow className="h-4 w-4" /></span><span className="font-display font-bold">Your work style</span></div>
              <p className="text-sm text-slate leading-relaxed">{report.work_style_summary}</p>
            </Card>
          </StaggerItem>
        )}
        {report.cv_underrepresentation_summary && (
          <StaggerItem>
            <Card className="h-full">
              <div className="mb-3 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><Eye className="h-4 w-4" /></span><span className="font-display font-bold">What your CV undersells</span></div>
              <p className="text-sm text-slate leading-relaxed">{report.cv_underrepresentation_summary}</p>
            </Card>
          </StaggerItem>
        )}
      </Stagger>

      <div className="flex gap-3 flex-wrap">
        <Link href="/pathways"><Btn>Explore career pathways <ArrowRight className="h-4 w-4" /></Btn></Link>
        <Link href="/feedback"><Btn variant="outline">Give feedback</Btn></Link>
        <Link href="/share"><Btn variant="outline">Share with a mentor</Btn></Link>
        <Link href="/generating"><Btn variant="ghost"><RefreshCw className="h-4 w-4" /> Regenerate</Btn></Link>
      </div>
    </div>
  )
}
