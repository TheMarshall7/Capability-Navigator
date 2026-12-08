'use client'
import { learnFromText } from '@/lib/brain-client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, CheckCircle2, HeartPulse, Sparkles, Sun, Zap } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Textarea } from '@/components/ui/Textarea'
import { Field } from '@/components/ui/Sheet'
import { StorageNote } from '@/components/ui/StorageNote'
import { PageGuide } from '@/components/motion/PageGuide'
import { Sparkline } from '@/components/motion'
import { AiWorking } from '@/components/motion/AiWorking'
import { celebrate } from '@/components/motion/celebrate'
import { useItems } from '@/lib/use-items'
import { callAi } from '@/lib/ai-client'
import type { CheckIn } from '@/lib/records'

const SCALE = [
  { v: 1, e: '😣', l: 'Very low' },
  { v: 2, e: '😕', l: 'Low' },
  { v: 3, e: '😐', l: 'OK' },
  { v: 4, e: '🙂', l: 'Good' },
  { v: 5, e: '😄', l: 'Great' },
]

function Scale({ label, value, onChange, icon }: { label: string; value: number; onChange: (v: number) => void; icon: React.ReactNode }) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center gap-2 text-[14.5px] font-semibold text-ink">{icon}{label}</div>
      <div className="flex gap-2">
        {SCALE.map(s => (
          <button key={s.v} type="button" onClick={() => onChange(s.v)} title={s.l} aria-label={`${label}: ${s.l}`}
            className={clsx('flex flex-1 flex-col items-center gap-1 rounded-xl border py-2.5 cursor-pointer transition-all', value === s.v ? 'border-brand-500 bg-brand-50 scale-105 shadow-glow' : 'border-line bg-white hover:border-brand-200')}>
            <span className="text-[24px]">{s.e}</span>
            <span className="text-[11px] text-slate">{s.l}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function CheckInPage() {
  const { items, add, mode } = useItems<CheckIn>('checkin')
  const [form, setForm] = useState<CheckIn>({ confidence: 3, energy: 3, wins: '', blockers: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const latest = items[0]
  const thisWeek = latest && Date.now() - new Date(latest.created_at).getTime() < 6 * 24 * 3600 * 1000

  const submit = async () => {
    setLoading(true)
    setError('')
    try {
      const history = items.slice(0, 4).map(i => `${i.created_at.slice(0, 10)} conf ${i.data.confidence} energy ${i.data.energy}: ${i.data.wins}`).join('; ')
      const { data } = await callAi<CheckIn['coach']>('checkin', { ...form, history })
      await add({ ...form, coach: data })
      learnFromText('Weekly check-in', `Win this week: ${form.wins}
What is getting in the way: ${form.blockers}`)
      celebrate(null, data?.tone === 'celebrate' ? 40 : 16)
      setForm({ confidence: 3, energy: 3, wins: '', blockers: '' })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const conf = [...items].reverse().map(i => i.data.confidence)
  const energy = [...items].reverse().map(i => i.data.energy)

  return (
    <div className="page-shell-medium">
      <PageHeader eyebrow={<><HeartPulse className="h-3.5 w-3.5" /> Weekly check-in</>} title="How’s it going this week?" subtitle="Two minutes. Your coach reads it and sends back encouragement and a small plan for the week." className="!mb-6" />
      <PageGuide
        id="checkin"
        className="mb-6"
        title="Your weekly check-in"
        encouragement="Low weeks are normal. Showing up is what counts."
        steps={[
          { icon: <Sun />, title: 'Tap how you feel', text: 'Pick a face for confidence and for energy. There’s no wrong answer.' },
          { icon: <Sparkles />, title: 'Note a win and a blocker', text: 'Even tiny wins count, sent one message, finished one module.' },
          { icon: <Bot />, title: 'Get your coach’s reply', text: 'You get encouragement and three small actions for the week. If you’re low, the plan gets smaller.' },
        ]}
      />
      <StorageNote mode={mode} />

      {thisWeek && latest?.data.coach && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 overflow-hidden rounded-2xl bg-ink-gradient p-6 text-white shadow-lift">
          <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-white/80"><Bot className="h-4 w-4" /> Your coach · this week</div>
          <p className="text-[16px] leading-relaxed">{latest.data.coach.message}</p>
          <div className="mt-4 space-y-2">
            {latest.data.coach.actions.map(a => <div key={a} className="flex gap-2 rounded-xl bg-white/10 p-3 text-[14px]"><CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />{a}</div>)}
          </div>
        </motion.div>
      )}

      <div className="card mb-6 p-5 sm:p-6" data-tour="checkin-form">
        <Scale label="Confidence" value={form.confidence} onChange={v => setForm({ ...form, confidence: v })} icon={<Sun className="h-4 w-4 text-amber-500" />} />
        <Scale label="Energy" value={form.energy} onChange={v => setForm({ ...form, energy: v })} icon={<Zap className="h-4 w-4 text-brand-500" />} />
        <Field label="A win this week (however small)"><Textarea value={form.wins} onChange={e => setForm({ ...form, wins: e.target.value })} placeholder="e.g. I finally updated my LinkedIn headline" /></Field>
        <Field label="What’s getting in the way?"><Textarea value={form.blockers} onChange={e => setForm({ ...form, blockers: e.target.value })} placeholder="e.g. No time after work, feeling unsure" /></Field>
        {error && <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <Btn onClick={submit} loading={loading}>{!loading && <Bot className="h-4 w-4" />} Send to my coach</Btn>
      </div>
      {loading && <div className="card mb-6 py-8 text-center"><AiWorking size={110} /><p className="mt-4 text-sm text-slate">Your coach is reading your check-in…</p></div>}

      {items.length > 1 && (
        <div className="card mb-6 grid gap-4 p-5 sm:grid-cols-2">
          <div><div className="text-[13px] font-semibold text-ink">Confidence trend</div><Sparkline points={conf} width={220} height={50} color="#F59E0B" /></div>
          <div><div className="text-[13px] font-semibold text-ink">Energy trend</div><Sparkline points={energy} width={220} height={50} /></div>
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-[17px] font-bold">Past check-ins</h2>
          {items.map(it => (
            <div key={it.id} className="card p-4">
              <div className="flex flex-wrap items-center gap-3 text-[13px] text-slate">
                <b className="text-ink">{new Date(it.created_at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</b>
                <span>Confidence {SCALE[it.data.confidence - 1]?.e}</span>
                <span>Energy {SCALE[it.data.energy - 1]?.e}</span>
              </div>
              {it.data.wins && <p className="m-0 mt-1.5 text-[13.5px]">🏆 {it.data.wins}</p>}
              {it.data.coach && <p className="m-0 mt-1.5 text-[13px] italic text-slate">Coach: {it.data.coach.message}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
