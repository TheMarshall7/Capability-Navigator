'use client'
import { useMemo, useState } from 'react'
import { Clock, NotebookPen, Plus, Sparkles, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Field, EmptyState } from '@/components/ui/Sheet'
import { StorageNote } from '@/components/ui/StorageNote'
import { PageGuide } from '@/components/motion/PageGuide'
import { CountUp, Sparkline, Stagger, StaggerItem } from '@/components/motion'
import { celebrate } from '@/components/motion/celebrate'
import { useItems } from '@/lib/use-items'
import type { JournalEntry } from '@/lib/records'

function weekOf(d = new Date()) {
  const x = new Date(d)
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  return x.toISOString().slice(0, 10)
}

export default function JournalPage() {
  const { items, add, remove, mode } = useItems<JournalEntry>('journal')
  const [draft, setDraft] = useState<JournalEntry>({ learned: '', applied: '', capability: '', minutes: 30, week: weekOf() })

  const totalMins = items.reduce((a, b) => a + (Number(b.data.minutes) || 0), 0)
  const weeks = useMemo(() => {
    const m = new Map<string, number>()
    for (let i = 7; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i * 7)
      m.set(weekOf(d), 0)
    }
    items.forEach(it => m.has(it.data.week) && m.set(it.data.week, (m.get(it.data.week) || 0) + (Number(it.data.minutes) || 0)))
    return Array.from(m.values())
  }, [items])

  const save = async () => {
    if (!draft.learned.trim()) return
    await add(draft)
    setDraft({ learned: '', applied: '', capability: draft.capability, minutes: 30, week: weekOf() })
    celebrate(null, 14)
  }

  return (
    <div className="page-shell">
      <PageHeader eyebrow={<><NotebookPen className="h-3.5 w-3.5" /> Learning journal</>} title="What you’re learning" subtitle="A few lines a week. It turns into evidence for your CV, interviews and readiness." className="!mb-6" />
      <PageGuide
        id="journal"
        className="mb-6"
        title="Keeping a learning journal"
        encouragement="Two minutes a week is enough."
        steps={[
          { icon: <NotebookPen />, title: 'Write what you learned', text: 'One or two sentences, a course module, a podcast, a new tool you tried.' },
          { icon: <Sparkles />, title: 'Note how you used it', text: 'Did you apply it anywhere? This is what impresses employers.' },
          { icon: <Clock />, title: 'Add the time', text: 'Your learning hours build up on the chart, proof of commitment.' },
        ]}
      />
      <StorageNote mode={mode} />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-4"><div className="text-[12px] font-semibold text-slate">Entries</div><div className="font-display text-[28px] font-extrabold"><CountUp value={items.length} /></div></div>
        <div className="card p-4"><div className="text-[12px] font-semibold text-slate">Hours learning</div><div className="font-display text-[28px] font-extrabold"><CountUp value={Math.round(totalMins / 6) / 10} decimals={1} /></div></div>
        <div className="card flex items-center justify-between p-4"><div><div className="text-[12px] font-semibold text-slate">Last 8 weeks</div><div className="text-[12px] text-slate">minutes per week</div></div><Sparkline points={weeks} width={110} height={40} /></div>
      </div>

      <div className="card mb-6 p-5" data-tour="journal-form">
        <Field label="This week I learned…"><Textarea value={draft.learned} onChange={e => setDraft({ ...draft, learned: e.target.value })} placeholder="e.g. How to storyboard an e-learning module" /></Field>
        <Field label="…and I used it by (optional)"><Textarea value={draft.applied || ''} onChange={e => setDraft({ ...draft, applied: e.target.value })} placeholder="e.g. Storyboarding a 5-minute module for my portfolio" /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Skill"><Input value={draft.capability || ''} onChange={e => setDraft({ ...draft, capability: e.target.value })} placeholder="e.g. Instructional design" /></Field>
          <Field label="Minutes spent"><Input type="number" value={draft.minutes || ''} onChange={e => setDraft({ ...draft, minutes: Number(e.target.value) })} /></Field>
        </div>
        <Btn onClick={save}><Plus className="h-4 w-4" /> Add entry</Btn>
      </div>

      {mode !== 'loading' && !items.length ? (
        <EmptyState icon={<NotebookPen />} title="Your journal is empty" text="Add your first entry above, even something small counts." />
      ) : (
        <Stagger className="space-y-3">
          {items.map(it => (
            <StaggerItem key={it.id}>
              <div className="card flex gap-4 p-4">
                <div className="w-20 flex-shrink-0 text-[12px] font-semibold text-brand-600">w/c {new Date(it.data.week).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div>
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-[14px] text-ink">{it.data.learned}</p>
                  {it.data.applied && <p className="m-0 mt-1 text-[13px] text-slate">Used it: {it.data.applied}</p>}
                  <div className="mt-2 flex gap-2 text-[11.5px]">
                    {it.data.capability && <span className="rounded-full bg-sky-light px-2 py-0.5 font-semibold text-sky">{it.data.capability}</span>}
                    {it.data.minutes ? <span className="rounded-full bg-canvas px-2 py-0.5 text-slate">{it.data.minutes} min</span> : null}
                  </div>
                </div>
                <button type="button" aria-label="Delete" onClick={() => remove(it.id)} className="self-start rounded-md border-none bg-transparent p-1 text-slate hover:text-red-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  )
}
