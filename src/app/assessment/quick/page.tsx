'use client'
// The quick assessment: about 10 minutes, all taps, no typing. A condensed version of every
// part of the full assessment (16-type personality, Big Five, People Style, Enneagram, Interest Code,
// values, working style, strengths and practical needs), using the same questions and the
// same scoring. Answers go into the same store as the full assessment and the daily
// questions, so nothing is ever asked twice and every answer keeps sharpening the results.
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Clock, Hand, Info, Mail, Sparkles, Zap } from 'lucide-react'
import { clsx } from 'clsx'
import { Input } from '@/components/ui/Input'
import { Btn } from '@/components/ui/Btn'
import { QuestionInput } from '@/components/assessment/QuestionInput'
import { AxisTug, BigFiveRadar, DiscCircle, EnneagramWheel, HollandHex, LivePersonality, TypeReveal } from '@/components/assessment/PersonalityVisuals'
import { celebrate } from '@/components/motion/celebrate'
import { useAnswerStore } from '@/lib/assessment/answer-store'
import { HOLLAND, QUESTIONS, isAnswered, type Answer, type Answers, type Question } from '@/lib/assessment/questions'
import { combineDims, constraintsFrom, hollandProfile, preMatch, selfProfile } from '@/lib/assessment/scoring'
import { referencePayFor, describePay } from '@/lib/assessment/career-pay'
import { ENNEAGRAM_ITEMS, ENNEAGRAM_TYPES, enneagramLabel, fourLetterCode, personality } from '@/lib/assessment/personality'
import { TYPE_ITEMS, TYPE_SCREENS_CORE, type Axis } from '@/lib/assessment/type-items'
import { DISC_STYLES } from '@/lib/assessment/disc'
import { CAREERS } from '@/lib/assessment/careers'
import { dismissedIds, personalAdjust } from '@/lib/assessment/learning'
import { useSignals } from '@/lib/assessment/signals-client'
import { useModel } from '@/lib/assessment/model-client'
import { NotForMe } from '@/components/assessment/Report'
import { ShareCard } from '@/components/share/ShareCard'
import { trackEvent } from '@/lib/analytics'

// ── The screens ──────────────────────────────────────────────────────────────

type Screen =
  | { kind: 'known'; id: string }
  | { kind: 'q'; id: string; q: Question; gridOf?: Record<string, string> }

const Q = (id: string) => QUESTIONS.find(q => q.id === id)!
const chip = (v: unknown) => (Array.isArray(v) && typeof v[0] === 'string' ? v[0] : '')
const grid = (a: Answers, k: string) => { const v = a[k]; return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, string>) : {} }

// 16 type pairs, 4 per axis, in two screens; each pair still saves into its real screen
const TYPE_GRID: Record<string, string> = Object.fromEntries(TYPE_SCREENS_CORE.flatMap((items, i) => items.map(t => [t.id, `p_type${i + 1}`])))
const QUICK_PAIRS = (['EI', 'NS', 'FT', 'JP'] as Axis[]).flatMap(ax => TYPE_ITEMS.filter(t => t.short && t.axis === ax).slice(0, 4))
const pairsScreen = (n: number): Screen => {
  const items = [0, 1, 2, 3].flatMap(ax => QUICK_PAIRS.slice(ax * 4 + n * 2, ax * 4 + n * 2 + 2))
  return {
    kind: 'q', id: `p_type_quick${n + 1}`, gridOf: Object.fromEntries(items.map(t => [t.id, TYPE_GRID[t.id]])),
    q: { ...Q('p_type1'), id: `p_type_quick${n + 1}`, items: items.map(t => ({ id: t.id, label: t.a, b: t.b })), prompt: n ? 'And these? Pick the one more like you.' : 'Which sounds more like you? Pick one from each pair.', help: n ? 'Go with your first instinct.' : 'Neither answer is better. This gives your 16-type personality.' },
  }
}
// 18 Enneagram statements, 2 per type, in two screens
const ENN_GRID = (i: number) => (i < 15 ? 'p_enn1' : i < 30 ? 'p_enn2' : 'p_enn3')
const QUICK_ENN = ENNEAGRAM_ITEMS.slice(0, 18).map((t, i) => ({ ...t, grid: ENN_GRID(i) }))
const ennScreen = (n: number): Screen => {
  const items = QUICK_ENN.filter((_, i) => i % 2 === n)
  return {
    kind: 'q', id: `p_enn_quick${n + 1}`, gridOf: Object.fromEntries(items.map(t => [t.id, t.grid])),
    q: { ...Q('p_enn1'), id: `p_enn_quick${n + 1}`, optional: false, items: items.map(t => ({ id: t.id, label: t.label })), prompt: n ? 'Last few: how much is each like you?' : 'How much is each statement like you?', help: 'Think about what you are like most of the time. This gives your Enneagram type.' },
  }
}

