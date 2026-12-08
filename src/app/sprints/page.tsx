'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarCheck, Check, Flag, Flame, Play, Target, Trash2 } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/Sheet'
import { StorageNote } from '@/components/ui/StorageNote'
import { PageGuide } from '@/components/motion/PageGuide'
import { ProgressRing } from '@/components/motion'
import { AiWorking } from '@/components/motion/AiWorking'
import { celebrate } from '@/components/motion/celebrate'
import { callAi } from '@/lib/ai-client'
import { useItems, type Item } from '@/lib/use-items'
import { useUserBasics } from '@/lib/use-user-basics'
import type { Sprint } from '@/lib/records'

function SprintCard({ s, onToggle, onRemove }: { s: Item<Sprint>; onToggle: (day: number, el: Element) => void; onRemove: () => void }) {
  const done = s.data.days.filter(d => d.done).length
  const pct = Math.round((done / s.data.days.length) * 100)
  const dayNumber = Math.min(30, Math.floor((Date.now() - new Date(s.data.startedAt).getTime()) / 864e5) + 1)
  const todayTask = s.data.days.find(d => !d.done) || s.data.days[s.data.days.length - 1]
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-5 bg-ink-gradient p-5 text-white">
        <ProgressRing value={pct} size={92} stroke={8} color="#FFFFFF" track="rgba(255,255,255,.22)" light sublabel="done" />
        <div className="min-w-0 flex-1">
          <div className="text-[12px] font-semibold uppercase tracking-wider text-white/75">30-day sprint · day {dayNumber}</div>
          <div className="font-display text-[22px] font-extrabold">{s.data.skill}</div>
          {s.data.pathway && <div className="text-[13px] text-white/80">for {s.data.pathway}</div>}
        </div>
        <button type="button" aria-label="Delete sprint" onClick={onRemove} className="rounded-lg border-none bg-white/10 p-2 text-white/80 hover:bg-white/20 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
      </div>
      {todayTask && !todayTask.done && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line bg-brand-50/60 p-4">
          <Flame className="h-5 w-5 text-amber-500" />
          <div className="min-w-0 flex-1"><div className="text-[12px] font-bold uppercase text-brand-700">Next up · {todayTask.minutes} min</div><div className="text-[14.5px] font-medium">{todayTask.task}</div></div>
          <Btn size="sm" onClick={e => onToggle(todayTask.day, e.currentTarget)}><Check className="h-4 w-4" /> Done</Btn>
        </div>
      )}
      <div className="grid grid-cols-6 gap-1.5 p-4 sm:grid-cols-10">
        {s.data.days.map(d => (
          <button
            key={d.day}
            type="button"
            title={`Day ${d.day}: ${d.task}`}
            onClick={e => onToggle(d.day, e.currentTarget)}
            className={clsx('flex aspect-square items-center justify-center rounded-lg border text-[12px] font-bold cursor-pointer transition-all', d.done ? 'border-transparent bg-brand-gradient text-white' : 'border-line bg-white text-slate hover:border-brand-300')}
          >
            {d.done ? <Check className="h-3.5 w-3.5" /> : d.day}
          </button>
        ))}
      </div>
      <div className="flex gap-2 border-t border-line p-4 text-[13.5px]"><Flag className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-600" /><span><b>Final project:</b> {s.data.project}</span></div>
    </div>
  )
}

export default function SprintsPage() {
  const basics = useUserBasics()
  const { items, add, update, remove, mode } = useItems<Sprint>('sprint')
  const [skill, setSkill] = useState('')
  const [pathway, setPathway] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { if (basics.topPathway && !pathway) setPathway(basics.topPathway) }, [basics.topPathway]) // eslint-disable-line react-hooks/exhaustive-deps
  const gaps = basics.pathways.find(p => p.title === pathway)?.missing || []

  const start = async (sk = skill) => {
    if (!sk.trim()) return
    setLoading(true); setError('')
    try {
      const { data } = await callAi<{ days: Sprint['days']; project: string }>('sprint', { skill: sk, pathway })
      await add({ skill: sk, pathway, days: data.days, project: data.project, startedAt: new Date().toISOString() })
      setSkill('')
      celebrate(null, 24)
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong') } finally { setLoading(false) }
  }

  const toggle = async (s: Item<Sprint>, day: number, el: Element) => {
    const days = s.data.days.map(d => (d.day === day ? { ...d, done: !d.done } : d))
    const nowDone = days.find(d => d.day === day)?.done
    await update(s.id, { days })
    if (nowDone) celebrate(el, days.every(d => d.done) ? 80 : 12)
  }

  return (
    <div className="page-shell">
      <PageHeader eyebrow={<><CalendarCheck className="h-3.5 w-3.5" /> 30-day skill sprints</>} title="One skill. 15 minutes a day." subtitle="Pick a gap to close. You’ll get a small daily task for 30 days and a portfolio project at the end." className="!mb-6" />
      <PageGuide
        id="sprints"
        className="mb-6"
        title="Running a skill sprint"
        encouragement="Missed a day? Just pick up where you left off."
        steps={[
          { icon: <Target />, title: 'Choose a skill', text: 'Tap one of your gaps, or type any skill you want to build.' },
          { icon: <Play />, title: 'Get your 30-day plan', text: 'Each day has one small task of about 15 minutes, using free resources where possible.' },
          { icon: <Check />, title: 'Tick off each day', text: 'Press “Done” on today’s task. Your progress ring fills up as you go.' },
          { icon: <Flag />, title: 'Finish with a project', text: 'The last days build a small project you can add to your portfolio.' },
        ]}
      />
      <StorageNote mode={mode} />

      <div className="card mb-6 p-5" data-tour="sprint-start">
        <div className="mb-3 font-display text-[16px] font-bold">Start a new sprint</div>
        {gaps.length > 0 && <div className="mb-3 flex flex-wrap gap-2">{gaps.slice(0, 6).map(g => <Btn key={g} size="sm" variant="outline" onClick={() => start(g)} disabled={loading}>{g}</Btn>)}</div>}
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <Input value={skill} onChange={e => setSkill(e.target.value)} placeholder="Or type a skill, e.g. Excel pivot tables" />
          <Input value={pathway} onChange={e => setPathway(e.target.value)} placeholder="For which role?" />
          <Btn onClick={() => start()} loading={loading}><Play className="h-4 w-4" /> Start sprint</Btn>
        </div>
        {error && <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      </div>
      {loading && <div className="card mb-6 py-8 text-center"><AiWorking size={110} /><p className="mt-3 text-sm text-slate">Planning your 30 days…</p></div>}

      {mode !== 'loading' && !items.length && !loading ? (
        <EmptyState icon={<CalendarCheck />} title="No sprints yet" text="Pick one skill above. Small daily steps close gaps faster than big weekend sessions." />
      ) : (
        <div className="space-y-5">
          {items.map(s => (
            <motion.div key={s.id} layout><SprintCard s={s} onToggle={(d, el) => toggle(s, d, el)} onRemove={() => remove(s.id)} /></motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
