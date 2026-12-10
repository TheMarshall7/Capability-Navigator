'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { AlarmClock, ArrowRight, Briefcase, ExternalLink, GripVertical, KanbanSquare, Pencil, Plus, Search, Trash2, Wand2 } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Sheet, Field, EmptyState } from '@/components/ui/Sheet'
import { StorageNote } from '@/components/ui/StorageNote'
import { PageGuide } from '@/components/motion/PageGuide'
import { CountUp } from '@/components/motion'
import { celebrate } from '@/components/motion/celebrate'
import { useItems, type Item } from '@/lib/use-items'
import type { AppStage, Application } from '@/lib/records'
import { careerForTitle } from '@/lib/assessment/career-pay'
import { useSignals } from '@/lib/assessment/signals-client'

const STAGES: { id: AppStage; label: string; color: string; hint: string }[] = [
  { id: 'saved', label: 'Saved', color: 'rgb(var(--yb-slate))', hint: 'Jobs you’re interested in' },
  { id: 'applied', label: 'Applied', color: 'rgb(var(--yb-600))', hint: 'Waiting to hear back' },
  { id: 'interviewing', label: 'Interviewing', color: 'rgb(var(--yb-sky))', hint: 'In the process' },
  { id: 'offer', label: 'Offer', color: '#16A34A', hint: 'You did it!' },
  { id: 'rejected', label: 'Not this time', color: '#B45309', hint: 'Learn and move on' },
]

const blank: Application = { title: '', company: '', stage: 'saved' }
const today = () => new Date().toISOString().slice(0, 10)

