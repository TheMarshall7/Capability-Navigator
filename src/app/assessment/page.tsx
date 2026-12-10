'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Brain, Check, CheckCircle2, Clock, Compass, FileText, Heart, Info, Lock, Map, Save, Sparkles, Target, Workflow } from 'lucide-react'
import { clsx } from 'clsx'
import { Btn } from '@/components/ui/Btn'
import { QuestionInput } from '@/components/assessment/QuestionInput'
import { LivePersonality } from '@/components/assessment/PersonalityVisuals'
import { useItems } from '@/lib/use-items'
import type { DailyRecord } from '@/lib/daily'
import { ASSESSMENT_VERSION, CV_PREFILL_IDS, QUESTIONS, SECTIONS, filledFromCv, isAnswered, isShown, knownBefore, type Answer, type Answers, type SectionId } from '@/lib/assessment/questions'
import { mergeAnswers } from '@/lib/assessment/answer-store'
import { exampleText } from '@/lib/assessment/scoring'
import type { AssessmentRecord } from '@/lib/assessment/report-types'
import { trackEvent } from '@/lib/analytics'

const SECTION_ICON: Record<SectionId, React.ReactNode> = {
  background: <FileText />, style: <Workflow />, personality: <Brain />, strengths: <Target />, interests: <Heart />, preferences: <Compass />,
}

