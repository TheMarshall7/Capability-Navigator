'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Clock, Compass, Info, Mail, Sparkles } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Btn } from '@/components/ui/Btn'
import { QuestionInput } from '@/components/assessment/QuestionInput'
import { useItems } from '@/lib/use-items'
import { ASSESSMENT_VERSION, QUESTIONS, STYLE_AXES, isAnswered, type Answer, type Answers } from '@/lib/assessment/questions'
import { combineDims, constraintsFrom, preMatch, selfProfile } from '@/lib/assessment/scoring'
import { referencePayFor, describePay } from '@/lib/assessment/career-pay'
import type { AssessmentRecord } from '@/lib/assessment/report-types'

/** The taster: ten of the full assessment's questions, scored by the same fixed rules. No AI, no cost. */
const QUICK_IDS = ['a_project', 'a_alone', 'a_structure', 'a_practical', 'a_change', 'b_f_data', 'b_f_teach', 'b_f_plan', 'b_f_idea', 'b_f_fix']
const QUICK = QUICK_IDS.map(id => QUESTIONS.find(q => q.id === id)!).filter(Boolean)

export default function QuickStartPage() {
  const router = useRouter()
  const store = useItems<AssessmentRecord>('assessment')
  const [answers, setAnswers] = useState<Answers>({})
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState(1)
  const [busy, setBusy] = useState(false)
  const [lead, setLead] = useState({ name: '', email: '', currentRole: '', consent: false, website: '' })
  const [leadState, setLeadState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [leadError, setLeadError] = useState('')

  const done = index >= QUICK.length
  const q = QUICK[index]
  const canNext = q ? isAnswered(q, answers[q.id]) : true

  const result = useMemo(() => {
    if (!done) return null
    const self = selfProfile(answers)
    const dims = combineDims(self, {})
    const top = preMatch(dims, self, constraintsFrom({})).sort((a, b) => b.pre - a.pre).slice(0, 5)
    const style = (Object.keys(STYLE_AXES) as (keyof typeof STYLE_AXES)[]).map(k => {
      const v = self.style[k] ?? 0
      const [neg, pos] = STYLE_AXES[k]
      return { key: k, label: Math.abs(v) < 0.25 ? 'Balanced' : v < 0 ? neg : pos, strength: Math.abs(v) }
    })
    return { top, style, dims }
  }, [done, answers])

  const go = (d: number) => { setDir(d); setIndex(i => Math.max(0, i + d)) }
  const pick = (v: Answer) => {
    setAnswers(a => ({ ...a, [q.id]: v }))
    if (q.type === 'single') setTimeout(() => go(1), 260)
  }

  const saveLead = async () => {
    if (!result) return
    setLeadState('saving'); setLeadError('')
    try {
      const res = await fetch('/api/quick-start', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...lead, topCareers: result.top.map(m => m.career.title), style: result.style.map(x => x.label) }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { setLeadError(data.error || 'Something went wrong. Please try again.'); setLeadState('idle'); return }
      // Remember for sign-up on this device only (kept out of the URL).
      try { sessionStorage.setItem('yb-lead', JSON.stringify({ name: lead.name, email: lead.email })) } catch { /* ignore */ }
      setLeadState('saved')
    } catch { setLeadError('Something went wrong. Please try again.'); setLeadState('idle') }
  }

  /** Carry the ten answers into the full assessment so nobody answers them twice. */
  const continueFull = async () => {
    setBusy(true)
    const now = new Date().toISOString()
    const current = store.items[0]
    if (current && !current.data.completedAt) await store.update(current.id, { answers: { ...answers, ...current.data.answers }, updatedAt: now })
    else if (!current) await store.add({ version: ASSESSMENT_VERSION, answers, section: 'background', startedAt: now, updatedAt: now })
    router.push('/assessment')
  }

  return (
    <div className="mx-auto max-w-[720px] px-4 py-8">
      <div className="mb-5 flex items-center justify-between text-[13px] text-slate">
        <Link href="/assessment" className="inline-flex items-center gap-1 font-semibold text-brand-600"><ArrowLeft className="h-4 w-4" /> Full assessment</Link>
        <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" /> about 3 minutes</span>
      </div>

      {!done && q && (
        <>
          <div className="mb-2 flex items-center justify-between text-[12.5px] font-semibold text-slate">
            <span className="text-brand-700">Quick start · question {index + 1} of {QUICK.length}</span>
            <span>{Math.round((index / QUICK.length) * 100)}%</span>
          </div>
          <div className="mb-5 h-2 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full bg-brand-gradient" animate={{ width: `${(index / QUICK.length) * 100}%` }} /></div>
          <motion.div key={q.id} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} className="card p-6 sm:p-8">
            <h1 className="font-display text-[21px] font-bold leading-snug text-ink sm:text-[23px]">{q.prompt}</h1>
            {q.help && <p className="mt-1.5 text-[14px] leading-relaxed text-slate">{q.help}</p>}
            <div className="mt-5"><QuestionInput q={q} value={answers[q.id]} onChange={pick} /></div>
          </motion.div>
          <div className="mt-5 flex items-center justify-between">
            <Btn variant="ghost" onClick={() => go(-1)} disabled={index === 0}><ArrowLeft className="h-4 w-4" /> Previous</Btn>
            <Btn onClick={() => go(1)} disabled={!canNext}>{index === QUICK.length - 1 ? 'See my first results' : 'Next'} <ArrowRight className="h-4 w-4" /></Btn>
          </div>
        </>
      )}

      {done && result && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-1 text-[12px] font-bold uppercase tracking-wider text-brand-600">Your first results</div>
          <h1 className="font-display text-[26px] font-bold leading-tight text-ink">Careers worth a closer look</h1>
          <p className="mt-1.5 text-[14px] text-slate">Based on your ten answers and fixed, published scoring rules. No AI guesses. Treat it as a first sketch: your full report checks it against real examples from your work.</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {result.style.map(s => (
              <span key={s.key} className="rounded-full bg-brand-50 px-3 py-1 text-[12.5px] font-semibold text-brand-700">{s.label}</span>
            ))}
          </div>

          <div className="mt-5 space-y-3">
            {result.top.map((m, i) => {
              const pay = referencePayFor(m.career.title)
              return (
                <div key={m.career.id} className="card flex gap-4 p-4">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 font-display text-[17px] font-bold text-brand-700">{i + 1}</div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-[17px] font-bold text-ink">{m.career.title}</div>
                    <div className="text-[13px] text-slate">{m.career.industry} · {m.career.months[0]}-{m.career.months[1]} months to get ready{m.career.regulated ? ' · needs a licence or registration' : ''}</div>
                    {pay && <div className="mt-0.5 text-[12.5px] text-emerald-700" title={`UK occupation: ${pay.occupation}. ONS ASHE 2025.`}>UK pay: {describePay(pay)} a year</div>}
                    <div className="mt-1 text-[13px] text-ink/85">{m.career.entry}</div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="card mt-6 p-5">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand-600" />
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-ink">Keep these results</div>
                {leadState === 'saved' ? (
                  <p className="mt-1 flex items-center gap-2 text-[14px] text-emerald-700"><Check className="h-4 w-4" /> Thanks {lead.name.split(' ')[0]}, we’ve saved your details. Create your free profile with the same email to pick up where you left off.</p>
                ) : (
                  <>
                    <p className="mt-0.5 text-[13.5px] text-slate">Leave your name and email so we can save your first results and let you know when your profile is ready.</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <Input placeholder="Your name" autoComplete="name" value={lead.name} onChange={e => setLead(l => ({ ...l, name: e.target.value }))} />
                      <Input placeholder="Email address" type="email" autoComplete="email" value={lead.email} onChange={e => setLead(l => ({ ...l, email: e.target.value }))} />
                    </div>
                    <div className="mt-2"><Input placeholder="What you do now (optional)" value={lead.currentRole} onChange={e => setLead(l => ({ ...l, currentRole: e.target.value }))} /></div>
                    <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={lead.website} onChange={e => setLead(l => ({ ...l, website: e.target.value }))} />
                    <label className="mt-3 flex items-start gap-2 text-[12.5px] text-slate">
                      <input type="checkbox" className="mt-0.5" checked={lead.consent} onChange={e => setLead(l => ({ ...l, consent: e.target.checked }))} />
                      <span>I’m happy for Youbility to keep my name, email and these career results to contact me about my profile. I can ask for them to be deleted at any time. We never sell your data.</span>
                    </label>
                    {leadError && <p className="mt-2 text-[13px] font-medium text-red-600">{leadError}</p>}
                    <div className="mt-3"><Btn onClick={saveLead} loading={leadState === 'saving'}>Save my results</Btn></div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="card mt-6 bg-brand-50/50 p-5">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand-600" />
              <div>
                <div className="font-semibold text-ink">Want the full picture?</div>
                <p className="mt-0.5 text-[13.5px] text-slate">The full assessment adds real examples from your work, your motivations and practical needs. You get your capability map, hidden strengths and a 30/60/90-day plan. Your ten answers carry over, so you won’t repeat them.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Btn onClick={continueFull} loading={busy}>Continue to the full assessment <ArrowRight className="h-4 w-4" /></Btn>
                  <Btn variant="outline" onClick={() => { setIndex(0); setAnswers({}) }}>Start again</Btn>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 flex items-start gap-2 text-[12px] text-slate"><Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" /> A career discovery taster, not a validated psychometric test. It doesn’t predict career success. <Compass className="hidden" /></p>
        </motion.div>
      )}
    </div>
  )
}