export default function TrackerPage() {
  const { items, add, update, remove, mode } = useItems<Application>('application')
  const signals = useSignals()
  const [editing, setEditing] = useState<{ id?: string; data: Application } | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overStage, setOverStage] = useState<AppStage | null>(null)

  const byStage = useMemo(() => {
    const m: Record<AppStage, Item<Application>[]> = { saved: [], applied: [], interviewing: [], offer: [], rejected: [] }
    items.forEach(it => m[it.data.stage]?.push(it))
    return m
  }, [items])

  const due = items.filter(it => it.data.followUp && it.data.followUp <= today() && !['offer', 'rejected'].includes(it.data.stage))

  const move = async (id: string, stage: AppStage) => {
    const it = items.find(x => x.id === id)
    if (!it || it.data.stage === stage) return
    await update(id, { stage, appliedAt: stage === 'applied' && !it.data.appliedAt ? today() : it.data.appliedAt })
    // applications, interviews and offers teach matching which careers really suit people
    const kind = stage === 'applied' ? 'apply' : stage === 'interviewing' ? 'interview' : stage === 'offer' ? 'offer' : null
    const career = kind && careerForTitle(it.data.title)
    if (kind && career) signals.record(kind, career)
    if (stage === 'offer') celebrate(null, 60)
    if (stage === 'interviewing') celebrate(null, 24)
  }

  const saveEdit = async () => {
    if (!editing || !editing.data.title.trim()) return
    if (editing.id) await update(editing.id, editing.data)
    else await add({ ...editing.data, appliedAt: editing.data.stage === 'applied' ? today() : undefined })
    setEditing(null)
  }

  const set = (patch: Partial<Application>) => setEditing(e => (e ? { ...e, data: { ...e.data, ...patch } } : e))

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        eyebrow={<><KanbanSquare className="h-3.5 w-3.5" /> Application tracker</>}
        title="Every application in one place"
        subtitle="Drag cards between columns as things move, or tap a card’s arrow. Set follow-up dates so nothing slips."
        aside={<Btn onClick={() => setEditing({ data: { ...blank } })} className="!bg-white !from-white !to-white !text-brand-700"><Plus className="h-4 w-4" /> Add a job</Btn>}
        className="!mb-6"
      />
      <PageGuide
        id="tracker"
        className="mb-6"
        title="Tracking your applications"
        encouragement="Most offers come after 10 to 20 applications. Keep going."
        steps={[
          { icon: <Plus />, title: 'Add a job', text: 'Press “Add a job”, or save one from Live Job Matches.' },
          { icon: <GripVertical />, title: 'Move it along', text: 'Drag the card to the next column, or press the arrow on the card.' },
          { icon: <AlarmClock />, title: 'Set a follow-up', text: 'Add a follow-up date, it appears at the top when it’s due.' },
          { icon: <Wand2 />, title: 'Tailor before applying', text: 'Use “Tailor to this job” to adapt your CV for each one.' },
        ]}
      />
      <StorageNote mode={mode} />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {STAGES.map(s => (
          <div key={s.id} className="card px-4 py-3">
            <div className="text-[12px] font-semibold" style={{ color: s.color }}>{s.label}</div>
            <div className="font-display text-[24px] font-extrabold text-ink"><CountUp value={byStage[s.id].length} /></div>
          </div>
        ))}
      </div>

      {due.length > 0 && (
        <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="mb-2 flex items-center gap-2 font-semibold text-amber-900"><AlarmClock className="h-4 w-4" /> Follow-ups due</div>
          <div className="flex flex-wrap gap-2">
            {due.map(d => (
              <button key={d.id} type="button" onClick={() => setEditing({ id: d.id, data: d.data })} className="rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-[13px] text-amber-900 cursor-pointer">
                {d.data.title} · {d.data.company}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode !== 'loading' && !items.length ? (
        <EmptyState
          icon={<Briefcase />}
          title="No applications yet"
          text="Add a job you’re interested in, or find matches based on your profile."
          action={<div className="flex flex-wrap justify-center gap-2"><Btn onClick={() => setEditing({ data: { ...blank } })}><Plus className="h-4 w-4" /> Add a job</Btn><Link href="/jobs"><Btn variant="outline"><Search className="h-4 w-4" /> Find matches</Btn></Link></div>}
        />
      ) : (
        <div className="grid gap-3 overflow-x-auto pb-2 lg:grid-cols-5" data-tour="tracker-board">
          {STAGES.map((s, si) => (
            <div
              key={s.id}
              onDragOver={e => { e.preventDefault(); setOverStage(s.id) }}
              onDragLeave={() => setOverStage(null)}
              onDrop={() => { if (dragId) move(dragId, s.id); setDragId(null); setOverStage(null) }}
              className={clsx('min-h-[180px] rounded-2xl border p-2.5 transition-colors', overStage === s.id ? 'border-brand-400 bg-brand-50' : 'border-line bg-white/60')}
            >
              <div className="mb-2 flex items-center justify-between px-1.5">
                <span className="flex items-center gap-2 text-[13px] font-bold text-ink"><span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />{s.label}</span>
                <span className="text-[12px] text-slate">{byStage[s.id].length}</span>
              </div>
              <div className="space-y-2">
                {byStage[s.id].map(it => (
                  <motion.div
                    layout
                    key={it.id}
                    draggable
                    onDragStart={() => setDragId(it.id)}
                    className="card cursor-grab p-3 active:cursor-grabbing"
                  >
                    <div className="text-[14px] font-semibold leading-snug text-ink">{it.data.title}</div>
                    <div className="text-[12.5px] text-slate">{it.data.company}</div>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      {it.data.fit != null && <span className="rounded-full bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">{it.data.fit}% fit</span>}
                      {it.data.followUp && <span className={clsx('rounded-full px-2 py-0.5 font-semibold', it.data.followUp <= today() ? 'bg-amber-100 text-amber-800' : 'bg-canvas text-slate')}>Follow up {new Date(it.data.followUp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>}
                    </div>
                    <div className="mt-2 flex items-center gap-1">
                      <button type="button" aria-label="Edit" onClick={() => setEditing({ id: it.id, data: it.data })} className="rounded-md border-none bg-transparent p-1 text-slate hover:text-brand-700 cursor-pointer"><Pencil className="h-3.5 w-3.5" /></button>
                      {it.data.url && <a href={it.data.url} target="_blank" rel="noreferrer" aria-label="Open advert" className="rounded-md p-1 text-slate hover:text-brand-700"><ExternalLink className="h-3.5 w-3.5" /></a>}
                      <button type="button" aria-label="Delete" onClick={() => remove(it.id)} className="rounded-md border-none bg-transparent p-1 text-slate hover:text-red-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                      {si < 3 && (
                        <button type="button" onClick={() => move(it.id, STAGES[si + 1].id)} className="ml-auto inline-flex items-center gap-1 rounded-md border-none bg-brand-50 px-2 py-1 text-[11.5px] font-semibold text-brand-700 cursor-pointer hover:bg-brand-100">
                          {STAGES[si + 1].label} <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
                {!byStage[s.id].length && <p className="px-1.5 py-4 text-center text-[12px] text-slate/70">{s.hint}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit application' : 'Add a job'}>
        {editing && (
          <>
            <Field label="Job title *"><Input value={editing.data.title} onChange={e => set({ title: e.target.value })} placeholder="e.g. Learning Designer" /></Field>
            <Field label="Company"><Input value={editing.data.company} onChange={e => set({ company: e.target.value })} /></Field>
            <Field label="Link to advert"><Input value={editing.data.url || ''} onChange={e => set({ url: e.target.value })} placeholder="https://" /></Field>
            <Field label="Stage">
              <div className="flex flex-wrap gap-2">
                {STAGES.map(s => (
                  <button key={s.id} type="button" onClick={() => set({ stage: s.id })} className={clsx('rounded-xl border px-3 py-1.5 text-[13px] font-medium cursor-pointer', editing.data.stage === s.id ? 'border-brand-500 bg-brand-600 text-white' : 'border-line bg-white')}>{s.label}</button>
                ))}
              </div>
            </Field>
            <Field label="Follow-up date" hint="We’ll remind you at the top of this page."><Input type="date" value={editing.data.followUp || ''} onChange={e => set({ followUp: e.target.value })} /></Field>
            <Field label="Contact person"><Input value={editing.data.contact || ''} onChange={e => set({ contact: e.target.value })} placeholder="Recruiter or hiring manager" /></Field>
            <Field label="Salary"><Input value={editing.data.salary || ''} onChange={e => set({ salary: e.target.value })} /></Field>
            <Field label="Notes"><Textarea value={editing.data.notes || ''} onChange={e => set({ notes: e.target.value })} /></Field>
            <div className="flex gap-2"><Btn onClick={saveEdit}>Save</Btn><Btn variant="ghost" onClick={() => setEditing(null)}>Cancel</Btn></div>
            {editing.data.stage === 'rejected' && (
              <Link href="/tools/rejection-debrief" className="mt-4 block text-[13.5px] font-semibold text-brand-600">Do a quick rejection debrief →</Link>
            )}
          </>
        )}
      </Sheet>
    </div>
  )
}
