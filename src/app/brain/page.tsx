'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { Brain, BookOpen, Compass, Briefcase, Dumbbell, HeartPulse, Lock, MessageSquareHeart, Pin, PinOff, Plus, RefreshCw, Sparkles, Trash2, Wand2 } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Toggle } from '@/components/ui/Toggle'
import { EmptyState } from '@/components/ui/Sheet'
import { StorageNote } from '@/components/ui/StorageNote'
import { PageGuide } from '@/components/motion/PageGuide'
import { CountUp, LiveDot, Stagger, StaggerItem } from '@/components/motion'
import { useItems } from '@/lib/use-items'
import { assessmentSummary } from '@/lib/assessment/digest'
import type { AssessmentRecord } from '@/lib/assessment/report-types'
import { FACT_KINDS, MAX_FACTS, type BrainData, type BrainFact, type FactKind } from '@/lib/brain-types'

const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`)
const KIND_ORDER: FactKind[] = ['goal', 'achievement', 'skill', 'value', 'preference', 'constraint', 'context', 'avoid']

export default function BrainPage() {
  const brain = useItems<BrainData>('brain')
  const stories = useItems<object>('story')
  const apps = useItems<object>('application')
  const practice = useItems<object>('practice')
  const checkins = useItems<object>('checkin')
  const feedback = useItems<{ rating: number }>('ai_feedback')
  const assessment = useItems<AssessmentRecord>('assessment')
  const fromAssessment = assessmentSummary(assessment.items[0]?.data)

  const record = brain.items[0]
  const data: BrainData = record?.data ?? { facts: [] }
  const enabled = data.enabled !== false
  const [text, setText] = useState('')
  const [kind, setKind] = useState<FactKind>('achievement')

  const save = async (next: BrainData) => {
    const payload = { ...next, updatedAt: new Date().toISOString() }
    if (record) await brain.update(record.id, payload)
    else await brain.add(payload)
  }
  const setFacts = (facts: BrainFact[]) => save({ ...data, facts })

  const addFact = async () => {
    const t = text.trim()
    if (t.length < 4) return
    await setFacts([{ id: uid(), text: t.slice(0, 220), kind, source: 'You added this', pinned: true, at: new Date().toISOString() }, ...data.facts].slice(0, MAX_FACTS))
    setText('')
  }

  const grouped = useMemo(() => {
    const m = new Map<FactKind, BrainFact[]>()
    for (const f of data.facts) m.set(f.kind, [...(m.get(f.kind) ?? []), f])
    m.forEach(list => list.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.at.localeCompare(a.at)))
    return KIND_ORDER.filter(k => m.has(k)).map(k => [k, m.get(k)!] as const)
  }, [data.facts])

  const signals = [
    { icon: <BookOpen className="h-4 w-4" />, label: 'STAR stories', n: stories.items.length, href: '/stories' },
    { icon: <Briefcase className="h-4 w-4" />, label: 'Applications', n: apps.items.length, href: '/tracker' },
    { icon: <Dumbbell className="h-4 w-4" />, label: 'Practice scores', n: practice.items.length, href: '/practice' },
    { icon: <HeartPulse className="h-4 w-4" />, label: 'Check-ins', n: checkins.items.length, href: '/checkin' },
    { icon: <MessageSquareHeart className="h-4 w-4" />, label: 'Feedback given', n: feedback.items.length, href: '/tools' },
  ]

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow={<><Brain className="h-3.5 w-3.5" /> Your AI memory</>}
        title="What Youbility knows about you"
        subtitle="Every AI answer uses this, so the more it knows, the more personal and accurate your results get. You’re in control: edit, pin or delete anything."
        className="!mb-6"
      />
      <PageGuide
        id="brain"
        className="mb-6"
        title="How your AI memory works"
        encouragement="It only remembers what you tell it."
        steps={[
          { icon: <Wand2 />, title: 'It learns as you go', text: 'When you use a tool, Youbility notes useful facts you typed, like achievements, goals and limits.' },
          { icon: <Sparkles />, title: 'Every answer gets smarter', text: 'Those facts, plus your stories and progress, go into every AI answer so it is about you, not anyone.' },
          { icon: <Lock />, title: 'You stay in control', text: 'Pin what matters most, delete anything, or switch memory off completely.' },
        ]}
      />
      <StorageNote mode={brain.mode} />

      <div className="mb-6 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        {/* Status + controls */}
        <div className="card relative overflow-clip p-6" data-tour="brain-status">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-brand-100/60 blur-2xl" />
          <div className="relative flex items-center gap-4">
            <motion.div
              className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow"
              animate={enabled ? { scale: [1, 1.05, 1] } : {}}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Brain className="h-8 w-8" />
            </motion.div>
            <div>
              <div className="flex items-center gap-2 text-[13px] font-semibold text-slate">
                {enabled ? <><LiveDot /> Memory is on</> : <><span className="h-2 w-2 rounded-full bg-slate-300" /> Memory is off</>}
              </div>
              <div className="font-display text-[32px] font-extrabold leading-tight text-ink"><CountUp value={data.facts.length} /> <span className="text-[16px] font-semibold text-slate">things remembered</span></div>
            </div>
          </div>
          <div className="relative mt-5 space-y-3.5 border-t border-line pt-4">
            <div className="flex items-center gap-3">
              <div className="flex-1"><div className="text-[14px] font-medium">Use my memory in AI answers</div><div className="text-[12.5px] text-slate">Off means answers only use your profile and what you type.</div></div>
              <Toggle on={enabled} onChange={v => save({ ...data, enabled: v })} label="Use memory" />
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1"><div className="text-[14px] font-medium">Include my learning journal</div><div className="text-[12.5px] text-slate">Off by default, your journal is private unless you choose.</div></div>
              <Toggle on={!!data.useJournal} onChange={v => save({ ...data, useJournal: v })} label="Include journal" />
            </div>
          </div>
        </div>

        {/* Other signals */}
        <div className="card p-6">
          <div className="mb-1 font-semibold">Also used to personalise answers</div>
          <p className="mb-4 text-[13px] text-slate">Youbility reads these live from the rest of the app.</p>
          <div className="space-y-1.5">
            {signals.map(s => (
              <Link key={s.label} href={s.href} className="flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] text-ink no-underline hover:bg-canvas">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">{s.icon}</span>
                <span className="flex-1">{s.label}</span>
                <span className={clsx('rounded-full px-2.5 py-0.5 text-[12.5px] font-bold', s.n ? 'bg-brand-600 text-white' : 'bg-slate-50 text-slate')}>{s.n}</span>
              </Link>
            ))}
            <Link href={fromAssessment ? '/assessment/report' : '/assessment'} className="flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] text-ink no-underline hover:bg-canvas"
              title="Your interest code, working style, values and measured personality (16-type personality and Big Five) shape career suggestions and pathway scores. Your People Style and Enneagram type only shape how advice is given.">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Compass className="h-4 w-4" /></span>
              <span className="flex-1">Career assessment</span>
              <span className={clsx('rounded-full px-2.5 py-0.5 text-[12.5px] font-bold', fromAssessment ? 'bg-brand-600 text-white' : 'bg-slate-50 text-slate')}>
                {fromAssessment ? [fromAssessment.code, fromAssessment.mbti, fromAssessment.disc && `People Style ${fromAssessment.disc}`, fromAssessment.enneagram && `Type ${fromAssessment.enneagram}`].filter(Boolean).join(' · ') : 'Not taken'}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Add a fact */}
      <div className="card mb-6 p-5" data-tour="brain-add">
        <div className="mb-3 font-semibold">Tell it something useful</div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select aria-label="Type of fact" value={kind} onChange={e => setKind(e.target.value as FactKind)} className="rounded-xl border border-line bg-white px-3 py-2.5 text-[14px] text-ink sm:w-52">
            {KIND_ORDER.filter(k => k !== 'avoid').map(k => <option key={k} value={k}>{FACT_KINDS[k].label}</option>)}
            <option value="avoid">Things to avoid</option>
          </select>
          <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && addFact()} maxLength={220}
            placeholder="e.g. Trained 15 new starters a year as a senior carer"
            className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-brand-400" />
          <Btn onClick={addFact} disabled={text.trim().length < 4}><Plus className="h-4 w-4" /> Add</Btn>
        </div>
        <p className="mt-2 text-[12.5px] text-slate">{FACT_KINDS[kind].hint}. Facts you add are pinned so they’re always used.</p>
      </div>

      {data.updatedAt && (
        <Link href="/pathways" className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 no-underline hover:border-brand-300">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card"><RefreshCw className="h-4 w-4" /></span>
          <span className="min-w-[180px] flex-1"><span className="block text-[14px] font-semibold text-ink">Your pathway matches update from this</span><span className="block text-[12.5px] text-slate">Changes here re-score and re-rank your pathways automatically next time you open them.</span></span>
          <span className="text-[13px] font-semibold text-brand-600">See my matches →</span>
        </Link>
      )}

      {/* Facts */}
      {!data.facts.length && brain.mode !== 'loading' ? (
        <EmptyState
          icon={<Brain className="h-6 w-6" />}
          title="Nothing remembered yet"
          text="Use any tool in the Toolkit and Youbility will start learning about you. Or add a fact above."
          action={<Link href="/tools"><Btn>Open the Toolkit</Btn></Link>}
        />
      ) : (
        <Stagger className="grid gap-4 md:grid-cols-2">
          {grouped.map(([k, list]) => (
            <StaggerItem key={k}>
              <div className={clsx('card h-full p-5', k === 'avoid' && 'border-rose-100')}>
                <div className="mb-3 flex items-center justify-between">
                  <div className="font-semibold">{FACT_KINDS[k].label}</div>
                  <span className="text-[12px] text-slate">{list.length}</span>
                </div>
                <ul className="space-y-2 pl-0">
                  <AnimatePresence initial={false}>
                    {list.map(f => (
                      <motion.li key={f.id} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }}
                        className="group flex list-none items-start gap-2 rounded-xl border border-line bg-white px-3 py-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="text-[14px] leading-snug text-ink">{f.text}</div>
                          <div className="mt-0.5 text-[11.5px] text-slate">{f.source} · {new Date(f.at).toLocaleDateString()}</div>
                        </div>
                        <button type="button" aria-label={f.pinned ? 'Unpin' : 'Pin'} title={f.pinned ? 'Pinned: always used' : 'Pin so it is always used'}
                          onClick={() => setFacts(data.facts.map(x => (x.id === f.id ? { ...x, pinned: !x.pinned } : x)))}
                          className={clsx('rounded-lg border-none bg-transparent p-1.5 cursor-pointer', f.pinned ? 'text-brand-600' : 'text-slate-300 hover:text-brand-600')}>
                          {f.pinned ? <Pin className="h-4 w-4" /> : <PinOff className="h-4 w-4" />}
                        </button>
                        <button type="button" aria-label="Delete" onClick={() => setFacts(data.facts.filter(x => x.id !== f.id))}
                          className="rounded-lg border-none bg-transparent p-1.5 text-slate-300 cursor-pointer hover:text-rose-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  )
}