export default function AssessmentPage() {
  const router = useRouter()
  const store = useItems<AssessmentRecord>('assessment')
  const rec = store.items[0]
  // personality questions answered day by day before the assessment was started
  const daily = useItems<DailyRecord>('daily')
  const [answers, setAnswers] = useState<Answers>({})
  const [index, setIndex] = useState(-1) // -1 = intro, QUESTIONS.length = review
  const [dir, setDir] = useState(1)
  const [saved, setSaved] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [deleted, setDeleted] = useState(false)
  const hydrated = useRef(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout>>()

  // Resume where they left off
  useEffect(() => {
    if (store.mode === 'loading' || daily.loading || hydrated.current) return
    hydrated.current = true
    const early = daily.items[0]?.data.answers
    if (!rec && early) setAnswers(early)
    if (rec && !rec.data.completedAt) {
      setAnswers(mergeAnswers(early, rec.data.answers))
      const a = rec.data.answers || {}
      // Answers from the quick assessment or daily questions alone: show the intro first
      if (rec.data.origin === 'snapshot' && !rec.data.fullStartedAt) return
      const at = QUESTIONS.findIndex(q => isShown(q, a) && !isAnswered(q, a[q.id]) && !q.optional)
      setIndex(at === -1 ? QUESTIONS.length : Math.max(0, at))
    }
  }, [store.mode, rec, daily.loading, daily.items])

  const persist = useCallback((next: Answers, section: AssessmentRecord['section']) => {
    clearTimeout(saveTimer.current)
    setSaved('saving')
    saveTimer.current = setTimeout(async () => {
      const now = new Date().toISOString()
      const current = store.items[0]
      if (current && !current.data.completedAt) await store.update(current.id, { answers: next, section, updatedAt: now })
      else if (current) await store.update(current.id, { answers: next, section, updatedAt: now, startedAt: now, completedAt: undefined, profile: undefined, careers: undefined, version: ASSESSMENT_VERSION })
      else await store.add({ version: ASSESSMENT_VERSION, answers: next, section, startedAt: now, updatedAt: now })
      setSaved('saved')
    }, 700)
  }, [store])

  // Fill the background questions from their CV, once, so we don't ask what we already know.
  const [prefill, setPrefill] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const runPrefill = useCallback(async (base: Answers) => {
    setPrefill('loading')
    try {
      const r = await fetch('/api/assessment/prefill', { method: 'POST' })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      const got = (j.answers ?? {}) as Answers
      const next: Answers = { ...base, _cvTried: 'yes' }
      const filled: string[] = []
      for (const id of Object.keys(got)) {
        const qq = QUESTIONS.find(x => x.id === id)
        if (qq && !isAnswered(qq, base[id])) { next[id] = got[id]; filled.push(id) }
      }
      next._cv = [...filledFromCv(base), ...filled]
      setAnswers(next)
      persist(next, 'background')
      setPrefill('done')
    } catch { setPrefill('error') }
  }, [persist])

  const q = index >= 0 && index < QUESTIONS.length ? QUESTIONS[index] : null
  useEffect(() => {
    if (q?.type === 'cv' && prefill === 'idle' && !answers._cvTried) runPrefill(answers)
  }, [q, prefill, answers, runPrefill])
  const sectionIdx = q ? SECTIONS.findIndex(s => s.id === q.section) : -1
  const sectionQs = q ? QUESTIONS.filter(x => x.section === q.section && (x === q || isShown(x, answers))) : []
  const posInSection = q ? sectionQs.indexOf(q) : 0
  const answeredCount = useMemo(() => QUESTIONS.filter(x => isAnswered(x, answers[x.id])).length, [answers])
  const progress = Math.round((Math.max(0, index) / QUESTIONS.length) * 100)

  const setAnswer = (v: Answer) => {
    if (!q) return
    const next = { ...answers, [q.id]: v }
    setAnswers(next)
    persist(next, q.section)
  }
  /** Move to the next screen that applies (screens are hidden when, say, they already entered their type). */
  const go = (delta: number) => {
    setDir(delta)
    setIndex(i => {
      let n = i + delta
      while (n >= 0 && n < QUESTIONS.length && !isShown(QUESTIONS[n], answers)) n += delta
      return Math.max(0, Math.min(QUESTIONS.length, n))
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const canNext = !q || (q.type === 'cv' ? prefill !== 'loading' : q.optional || isAnswered(q, answers[q.id]))

  // Auto-advance on single choice and scales, like a conversation
  const pick = (v: Answer) => {
    setAnswer(v)
    if (q && (q.type === 'single' || q.type === 'scale' || q.type === 'frequency')) setTimeout(() => go(1), 260)
  }

  const finish = async () => {
    const now = new Date().toISOString()
    clearTimeout(saveTimer.current)
    const current = store.items[0]
    trackEvent('assessment_complete')
    const data = { answers, section: 'review' as const, completedAt: now, updatedAt: now, profile: undefined, careers: undefined }
    if (current) await store.update(current.id, data)
    else await store.add({ version: ASSESSMENT_VERSION, startedAt: now, ...data })
    router.push('/assessment/report')
  }

  /** Start the full assessment, skipping every question already answered elsewhere. */
  const alreadyKnown = useMemo(() => QUESTIONS.filter(x => x.type !== 'cv' && isAnswered(x, answers[x.id])).map(x => x.id), [answers])
  const startFull = async () => {
    trackEvent('assessment_start', { known: alreadyKnown.length })
    const now = new Date().toISOString()
    const next: Answers = { ...answers, _known: Array.from(new Set([...knownBefore(answers), ...alreadyKnown])) }
    setAnswers(next)
    const current = store.items[0]
    if (current && !current.data.completedAt) await store.update(current.id, { answers: next, fullStartedAt: now, updatedAt: now })
    else if (!current) await store.add({ version: ASSESSMENT_VERSION, answers: next, section: 'background', startedAt: now, updatedAt: now, fullStartedAt: now })
    setDir(1)
    const first = QUESTIONS.findIndex(x => isShown(x, next))
    setIndex(first === -1 ? QUESTIONS.length : first)
  }

  const restart = () => { setAnswers({}); setPrefill('idle'); setIndex(0); setDir(1) }

  if (store.mode === 'loading' || (!hydrated.current && rec)) return <div className="page-shell-medium"><div className="h-72 animate-pulse rounded-3xl bg-canvas" /></div>

  // ── Intro ──
  if (index === -1) {
    const done = rec?.data.completedAt
    return (
      <div className="page-shell-medium">
        <div className="relative mb-6 overflow-clip rounded-3xl bg-ink-gradient p-7 text-white sm:p-9" data-tour="page-header">
          <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="relative">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-200"><Sparkles className="h-4 w-4" /> Youbility Career Discovery Assessment</div>
            <h1 className="mt-2 font-display text-[30px] font-extrabold leading-tight sm:text-[38px]">We don’t tell you what you are.<br /><span className="text-cyan">We show you what you could become.</span></h1>
            <p className="mt-4 max-w-[620px] text-[16px] leading-relaxed text-white/85">A guided conversation about what you’ve done, how you like to work and what you want next. You’ll get an evidence-based capability profile and 3 to 5 realistic careers, each with the reasoning, the gaps and a 90-day plan.</p>
            {!done && alreadyKnown.length > 0 && <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-semibold ring-1 ring-white/20"><Check className="h-3.5 w-3.5" /> You’ve already answered {alreadyKnown.length} of these questions elsewhere. We’ll skip them.</p>}
            <div className="mt-5 flex flex-wrap gap-3 text-[13px] text-white/80">
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> 30-40 minutes</span>
              <span className="inline-flex items-center gap-1.5"><Save className="h-4 w-4" /> Saves as you go, come back any time</span>
              <span className="inline-flex items-center gap-1.5"><Lock className="h-4 w-4" /> Private to you</span>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {done ? (
                <>
                  <Link href="/assessment/report"><Btn>See my report <ArrowRight className="h-4 w-4" /></Btn></Link>
                  <Btn variant="outline" className="!border-white/30 !bg-white/10 !text-white" onClick={restart}>Retake the assessment</Btn>
                </>
              ) : (
                <>
                  <Btn onClick={startFull} data-tour="assessment-start">{rec?.data.fullStartedAt ? 'Continue the assessment' : 'Start the assessment'} <ArrowRight className="h-4 w-4" /></Btn>
                  {!rec?.data.quickAt && <Link href="/assessment/quick"><Btn variant="outline" className="!border-white/30 !bg-white/10 !text-white">Short on time? 10-minute quick version</Btn></Link>}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-tour="page-guide">
          {SECTIONS.map((s, i) => (
            <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="card p-5">
              <div className="mb-2 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 [&>svg]:h-[18px] [&>svg]:w-[18px]">{SECTION_ICON[s.id]}</span>
                <div><div className="text-[11.5px] font-bold uppercase tracking-wider text-slate">Part {i + 1} · {s.minutes}</div><div className="font-display text-[15.5px] font-bold text-ink">{s.title}</div></div>
              </div>
              <p className="text-[13.5px] leading-relaxed text-slate">{s.blurb}</p>
              <div className="mt-2 text-[12.5px] font-semibold text-brand-700">You get: {s.output}</div>
            </motion.div>
          ))}
          <div className="card flex flex-col justify-center bg-brand-50/50 p-5">
            <div className="flex items-center gap-2 font-semibold text-ink"><Map className="h-4 w-4 text-brand-600" /> Then your report</div>
            <p className="mt-1 text-[13.5px] text-slate">Capability map, hidden strengths, 3-5 careers with reasoning, skills gaps and a 30/60/90-day plan.</p>
          </div>
        </div>

        {deleted ? <p className="mt-6 text-[13px] text-emerald-700">Your assessment answers and report have been permanently deleted.</p>
          : rec && <DeleteData onDelete={async () => { await store.remove(rec.id); setAnswers({}); setDeleted(true) }} />}

        <div className="mt-6 flex gap-2.5 rounded-2xl border border-line bg-white p-4 text-[12.5px] leading-relaxed text-slate">
          <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-600" />
          <span>This is a career discovery and capability assessment, not a validated psychometric or personality test, and it doesn’t predict career success. Scores follow fixed, published rules; the AI only interprets the examples you give. Anything we have no evidence for is marked “unknown”, never as a weakness.</span>
        </div>
      </div>
    )
  }

  // ── Review ──
  if (index >= QUESTIONS.length) {
    const missing = QUESTIONS.filter(x => isShown(x, answers) && !x.optional && x.type !== 'cv' && !isAnswered(x, answers[x.id]))
    return (
      <div className="page-shell-medium">
        <div className="card p-6 sm:p-8 text-center">
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          </motion.div>
          <h1 className="mt-3 font-display text-[26px] font-extrabold">You’re done. Nice work.</h1>
          <p className="mx-auto mt-2 max-w-[520px] text-[15px] text-slate">You answered {answeredCount} of {QUESTIONS.length} questions. Your report takes about a minute to build: we analyse your evidence, then match you against nearly 600 careers.</p>
          {missing.length > 0 && (
            <div className="mx-auto mt-4 max-w-[520px] rounded-xl bg-amber-50 p-3 text-left text-[13px] text-amber-900">
              {missing.length} question{missing.length === 1 ? ' was' : 's were'} skipped. You can still continue, but answering them makes your results more accurate.
              <button type="button" onClick={() => setIndex(QUESTIONS.indexOf(missing[0]))} className="ml-1 border-none bg-transparent p-0 font-semibold text-amber-900 underline cursor-pointer">Go to the first one</button>
            </div>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Btn variant="outline" onClick={() => go(-1)}><ArrowLeft className="h-4 w-4" /> Back</Btn>
            <Btn onClick={finish}><Brain className="h-4 w-4" /> Build my report</Btn>
          </div>
        </div>
      </div>
    )
  }

  // ── Question screen ──
  return (
    <div className="page-shell-medium">
      {/* Section progress */}
      <div className="mb-5" data-tour="assessment-progress">
        <div className="mb-2 flex items-center justify-between text-[12.5px] font-semibold text-slate">
          <span className="text-brand-700">Part {sectionIdx + 1} of {SECTIONS.length} · {SECTIONS[sectionIdx].title}</span>
          <span className="inline-flex items-center gap-1.5">{saved === 'saving' ? 'Saving…' : saved === 'saved' ? <><Check className="h-3.5 w-3.5 text-emerald-600" /> Saved</> : ''} · {progress}%</span>
        </div>
        <div className="flex gap-1.5">
          {SECTIONS.map((s, i) => {
            const qs = QUESTIONS.filter(x => x.section === s.id)
            const fill = i < sectionIdx ? 100 : i > sectionIdx ? 0 : (posInSection / qs.length) * 100
            return (
              <div key={s.id} className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                <motion.div className="h-full rounded-full bg-brand-gradient" animate={{ width: `${fill}%` }} transition={{ duration: 0.4 }} />
              </div>
            )
          })}
        </div>
      </div>

      {/* Keyed, not exit-animated: the next question appears instantly and slides in */}
        <motion.div key={q!.id} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}
          className="card p-6 sm:p-8">
          {posInSection === 0 && (
            <div className="mb-5 flex items-center gap-3 rounded-2xl bg-brand-50/70 p-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card [&>svg]:h-5 [&>svg]:w-5">{SECTION_ICON[q!.section]}</span>
              <div><div className="text-[14px] font-bold text-ink">{SECTIONS[sectionIdx].title}</div><div className="text-[12.5px] text-slate">{SECTIONS[sectionIdx].blurb}</div></div>
            </div>
          )}
          <div className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-slate">Question {posInSection + 1} of {sectionQs.length}{q!.optional ? ' · optional' : ''}</div>
          <h2 className="font-display text-[21px] font-bold leading-snug text-ink sm:text-[23px]">{q!.prompt}</h2>
          {q!.help && <p className="mt-1.5 text-[14px] leading-relaxed text-slate">{q!.help}</p>}
          <div className="mt-5">
            <QuestionInput q={q!} value={answers[q!.id]} onChange={pick} />
            {q!.type === 'cv' && <CvPrefill state={prefill} answers={answers}
              onEdit={id => { const next = { ...answers, _cv: filledFromCv(answers).filter(x => x !== id) }; setAnswers(next); persist(next, 'background') }}
              onRetry={() => runPrefill(answers)} />}
          </div>
          {q!.section === 'personality' && <LivePersonality qid={q!.id} answers={answers} />}
        </motion.div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <Btn variant="ghost" onClick={() => (index === 0 ? setIndex(-1) : go(-1))}><ArrowLeft className="h-4 w-4" /> {index === 0 ? 'Overview' : 'Previous'}</Btn>
        <div className="flex gap-2">
          {q!.optional && q!.type !== 'cv' && !isAnswered(q!, answers[q!.id]) && <Btn variant="outline" onClick={() => go(1)}>Skip</Btn>}
          <Btn onClick={() => go(1)} disabled={!canNext} data-tour="assessment-next">Next <ArrowRight className="h-4 w-4" /></Btn>
        </div>
      </div>
      <p className="mt-4 text-center text-[12px] text-slate">Your answers save automatically. You can close this page and come back later.</p>
    </div>
  )
}

const CV_LABEL: Record<string, string> = {
  d_titles: 'Job titles', d_resp: 'What you did', d_years: 'Years working', d_edu: 'Education', d_quals: 'Qualifications',
  d_tools: 'Tools and software', d_people: 'Largest team', d_proud: 'Proudest achievement', e_country: 'Country',
}

/** What we took from their CV. Each item can be handed back to them as a question. */
function CvPrefill({ state, answers, onEdit, onRetry }: { state: 'idle' | 'loading' | 'done' | 'error'; answers: Answers; onEdit: (id: string) => void; onRetry: () => void }) {
  const filled = CV_PREFILL_IDS.filter(id => filledFromCv(answers).includes(id))
  if (state === 'loading') return <p className="mt-4 flex items-center gap-2 text-[13.5px] text-slate"><Sparkles className="h-4 w-4 animate-pulse text-brand-600" /> Reading your CV so we don’t ask you things it already tells us…</p>
  if (state === 'error' && !filled.length) return <p className="mt-4 text-[13px] text-slate">We couldn’t read your CV just now. <button type="button" onClick={onRetry} className="border-none bg-transparent p-0 font-semibold text-brand-600 underline cursor-pointer">Try again</button> or press Next to answer the questions yourself.</p>
  if (!filled.length) return null
  const show = (id: string) => {
    const v = answers[id]
    const opt = QUESTIONS.find(x => x.id === id)?.options?.find(o => o.id === v)
    return opt ? opt.label : Array.isArray(v) ? (v as string[]).join(' · ') : v && typeof v === 'object' ? exampleText(v) : String(v ?? '')
  }
  return (
    <div className="mt-4 rounded-2xl border border-line bg-white p-4">
      <div className="text-[14px] font-bold text-ink">From your CV</div>
      <p className="mt-0.5 text-[12.5px] text-slate">We’ve filled these in, so we’ll skip those questions and focus on you. Tap Edit to answer one yourself.</p>
      <dl className="mt-3 space-y-2.5">
        {filled.map(id => (
          <div key={id} className="flex items-start gap-3 border-t border-line pt-2.5 first:border-0 first:pt-0">
            <dt className="w-[130px] flex-shrink-0 text-[12.5px] font-semibold text-slate">{CV_LABEL[id]}</dt>
            <dd className="m-0 min-w-0 flex-1 text-[13.5px] text-ink line-clamp-3">{show(id)}</dd>
            <button type="button" onClick={() => onEdit(id)} className="flex-shrink-0 border-none bg-transparent p-0 text-[12.5px] font-semibold text-brand-600 cursor-pointer hover:underline">Edit</button>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Privacy control: permanently delete answers and report (two-step, no browser dialog). */
function DeleteData({ onDelete }: { onDelete: () => Promise<void> }) {
  const [step, setStep] = useState<'idle' | 'confirm'>('idle')
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 text-[13px] text-slate">
      {step === 'idle' ? (
        <button type="button" onClick={() => setStep('confirm')} className="border-none bg-transparent p-0 font-semibold text-slate underline cursor-pointer hover:text-rose-600">Delete my assessment answers and report</button>
      ) : (
        <>
          <span>This permanently deletes your answers and report. It cannot be undone.</span>
          <button type="button" onClick={onDelete} className="rounded-lg border-none bg-rose-600 px-3 py-1.5 font-semibold text-white cursor-pointer">Delete permanently</button>
          <button type="button" onClick={() => setStep('idle')} className="border-none bg-transparent p-0 font-semibold text-ink cursor-pointer">Cancel</button>
        </>
      )}
    </div>
  )
}