const SCREENS: Screen[] = [
  { kind: 'known', id: 'known' },
  { kind: 'q', id: 'c_likes', q: { ...Q('c_likes'), prompt: 'How would you feel about doing each of these at work?' } },
  pairsScreen(0),
  { kind: 'q', id: 'p_b5a', q: Q('p_b5a') },
  { kind: 'q', id: 'p_disc1', q: { ...Q('p_disc1'), prompt: 'In each group, tap + for the word MOST like you and − for the one LEAST like you.' } },
  pairsScreen(1),
  { kind: 'q', id: 'p_b5b', q: Q('p_b5b') },
  ennScreen(0),
  ennScreen(1),
  { kind: 'q', id: 'c_values', q: Q('c_values') },
  { kind: 'q', id: 'a_structure', q: Q('a_structure') },
  { kind: 'q', id: 'a_alone', q: Q('a_alone') },
  { kind: 'q', id: 'b_f_teach', q: Q('b_f_teach') },
  { kind: 'q', id: 'b_f_data', q: Q('b_f_data') },
  { kind: 'q', id: 'b_f_idea', q: Q('b_f_idea') },
  { kind: 'q', id: 'b_f_fix', q: Q('b_f_fix') },
  { kind: 'q', id: 'e_retrain', q: Q('e_retrain') },
  { kind: 'q', id: 'e_time', q: Q('e_time') },
]

/** Screen value: a virtual screen gathers its items from their real places. */
function valueOf(s: Screen & { kind: 'q' }, a: Answers): Answer | undefined {
  if (!s.gridOf) return a[s.q.id]
  return Object.fromEntries(Object.entries(s.gridOf).map(([id, g]) => [id, grid(a, g)[id] ?? '']).filter(([, v]) => v))
}
/** Which answers to write for a change on this screen. */
function patchFor(s: Screen & { kind: 'q' }, v: Answer, a: Answers): Answers {
  if (!s.gridOf) return { [s.q.id]: v }
  const out: Answers = {}
  for (const [id, g] of Object.entries(s.gridOf)) out[g] = { ...grid(out[g] ? out : a, g), [id]: (v as Record<string, string>)[id] ?? '' }
  return out
}
const knows = (a: Answers) => ({ type: !!chip(a.a_mbti), disc: !!chip(a.a_disc), enn: !!chip(a.a_enneagram) })

