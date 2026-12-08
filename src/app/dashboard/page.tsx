
import { redirect } from 'next/navigation'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { createClient } from '@/lib/supabase-server'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Btn } from '@/components/ui/Btn'
import {
  computeReadiness,
  getReadinessBottleneck,
  getReadinessDelta,
} from '@/lib/readiness'
import TransitionReadiness from './TransitionReadiness'
import { FeatureTile } from '@/components/ui/FeatureTile'
import { LiveBadge, LiveDot, ProgressRing, Reveal, Stagger, StaggerItem } from '@/components/motion'
import { PageGuide } from '@/components/motion/PageGuide'
import { BadgeCheck, Dumbbell, KanbanSquare, LineChart, Mic, Search } from 'lucide-react'
import ThisWeek from './ThisWeek'
import { AssessmentCta } from '@/components/assessment/AssessmentCta'
import { ArrowRight, Brain, Check, Compass, FileText, MessageCircle, PenLine, RefreshCw, ScanSearch, Star, Target, Trophy, Upload, Users } from 'lucide-react'

const CareerVelocity = dynamic(() => import('./CareerVelocity'))
const WeeklyStepWidget = dynamic(() => import('./WeeklyStepWidget'))

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth')

  // Fetch all user data in parallel
  const [
    { data: userData },
    { data: cvData },
    { data: answersData },
    { data: reportData },
    { data: pathwaysData },
    { data: feedbackData },
    { data: shareData },
    { data: outcomeData },
    { data: allMilestones },
    { data: readinessSnapshots },
  ] = await Promise.all([
    supabase.from('users').select('name, email').eq('id', user.id).single(),
    supabase.from('cv_uploads').select('id, file_name, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('questionnaire_answers').select('question_key').eq('user_id', user.id),
    supabase.from('capability_reports').select('id, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('career_pathways').select('id, title, capability_overlap').eq('user_id', user.id).order('capability_overlap', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('feedback').select('id').eq('user_id', user.id).limit(1).maybeSingle(),
    supabase.from('share_links').select('id').eq('user_id', user.id).limit(1).maybeSingle(),
    supabase.from('outcomes').select('made_the_move').eq('user_id', user.id).maybeSingle(),
    supabase.from('milestones').select('completed, pathway_id').eq('user_id', user.id),
    supabase.from('readiness_snapshots').select('score, created_at').eq('user_id', user.id).order('created_at', { ascending: true }),
  ])

  const name = userData?.name || user.email?.split('@')[0] || 'there'
  const answerCount = answersData?.length ?? 0
  const totalQuestions = 28
  const questionnaireComplete = answerCount >= 20 // reasonable threshold

  const steps = [
    { label: 'CV Uploaded', done: !!cvData, href: '/cv-upload' },
    { label: 'Questionnaire', done: questionnaireComplete, href: '/questionnaire' },
    { label: 'Profile Generated', done: !!reportData, href: reportData ? '/profile' : '/generating' },
    { label: 'Feedback Given', done: !!feedbackData, href: '/feedback' },
    { label: 'Profile Shared', done: !!shareData, href: '/share' },
    { label: 'Outcome Logged', done: !!outcomeData, href: '/outcome' },
  ]
  const completedSteps = steps.filter(s => s.done).length
  const completionPct = Math.round((completedSteps / steps.length) * 100)

  const pathwayMilestones = pathwaysData?.id
    ? (allMilestones ?? []).filter(m => m.pathway_id === pathwaysData.id)
    : []
  const milestonesCompleted = pathwayMilestones.filter(m => m.completed).length
  const milestonesTotal = pathwayMilestones.length

  let readinessWidget: {
    score: number
    components: ReturnType<typeof computeReadiness>['components']
    delta: number | null
    bottleneckLabel: string
    bottleneckHref: string
  } | null = null

  if (reportData) {
    const readiness = computeReadiness({
      capabilityOverlap: pathwaysData?.capability_overlap ?? 0,
      milestonesCompleted,
      milestonesTotal,
      hasCv: !!cvData,
      questionnaireDone: questionnaireComplete,
      feedbackGiven: !!feedbackData,
    })

    const snapshots = readinessSnapshots ?? []
    const latestSnapshot = snapshots[snapshots.length - 1]
    if (!latestSnapshot || latestSnapshot.score !== readiness.score) {
      await supabase.from('readiness_snapshots').insert({
        user_id: user.id,
        score: readiness.score,
        components_json: readiness.components,
      })
    }

    const delta = getReadinessDelta(snapshots, readiness.score)
    const bottleneck = getReadinessBottleneck(
      readiness.components,
      pathwaysData?.id,
      { cv: !cvData, questionnaire: !questionnaireComplete, feedback: !feedbackData },
    )

    readinessWidget = {
      score: readiness.score,
      components: readiness.components,
      delta,
      bottleneckLabel: bottleneck.label,
      bottleneckHref: bottleneck.href,
    }
  }

  const firstName = name.split(' ')[0]
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const nextStep = steps.find(s => !s.done)

  return (
    <div className="page-shell">
      {/* Hero header */}
      <Reveal>
        <div className="relative mb-6 overflow-clip rounded-3xl bg-ink-gradient p-6 text-white shadow-[0_24px_60px_-30px_rgba(10,34,87,.6)] sm:p-8">
          <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="min-w-0 max-w-[520px]">
              <div className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-200">
                <LiveDot color="#5CC4FF" /> Your Youbility space
              </div>
              <h1 className="mt-2 font-display text-[28px] font-extrabold leading-tight tracking-tight sm:text-[34px]">
                {greeting}, {firstName} 👋
              </h1>
              <p className="mt-2 text-[15px] leading-relaxed text-white/70">
                {reportData
                  ? 'Your capability profile is ready. Keep the momentum, explore pathways, sharpen your CV, or take this week’s step.'
                  : 'You’re a few steps away from seeing what you’re really capable of. Let’s keep going.'}
              </p>
              {nextStep && (
                <Link href={nextStep.href} data-tour="next-step" className="group mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[14px] font-semibold text-brand-700 no-underline shadow-lg transition-transform hover:-translate-y-0.5">
                  Next up: {nextStep.label}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}
            </div>
            <ProgressRing value={completionPct} size={124} stroke={10} color="#FFFFFF" track="rgba(255,255,255,.22)" sublabel="complete" light />
          </div>
        </div>
      </Reveal>

      <PageGuide
        id="dashboard"
        className="mb-6"
        title="Your home base for the whole journey"
        encouragement="Small steps, every week, add up fast."
        steps={[
          { icon: <Upload />, title: 'Add your CV and answers', text: 'Upload your CV and complete the questionnaire. This gives Youbility the evidence it needs to see your real abilities.' },
          { icon: <Brain />, title: 'Generate your profile', text: 'We map your core capabilities, hidden strengths and the career pathways they open up.' },
          { icon: <Target />, title: 'Take this week’s step', text: 'Each week you get one small, practical action. Tick it off and watch your readiness score climb.' },
          { icon: <FileText />, title: 'Sharpen your CV', text: 'Use the CV analyzer and builder to produce a polished, pathway-tailored CV you can download.' },
        ]}
      />

      {/* Weekly step widget — primary CTA, above profile completion */}
      <WeeklyStepWidget />

      <AssessmentCta />
      <ThisWeek />

      {/* Journey tracker */}
      <Reveal>
        <div data-tour="journey">
        <Card className="mb-5 !p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-display text-[15px] font-bold">Your journey</span>
            <span className="text-[13px] font-semibold text-brand-600">{completedSteps} of {steps.length} steps · {completionPct}%</span>
          </div>
          <ProgressBar value={completionPct} />
          <Stagger className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {steps.map((s, i) => {
              const isNext = s === nextStep
              return (
                <StaggerItem key={s.label}>
                  <Link
                    href={s.href}
                    className={`group relative flex h-full flex-col gap-2 rounded-xl border p-3 no-underline transition-all hover:-translate-y-0.5 ${s.done ? 'border-brand-100 bg-brand-50/60' : isNext ? 'border-brand-300 bg-white shadow-glow' : 'border-line bg-canvas'}`}
                  >
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-bold ${s.done ? 'bg-brand-600 text-white' : isNext ? 'bg-white text-brand-600 ring-2 ring-brand-500' : 'bg-white text-slate ring-1 ring-line'}`}>
                      {s.done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
                    </span>
                    <span className={`text-[12.5px] font-semibold leading-tight ${s.done ? 'text-brand-800' : 'text-ink'}`}>{s.label}</span>
                    {isNext && <span className="text-[11px] font-semibold text-brand-600">Up next →</span>}
                  </Link>
                </StaggerItem>
              )
            })}
          </Stagger>
        </Card>
        </div>
      </Reveal>

      {/* Career velocity + readiness widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        <CareerVelocity />
        {readinessWidget && (
          <TransitionReadiness
            score={readinessWidget.score}
            components={readinessWidget.components}
            delta={readinessWidget.delta}
            bottleneckLabel={readinessWidget.bottleneckLabel}
            bottleneckHref={readinessWidget.bottleneckHref}
          />
        )}
      </div>

      {/* Tools */}
      <Reveal>
        <div className="mb-3 mt-8 flex items-center justify-between">
          <h2 data-tour="toolkit" className="font-display text-[18px] font-bold text-ink">Your toolkit</h2>
          <Link href="/tools" className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-brand-600 no-underline hover:underline">All 40+ tools <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </Reveal>
      <Stagger className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" >
        <StaggerItem>
          <FeatureTile href="/tools/credential-bridge" icon={<BadgeCheck />} tone="#0050D6" title="Credential Bridge" text="Missing a qualification? See if it’s really required, and how to qualify without it." cta="Build my bridge" badge={<span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">Popular</span>} />
        </StaggerItem>
        <StaggerItem>
          <FeatureTile href="/jobs" icon={<Search />} tone="#0A8FE8" title="Live job matches" text="Real openings for your pathways, ranked by how well you fit." cta="Find jobs" badge={<LiveBadge />} />
        </StaggerItem>
        <StaggerItem>
          <FeatureTile href="/tracker" icon={<KanbanSquare />} tone="#0061F9" title="Application tracker" text="Every application, follow-up and interview on one board." cta="Open tracker" />
        </StaggerItem>
        <StaggerItem>
          <FeatureTile href="/practice" icon={<Dumbbell />} tone="#05A8F0" title="Try the job" text="Realistic work simulations with scored feedback, pass one to earn a badge." cta="Start practising" />
        </StaggerItem>
        <StaggerItem>
          <FeatureTile href="/interview" icon={<Mic />} tone="#1A7CFA" title="Interview practice" text="Answer real questions out loud and get instant feedback." cta="Practise now" />
        </StaggerItem>
        <StaggerItem>
          <FeatureTile href="/momentum" icon={<LineChart />} tone="#0050D6" title="Momentum" text="Your streak, applications and progress over time." cta="See progress" />
        </StaggerItem>
      </Stagger>
      <Stagger className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StaggerItem>
          <FeatureTile
            href="/profile"
            icon={<Brain />}
            title="Capability profile"
            text={reportData ? '6 core capabilities · 4 hidden strengths · work-style summary' : 'Not generated yet, finish your CV and questionnaire first.'}
            cta={reportData ? 'View profile' : 'Generate now'}
          />
        </StaggerItem>
        <StaggerItem>
          <FeatureTile
            href={reportData ? '/pathways' : '/generating'}
            icon={<Compass />}
            tone="#0A8FE8"
            title="Career pathways"
            text={pathwaysData ? `Top match: ${pathwaysData.title}` : 'Complete your profile to unlock your pathways.'}
            cta={pathwaysData ? 'Explore pathways' : 'Unlock pathways'}
            badge={pathwaysData ? <span className="rounded-full bg-sky-light px-2 py-0.5 text-[11.5px] font-bold text-sky">{pathwaysData.capability_overlap}% match</span> : undefined}
          />
        </StaggerItem>
        <StaggerItem>
          <FeatureTile
            href="/coach"
            icon={<MessageCircle />}
            tone="#0A84F0"
            title="Career coach"
            text="Ask anything, answers are personalised to your profile and target pathway."
            cta="Talk to your coach"
            badge={<LiveBadge label="Online" />}
          />
        </StaggerItem>
        {cvData && (
          <StaggerItem>
            <FeatureTile
              href={reportData && pathwaysData ? `/cv-review?reanalyze=1&pathwayId=${pathwaysData.id}` : '/cv-review'}
              icon={<ScanSearch />}
              tone="#0070E0"
              title="CV analyzer"
              text={reportData && pathwaysData
                ? `ATS audit and career-change diagnostics, reviewed against your ${pathwaysData.title} pathway.`
                : 'ATS audit, bullet-craft review and career-change diagnostics, section by section.'}
              cta={reportData && pathwaysData ? 'Re-analyse CV' : 'Open analyzer'}
            />
          </StaggerItem>
        )}
        {reportData && pathwaysData && (
          <StaggerItem>
            <FeatureTile
              href={`/cv-builder?pathwayId=${pathwaysData.id}`}
              icon={<PenLine />}
              tone="#0050D6"
              title={`CV builder for ${pathwaysData.title}`}
              text="A polished, ATS-safe CV and cover letter, download as PDF or Word."
              cta="Open CV builder"
            />
          </StaggerItem>
        )}
        <StaggerItem>
          <FeatureTile
            href="/transitions"
            icon={<Users />}
            tone="#05B4F0"
            title="Transition stories"
            text="See real moves people have made, with timelines and what worked."
            cta="Browse stories"
          />
        </StaggerItem>
      </Stagger>

      {/* Outcome prompt — shown only when they have a profile and haven't logged yet */}
      {reportData && !outcomeData && (
        <Reveal>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-100 bg-gradient-to-r from-brand-50 to-sky-light p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card"><Trophy className="h-5 w-5" /></span>
              <div>
                <div className="font-display font-bold text-ink">Made the move?</div>
                <p className="mt-0.5 text-sm leading-relaxed text-slate">
                  Log how your transition is going, your story helps the next person see what’s possible.
                </p>
              </div>
            </div>
            <Link href="/outcome" className="no-underline">
              <Btn size="sm">Log outcome</Btn>
            </Link>
          </div>
        </Reveal>
      )}

      {/* Quick actions */}
      <Card className="!p-5">
        <div className="mb-4 font-display text-sm font-bold">Quick actions</div>
        <div className="flex flex-wrap gap-2">
          <Link href="/cv-upload"><Btn variant="outline" size="sm"><Upload className="h-3.5 w-3.5" />{cvData ? 'Update CV' : 'Upload CV'}</Btn></Link>
          {cvData && <Link href="/cv-review"><Btn variant="outline" size="sm"><ScanSearch className="h-3.5 w-3.5" />CV analyzer</Btn></Link>}
          <Link href="/questionnaire"><Btn variant="outline" size="sm"><PenLine className="h-3.5 w-3.5" />{questionnaireComplete ? 'Edit answers' : 'Start questionnaire'}</Btn></Link>
          {reportData && <Link href="/generating"><Btn variant="outline" size="sm"><RefreshCw className="h-3.5 w-3.5" />Regenerate profile</Btn></Link>}
          {reportData && !feedbackData && <Link href="/feedback"><Btn variant="outline" size="sm"><Star className="h-3.5 w-3.5" />Give feedback</Btn></Link>}
        </div>
      </Card>
    </div>
  )
}
