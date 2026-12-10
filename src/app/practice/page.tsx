'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, CheckCircle2, Clock, Dumbbell, Lightbulb, Play, RefreshCw, Target, Timer, TrendingUp, Zap } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { PageGuide } from '@/components/motion/PageGuide'
import { AnimatedBar, ProgressRing } from '@/components/motion'
import { AiWorking } from '@/components/motion/AiWorking'
import { celebrate } from '@/components/motion/celebrate'
import { callAi } from '@/lib/ai-client'
import { useItems } from '@/lib/use-items'
import { useUserBasics } from '@/lib/use-user-basics'
import { issueBadge, type Badge } from '@/lib/badges'
import type { PracticeRecord } from '@/lib/records'

interface SimTask { title: string; scenario: string; brief: string; capability: string; rubric: string[]; timeMinutes: number }
interface Grade { score: number; verdict: string; strengths: string[]; improve: string[]; modelAnswer: string; rubricScores: { criterion: string; score: number }[] }
interface Drill { capability: string; questions: { q: string; hint: string }[] }

const PASS = 70

function GradeView({ g, badge }: { g: Grade; badge?: Badge | null }) {
  const [showModel, setShowModel] = useState(false)
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card mt-4 p-5">
      <div className="flex flex-wrap items-center gap-5">
        <ProgressRing value={g.score} size={100} color={g.score >= PASS ? '#16A34A' : 'rgb(var(--yb-600))'} sublabel="score" />
        <div className="min-w-0 flex-1">
          <div className="font-display text-[17px] font-bold">{g.verdict}</div>
          {badge && (
            <Link href={badge.local ? '/badges' : `/badge/${badge.id}`} className="mt-2 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-3 py-1 text-[13px] font-bold text-white no-underline shadow">
              <Award className="h-4 w-4" /> Badge earned: {badge.capability}
            </Link>
          )}
        </div>
      </div>
      {g.rubricScores.length > 0 && (
        <div className="mt-4 space-y-2.5">
          {g.rubricScores.map((r, i) => (
            <div key={r.criterion}><div className="mb-1 flex justify-between text-[13px]"><span>{r.criterion}</span><b>{r.score}</b></div><AnimatedBar value={r.score} height={6} delay={i * 0.08} /></div>
          ))}
        </div>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-emerald-50 p-3.5"><div className="mb-1 text-[12px] font-bold uppercase text-emerald-700">What worked</div>{g.strengths.map(s => <p key={s} className="m-0 text-[13.5px]">✓ {s}</p>)}</div>
        <div className="rounded-xl bg-amber-50 p-3.5"><div className="mb-1 text-[12px] font-bold uppercase text-amber-700">To improve</div>{g.improve.map(s => <p key={s} className="m-0 text-[13.5px]">→ {s}</p>)}</div>
      </div>
      {g.modelAnswer && (
        <div className="mt-3">
          <Btn size="sm" variant="ghost" onClick={() => setShowModel(m => !m)}><Lightbulb className="h-4 w-4" /> {showModel ? 'Hide' : 'Show'} a strong example answer</Btn>
          <AnimatePresence>{showModel && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-2 overflow-hidden whitespace-pre-line rounded-xl bg-canvas p-3.5 text-[13.5px]">{g.modelAnswer}</motion.p>}</AnimatePresence>
        </div>
      )}
    </motion.div>
  )
}

export default function PracticePage() {
  const basics = useUserBasics()
  const records = useItems<PracticeRecord>('practice')
  const [tab, setTab] = useState<'sim' | 'drill'>('sim')
  const [pathway, setPathway] = useState('')
  const [focus, setFocus] = useState('')
  const [sim, setSim] = useState<SimTask | null>(null)
  const [answer, setAnswer] = useState('')
  const [grade, setGrade] = useState<Grade | null>(null)
  const [badge, setBadge] = useState<Badge | null>(null)
  const [drill, setDrill] = useState<Drill | null>(null)
  const [drillAnswers, setDrillAnswers] = useState<string[]>([])
  const [loading, setLoading] = useState('')
  const [error, setError] = useState('')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())

  useEffect(() => { if (basics.topPathway && !pathway) setPathway(basics.topPathway) }, [basics.topPathway]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!startedAt) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [startedAt])

  const gaps = basics.pathways.find(p => p.title === pathway)?.missing || basics.pathways[0]?.missing || []
  const today = new Date().toISOString().slice(0, 10)
  const drilledToday = records.items.some(r => r.data.kind === 'drill' && r.data.date === today)

  const wrap = async (key: string, fn: () => Promise<void>) => {
    setLoading(key); setError('')
    try { await fn() } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong') } finally { setLoading('') }
  }

  const newSim = () => wrap('sim', async () => {
    const { data } = await callAi<SimTask>('sim-task', { pathway, focus })
    setSim(data); setAnswer(''); setGrade(null); setBadge(null); setStartedAt(Date.now())
  })
  const submitSim = () => wrap('grade', async () => {
    if (!sim) return
    const { data } = await callAi<Grade>('grade', { task: `${sim.scenario}\n\n${sim.brief}`, rubric: sim.rubric.join('; '), answer })
    setGrade(data); setStartedAt(null)
    await records.add({ capability: sim.capability, kind: 'simulation', score: data.score, date: today, title: sim.title })
    if (data.score >= PASS) {
      const b = await issueBadge({ holder_name: basics.name, capability: sim.capability, pathway, score: data.score, evidence: { title: sim.title, task: sim.brief, answerExcerpt: answer.slice(0, 600) } })
      setBadge(b)
      celebrate(null, 70)
    }
  })
  const newDrill = (capability: string) => wrap('drill', async () => {
    const { data } = await callAi<Drill>('drill', { capability, pathway })
    setDrill(data); setDrillAnswers(data.questions.map(() => '')); setGrade(null)
  })
  const submitDrill = () => wrap('dgrade', async () => {
    if (!drill) return
    const task = drill.questions.map((q, i) => `Q${i + 1}: ${q.q}`).join('\n')
    const ans = drill.questions.map((q, i) => `A${i + 1}: ${drillAnswers[i] || '(no answer)'}`).join('\n')
    const { data } = await callAi<Grade>('grade', { task, rubric: `Builds ${drill.capability}; specific; practical`, answer: ans })
    setGrade(data)
    await records.add({ capability: drill.capability, kind: 'drill', score: data.score, date: today })
    celebrate(null, 20)
  })

  const elapsed = startedAt ? Math.floor((now - startedAt) / 1000) : 0
  const recent = records.items.slice(0, 8)

  return (
    <div className="page-shell">
      <PageHeader eyebrow={<><Dumbbell className="h-3.5 w-3.5" /> Practise & master</>} title="Try the job before you get it" subtitle="Realistic work simulations with scored feedback, and 5-minute daily drills on your gaps. Score 70+ on a simulation to earn a verifiable badge." className="!mb-6" />
      <PageGuide
        id="practice"
        className="mb-6"
        title="Practising your target job"
        encouragement="Every attempt makes the real thing easier."
        steps={[
          { icon: <Play />, title: 'Start a simulation', text: 'We create a realistic task from your target job, like a real day at work.' },
          { icon: <Timer />, title: 'Write your answer', text: 'Take about 20 to 30 minutes. There’s a timer, but no pressure.' },
          { icon: <Target />, title: 'Get scored feedback', text: 'See your score, what worked, what to improve, and a strong example answer.' },
          { icon: <Award />, title: 'Earn a badge', text: 'Score 70 or more to earn a badge with a public link you can share with employers.' },
        ]}
      />

      <div className="mb-5 inline-flex rounded-xl bg-white p-1 shadow-card ring-1 ring-line">
        {([['sim', 'Simulations', Play], ['drill', 'Daily drill', Zap]] as const).map(([id, label, I]) => (
          <button key={id} type="button" onClick={() => { setTab(id); setGrade(null) }} className={clsx('relative flex items-center gap-1.5 rounded-lg border-none px-4 py-2 text-[14px] font-semibold cursor-pointer', tab === id ? 'text-white' : 'bg-transparent text-slate')}>
            {tab === id && <motion.span layoutId="practice-tab" className="absolute inset-0 rounded-lg bg-brand-gradient" />}
            <span className="relative flex items-center gap-1.5"><I className="h-4 w-4" />{label}{id === 'drill' && drilledToday && <CheckCircle2 className="h-3.5 w-3.5" />}</span>
          </button>
        ))}
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {tab === 'sim' && (
        <div>
          <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto]" data-tour="practice-start">
            <Input value={pathway} onChange={e => setPathway(e.target.value)} placeholder="Target role" />
            <Input value={focus} onChange={e => setFocus(e.target.value)} placeholder="Focus skill (optional)" />
            <Btn onClick={newSim} loading={loading === 'sim'}>{loading !== 'sim' && <Play className="h-4 w-4" />} {sim ? 'New simulation' : 'Start simulation'}</Btn>
          </div>
          {loading === 'sim' && <div className="card py-8 text-center"><AiWorking size={110} /><p className="mt-3 text-sm text-slate">Designing a realistic task…</p></div>}
          {sim && loading !== 'sim' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
              <div className="bg-ink-gradient p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-display text-[19px] font-bold">{sim.title}</div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[12.5px] font-semibold tabular-nums"><Clock className="h-3.5 w-3.5" />{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')} / ~{sim.timeMinutes} min</span>
                </div>
                <div className="mt-1 text-[13px] text-white/80">Tests: {sim.capability}</div>
              </div>
              <div className="p-5">
                <p className="text-[14.5px] leading-relaxed">{sim.scenario}</p>
                <div className="mt-3 rounded-xl bg-brand-50 p-3.5 text-[14px]"><b className="text-brand-800">Your task:</b> {sim.brief}</div>
                <div className="mt-3 flex flex-wrap gap-1.5">{sim.rubric.map(r => <span key={r} className="rounded-full bg-canvas px-2.5 py-1 text-[12px] text-slate ring-1 ring-line">{r}</span>)}</div>
                <Textarea className="mt-4 min-h-[220px]" value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Write your answer here, as you would at work…" />
                <div className="mt-3 flex items-center gap-3">
                  <Btn onClick={submitSim} loading={loading === 'grade'} disabled={answer.trim().length < 40}>Submit for feedback</Btn>
                  <span className="text-[12px] text-slate">{answer.trim().split(/\s+/).filter(Boolean).length} words</span>
                </div>
              </div>
            </motion.div>
          )}
          {grade && tab === 'sim' && <GradeView g={grade} badge={badge} />}
        </div>
      )}

      {tab === 'drill' && (
        <div>
          <div className="card mb-4 p-5">
            <div className="mb-2 font-display text-[16px] font-bold">{drilledToday ? 'Today’s drill done, want another?' : 'Pick a skill to practise for 5 minutes'}</div>
            <div className="flex flex-wrap gap-2">
              {(gaps.length ? gaps : ['Communication', 'Problem solving', 'Stakeholder management']).slice(0, 6).map(g => (
                <Btn key={g} size="sm" variant="outline" onClick={() => newDrill(g)} loading={loading === 'drill'}>{g}</Btn>
              ))}
            </div>
          </div>
          {loading === 'drill' && <div className="card py-8 text-center"><AiWorking size={100} /></div>}
          {drill && loading !== 'drill' && (
            <div className="card p-5">
              <div className="mb-3 font-display text-[17px] font-bold">Drill: {drill.capability}</div>
              {drill.questions.map((q, i) => (
                <div key={i} className="mb-4">
                  <div className="text-[14.5px] font-semibold">{i + 1}. {q.q}</div>
                  <div className="mb-1.5 text-[12.5px] text-slate">Hint: {q.hint}</div>
                  <Textarea value={drillAnswers[i] || ''} onChange={e => setDrillAnswers(a => a.map((x, j) => (j === i ? e.target.value : x)))} className="min-h-[80px]" />
                </div>
              ))}
              <Btn onClick={submitDrill} loading={loading === 'dgrade'}>Check my answers</Btn>
            </div>
          )}
          {grade && tab === 'drill' && <GradeView g={grade} />}
        </div>
      )}

      {recent.length > 0 && (
        <div className="card mt-8 p-5">
          <div className="mb-3 flex items-center justify-between"><span className="font-display text-[16px] font-bold">Recent practice</span><Link href="/badges" className="text-[13px] font-semibold text-brand-600">My badges →</Link></div>
          <div className="space-y-2">
            {recent.map(r => (
              <div key={r.id} className="flex items-center gap-3 text-[13.5px]">
                <span className={clsx('flex h-7 w-7 items-center justify-center rounded-lg text-white', r.data.kind === 'simulation' ? 'bg-brand-600' : 'bg-sky')}>{r.data.kind === 'simulation' ? <Play className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />}</span>
                <span className="flex-1 truncate">{r.data.title || r.data.capability}</span>
                <span className="w-24"><AnimatedBar value={r.data.score} height={5} /></span>
                <b className="w-8 text-right">{r.data.score}</b>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[12.5px] text-slate"><TrendingUp className="h-3.5 w-3.5" /> Keep practising, scores usually climb within 3 to 4 attempts. <RefreshCw className="ml-1 h-3 w-3" /></div>
        </div>
      )}
    </div>
  )
}