/** Screens still worth showing: skips tests for types they entered, and anything already answered. */
function applies(s: Screen, a: Answers, before: Answers): boolean {
  if (s.kind === 'known') return true
  const k = knows(a)
  if (k.type && s.id.startsWith('p_type')) return false
  if (k.disc && s.id.startsWith('p_disc')) return false
  if (k.enn && s.id.startsWith('p_enn')) return false
  // already answered before this quiz began (daily questions, full assessment, CV)
  const was = valueOf(s, before)
  if (s.gridOf) return Object.keys(s.gridOf).some(id => !(was as Record<string, string>)?.[id])
  return !isAnswered(s.q, was)
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function QuickAssessmentPage() {
  const router = useRouter()
  const store = useAnswerStore()
  const reduce = useReducedMotion()
  const [answers, setAnswers] = useState<Answers>({})
  const [before, setBefore] = useState<Answers | null>(null)
  const [index, setIndex] = useState(-1) // -1 = intro, SCREENS.length = results
  const [dir, setDir] = useState(1)
  const saveTimer = useRef<ReturnType<typeof setTimeout>>()
  const pending = useRef<Answers>({})

  // Start from everything already known about them
  useEffect(() => { if (!store.loading && before === null) setAnswers(store.answers) }, [store.loading, store.answers, before])

  const shown = useMemo(() => SCREENS.filter(s => applies(s, answers, before ?? {})), [answers, before])
  const screen = index >= 0 ? shown[index] : undefined
  const done = before !== null && index >= shown.length
  const already = useMemo(() => SCREENS.filter(s => !applies(s, store.answers, store.answers)).length, [store.answers])

  const persist = (patch: Answers) => {
    pending.current = { ...pending.current, ...patch }
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => { const p = pending.current; pending.current = {}; store.save(p) }, 500)
  }
  const setValue = (v: Answer) => {
    if (!screen || screen.kind !== 'q') return
    const patch = patchFor(screen, v, answers)
    setAnswers(a => ({ ...a, ...patch }))
    persist(patch)
    if (['single', 'scale', 'frequency'].includes(screen.q.type)) setTimeout(() => go(1), 280)
  }
  const go = (d: number) => {
    setDir(d)
    setIndex(i => Math.max(0, i + d))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const start = () => { setBefore(store.answers); setAnswers(store.answers); setIndex(0); setDir(1); trackEvent('quick_start') }

  const canNext = !screen || screen.kind === 'known' || screen.q.optional || isAnswered(screen.q, valueOf(screen, answers))

  // Finished: save everything and mark the quick assessment done
  useEffect(() => {
    if (!done) return
    clearTimeout(saveTimer.current)
    const p = pending.current; pending.current = {}
    store.save(p, { quickAt: new Date().toISOString() })
    trackEvent('quick_complete', { screens: shown.length })
    if (!reduce) celebrate(null, 40)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  if (store.loading) return <div className="page-shell-medium"><div className="h-72 animate-pulse rounded-3xl bg-canvas" /></div>

  if (index === -1) return <Intro already={already} onStart={start} />
  if (done) return <Results answers={answers} local={store.mode === 'local'} onFull={() => router.push('/assessment')} />

  const progress = Math.round((index / shown.length) * 100)
  return (
    <div className="mx-auto max-w-[760px] px-4 py-8">
      <div className="mb-2 flex items-center justify-between text-[12.5px] font-semibold text-slate">
        <span className="inline-flex items-center gap-1.5 text-brand-700"><Zap className="h-3.5 w-3.5" /> Quick assessment · {index + 1} of {shown.length}</span>
        <span>{progress}%</span>
      </div>
      <div className="mb-5 h-2 overflow-hidden rounded-full bg-line">
        <motion.div className="h-full rounded-full bg-brand-gradient" animate={{ width: `${progress}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
      </div>
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={screen!.id} initial={{ opacity: 0, x: dir * 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -50 }} transition={{ duration: 0.25 }} className="card p-6 sm:p-8">
          {screen!.kind === 'known' ? (
            <KnownTypes answers={answers} onChange={(id, v) => { setAnswers(a => ({ ...a, [id]: v })); persist({ [id]: v }) }} />
          ) : (
            <>
              <h1 className="font-display text-[21px] font-bold leading-snug text-ink sm:text-[23px]">{screen!.q.prompt}</h1>
              {screen!.q.help && <p className="mt-1.5 text-[14px] leading-relaxed text-slate">{screen!.q.help}</p>}
              <div className="mt-5"><QuestionInput q={screen!.q} value={valueOf(screen!, answers)} onChange={setValue} /></div>
              {screen!.q.section === 'personality' && <LivePersonality qid={screen!.id} answers={answers} quick />}
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="mt-5 flex items-center justify-between">
        <Btn variant="ghost" onClick={() => (index === 0 ? setIndex(-1) : go(-1))}><ArrowLeft className="h-4 w-4" /> Back</Btn>
        <Btn onClick={() => go(1)} disabled={!canNext}>{index === shown.length - 1 ? 'See my results' : screen!.kind === 'known' ? 'Continue' : 'Next'} <ArrowRight className="h-4 w-4" /></Btn>
      </div>
    </div>
  )
}

function Intro({ already, onStart }: { already: number; onStart: () => void }) {
  const items = ['Your 16-type personality', 'Big Five personality', 'People Style', 'Enneagram type', 'Interest Code', 'Careers worth a closer look']
  return (
    <div className="mx-auto max-w-[760px] px-4 py-8">
      <div className="relative overflow-clip rounded-3xl bg-ink-gradient p-7 text-white sm:p-9">
        <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="relative">
          <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-200"><Zap className="h-4 w-4" /> Quick assessment</div>
          <h1 className="mt-2 font-display text-[30px] font-extrabold leading-tight sm:text-[36px]">Get to know yourself in about 10 minutes.</h1>
          <p className="mt-3 max-w-[560px] text-[15.5px] leading-relaxed text-white/85">Every personality test in one go, condensed. Just tap: no typing. You can dig deeper any time with the full assessment, and it will skip everything you answer here.</p>
          <div className="mt-5 flex flex-wrap gap-3 text-[13px] text-white/80">
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> About 10 minutes</span>
            <span className="inline-flex items-center gap-1.5"><Hand className="h-4 w-4" /> All taps</span>
            <span className="inline-flex items-center gap-1.5"><Sparkles className="h-4 w-4" /> Results on screen straight away</span>
          </div>
          {already > 0 && <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-semibold ring-1 ring-white/20"><Check className="h-3.5 w-3.5" /> You’ve already answered parts of this. We’ll skip them.</p>}
          <div className="mt-6"><Btn onClick={onStart}>Start <ArrowRight className="h-4 w-4" /></Btn></div>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {items.map((t, i) => (
          <motion.div key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06 }} className="card flex items-center gap-2 p-3.5 text-[13.5px] font-semibold text-ink">
            <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600"><Check className="h-3.5 w-3.5" /></span>{t}
          </motion.div>
        ))}
      </div>
      <div className="mt-5 text-center text-[13px] text-slate">Prefer the full picture? <Link href="/assessment" className="font-semibold text-brand-600">Take the full assessment (30-40 minutes)</Link></div>
    </div>
  )
}

/** Types they already know: picking one skips that test. */
function KnownTypes({ answers, onChange }: { answers: Answers; onChange: (id: string, v: Answer) => void }) {
  return (
    <>
      <h1 className="font-display text-[21px] font-bold leading-snug text-ink sm:text-[23px]">Already know any of your types?</h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-slate">Optional. Pick any you know from a test you’ve done before and we’ll skip that part. If you don’t, just continue: the quiz will tell you.</p>
      <div className="mt-5 space-y-5">
        {['a_mbti', 'a_disc', 'a_enneagram'].map(id => {
          const q = Q(id)
          return (
            <div key={id}>
              <div className="mb-2 text-[13.5px] font-semibold text-ink">{id === 'a_mbti' ? '16-type personality (four letters)' : id === 'a_disc' ? 'People Style' : 'Enneagram type'}</div>
              <QuestionInput q={q} value={answers[id]} onChange={v => onChange(id, v)} />
            </div>
          )
        })}
      </div>
    </>
  )
}

const BY_ID = new Map(CAREERS.map(c => [c.id, c]))

function Results({ answers, local, onFull }: { answers: Answers; local: boolean; onFull: () => void }) {
  const model = useModel()
  const { signals, record } = useSignals()
  const [asking, setAsking] = useState<string | null>(null)
  const r = useMemo(() => {
    const self = selfProfile(answers)
    const p = personality(answers)
    const holland = hollandProfile(self.interests)
    // their own "not for me" choices hide careers and move similar ones down
    const gone = dismissedIds(signals)
    const top = preMatch(combineDims(self, {}), self, constraintsFrom(answers))
      .filter(m => !gone.has(m.career.id))
      .map(m => ({ ...m, pre: Math.max(0, Math.min(100, m.pre + (signals.length ? personalAdjust(signals, BY_ID, m.career).delta : 0))) }))
      .sort((a, b) => b.pre - a.pre).slice(0, 5)
    return { p, holland, top, interests: self.interests }
  }, [answers, signals, model])
  const code = fourLetterCode(r.p)
  const d = r.p?.disc, e = r.p?.enneagram
  const remaining = QUESTIONS.filter(q => !isAnswered(q, answers[q.id]) && q.type !== 'cv').length
  return (
    <div className="mx-auto max-w-[900px] px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-[12px] font-bold uppercase tracking-wider text-brand-600">Your quick results</div>
        <h1 className="font-display text-[28px] font-bold leading-tight text-ink">Here’s a first picture of you</h1>
        <div className="mt-3"><ShareCard type={code} careers={r.top.map(m => m.career.title)} from="quick" /></div>
        <p className="mt-2 max-w-[640px] text-[14px] text-slate">Fixed, published scoring rules, no AI guesses. Tap any chart to explore it. These are early results: every daily question and the full assessment sharpen them, and your pathways update as they do.</p>
      </motion.div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {code && (
          <Card title="Your 16-type personality" tone="brand">
            <div className="flex justify-center"><TypeReveal code={code} caption={r.p?.type?.source === 'self' ? 'The type you told us' : 'From your answers'} /></div>
            {r.p?.type && <div className="mt-4"><AxisTug percents={r.p.type.percents} estimated={r.p.type.source === 'self'} /></div>}
          </Card>
        )}
        {r.p?.bigFive && (
          <Card title="Big Five personality" tone="brand">
            <BigFiveRadar scores={Object.fromEntries(r.p.bigFive.map(t => [t.trait, t.score]))} />
          </Card>
        )}
        {d && (
          <Card title={`People Style · ${d.code} ${d.name}`} colour={DISC_STYLES[d.primary].colour}>
            <DiscCircle scores={d.scores} primary={d.primary} />
          </Card>
        )}
        {e && (
          <Card title={`Enneagram · ${enneagramLabel(e)} ${ENNEAGRAM_TYPES[e.type].name}`} tone="violet">
            <EnneagramWheel type={e.type} wing={e.wing} scores={e.scores.length ? e.scores : undefined} />
          </Card>
        )}
        <Card title={`Interest Code · ${r.holland.code}`} tone="brand">
          <HollandHex interests={(Object.keys(HOLLAND) as (keyof typeof HOLLAND)[]).map(k => ({ key: k, score: r.interests[k] }))} />
        </Card>
        <Card title="Careers worth a closer look" tone="brand">
          <div className="space-y-2.5">
            {r.top.map((m, i) => {
              const pay = referencePayFor(m.career.title)
              return (
                <motion.div key={m.career.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.08 }} className="rounded-xl bg-canvas p-3">
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-brand-gradient font-display text-[14px] font-bold text-white">{i + 1}</div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-ink">{m.career.title} <span className="text-[12px] font-normal text-slate">· {m.pre}% early match</span></div>
                      <div className="text-[12.5px] text-slate">{m.career.industry}{pay ? ` · UK pay ${describePay(pay)}` : ''}</div>
                    </div>
                    <button type="button" onClick={() => setAsking(a => (a === m.career.id ? null : m.career.id))} className="self-start cursor-pointer rounded-full border-none bg-transparent px-2 py-1 text-[12px] font-semibold text-slate hover:text-ink" aria-expanded={asking === m.career.id}>Not for me</button>
                  </div>
                  <AnimatePresence initial={false}>
                    {asking === m.career.id && <NotForMe onPick={reason => { setAsking(null); record('dismiss', m.career, reason) }} />}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        </Card>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card mt-6 overflow-hidden bg-brand-50/50 p-6">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand-600" />
          <div>
            <div className="font-display text-[18px] font-bold text-ink">Want to dig deeper?</div>
            <p className="mt-1 text-[14px] text-slate">The full assessment adds real examples from your work, your CV and the rest of each personality test. You get your capability map, hidden strengths, sharper personality results and careers with a 90-day plan. Everything you answered here is skipped{remaining ? `, so about ${remaining} questions are left` : ''}.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn onClick={onFull}>Go deeper with the full assessment <ArrowRight className="h-4 w-4" /></Btn>
              <Link href="/dashboard"><Btn variant="outline">Back to my dashboard</Btn></Link>
            </div>
          </div>
        </div>
      </motion.div>

      {local && <LeadCapture top={r.top.map(m => m.career.title)} type={code} />}
      <p className="mt-4 flex items-start gap-2 text-[12px] text-slate"><Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" /> A career discovery assessment, not a validated psychometric test. The 16-type personality, People Style and Enneagram results are Youbility’s own self-assessments.</p>
    </div>
  )
}

function Card({ title, children, tone, colour }: { title: string; children: React.ReactNode; tone?: 'brand' | 'violet'; colour?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <div className={clsx('mb-2 text-[12px] font-bold uppercase tracking-wider', tone === 'violet' ? 'text-violet-700' : 'text-brand-700')} style={colour ? { color: colour } : undefined}>{title}</div>
      {children}
    </motion.div>
  )
}

/** For people not signed in: keep their results by leaving an email. */
function LeadCapture({ top, type }: { top: string[]; type?: string | null }) {
  const [emailed, setEmailed] = useState(false)
  const [lead, setLead] = useState({ name: '', email: '', currentRole: '', consent: false, website: '' })
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [error, setError] = useState('')
  const save = async () => {
    setState('saving'); setError('')
    try {
      const res = await fetch('/api/quick-start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...lead, topCareers: top, style: [], type }) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { setError(data.error || 'Something went wrong. Please try again.'); setState('idle'); return }
      try { sessionStorage.setItem('yb-lead', JSON.stringify({ name: lead.name, email: lead.email })) } catch { /* ignore */ }
      setEmailed(!!data.emailed)
      setState('saved')
    } catch { setError('Something went wrong. Please try again.'); setState('idle') }
  }
  return (
    <div className="card mt-6 p-5">
      <div className="flex items-start gap-3">
        <Mail className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand-600" />
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-ink">Keep these results</div>
          {state === 'saved' ? (
            <p className="mt-1 flex items-center gap-2 text-[14px] text-emerald-700"><Check className="h-4 w-4" /> Thanks {lead.name.split(' ')[0]}, we’ve saved your details{emailed ? ' and emailed your results' : ', but we couldn’t email your results just now'}. Create your free profile with the same email to pick up where you left off.</p>
          ) : (
            <>
              <p className="mt-0.5 text-[13.5px] text-slate">They’re saved on this device for now. Leave your name and email to get a copy, then create a free profile to keep them everywhere.</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <Input placeholder="Your name" autoComplete="name" value={lead.name} onChange={e => setLead(l => ({ ...l, name: e.target.value }))} />
                <Input placeholder="Email address" type="email" autoComplete="email" value={lead.email} onChange={e => setLead(l => ({ ...l, email: e.target.value }))} />
              </div>
              <div className="mt-2"><Input placeholder="What you do now (optional)" value={lead.currentRole} onChange={e => setLead(l => ({ ...l, currentRole: e.target.value }))} /></div>
              <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={lead.website} onChange={e => setLead(l => ({ ...l, website: e.target.value }))} />
              <label className="mt-3 flex items-start gap-2 text-[12.5px] text-slate">
                <input type="checkbox" className="mt-0.5" checked={lead.consent} onChange={e => setLead(l => ({ ...l, consent: e.target.checked }))} />
                <span>I’m happy for Youbility to keep my name, email and these career results, email them to me and contact me about my profile. I can ask for them to be deleted at any time. We never sell your data. <a href="/privacy" target="_blank" className="font-semibold text-brand-600">Privacy</a></span>
              </label>
              {error && <p className="mt-2 text-[13px] font-medium text-red-600">{error}</p>}
              <div className="mt-3"><Btn onClick={save} loading={state === 'saving'}>Save and email my results</Btn></div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
