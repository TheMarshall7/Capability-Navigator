'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Copy, Pickaxe, Plus, Search, Tag, Trash2 } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Sheet, Field, EmptyState } from '@/components/ui/Sheet'
import { StorageNote } from '@/components/ui/StorageNote'
import { PageGuide } from '@/components/motion/PageGuide'
import { Stagger, StaggerItem } from '@/components/motion'
import { useItems } from '@/lib/use-items'
import type { Story } from '@/lib/records'

const blank: Story = { title: '', situation: '', task: '', action: '', result: '', capability: '' }

export default function StoriesPage() {
  const { items, add, update, remove, mode } = useItems<Story>('story')
  const [q, setQ] = useState('')
  const [tag, setTag] = useState('')
  const [editing, setEditing] = useState<{ id?: string; data: Story } | null>(null)
  const [copied, setCopied] = useState('')

  const tags = useMemo(() => Array.from(new Set(items.map(i => i.data.capability).filter(Boolean))) as string[], [items])
  const shown = items.filter(i => (!tag || i.data.capability === tag) && (!q || JSON.stringify(i.data).toLowerCase().includes(q.toLowerCase())))

  const copy = async (id: string, s: Story) => {
    try {
      await navigator.clipboard.writeText(`Situation: ${s.situation}\nTask: ${s.task}\nAction: ${s.action}\nResult: ${s.result}`)
      setCopied(id)
      setTimeout(() => setCopied(''), 1500)
    } catch { /* blocked */ }
  }
  const set = (p: Partial<Story>) => setEditing(e => (e ? { ...e, data: { ...e.data, ...p } } : e))
  const save = async () => {
    if (!editing) return
    if (editing.id) await update(editing.id, editing.data)
    else await add(editing.data)
    setEditing(null)
  }

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow={<><BookOpen className="h-3.5 w-3.5" /> STAR story bank</>}
        title="Your interview stories"
        subtitle="Real examples, structured and tagged by skill, so you always have the right story ready."
        aside={<Btn onClick={() => setEditing({ data: { ...blank } })} className="!bg-white !from-white !to-white !text-brand-700"><Plus className="h-4 w-4" /> Add story</Btn>}
        className="!mb-6"
      />
      <PageGuide
        id="stories"
        className="mb-6"
        title="Building your story bank"
        encouragement="Aim for 8 to 10 stories, they’ll cover almost any question."
        steps={[
          { icon: <Pickaxe />, title: 'Mine your achievements', text: 'Use the Achievement Miner or STAR Story Builder, save the story here with one click.' },
          { icon: <Plus />, title: 'Or write one yourself', text: 'Press “Add story” and fill in the four boxes: Situation, Task, Action, Result.' },
          { icon: <Tag />, title: 'Tag by skill', text: 'Add the skill it proves, like “leadership”, so you can find it fast.' },
          { icon: <Search />, title: 'Before an interview', text: 'Filter by the skills in the job advert and rehearse those stories out loud.' },
        ]}
      />
      <StorageNote mode={mode} />

      {items.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search your stories" className="!pl-9" />
          </div>
          {['', ...tags].map(t => (
            <button key={t || 'all'} type="button" onClick={() => setTag(t)} className={clsx('rounded-full border px-3 py-1.5 text-[13px] font-medium cursor-pointer', tag === t ? 'border-brand-500 bg-brand-600 text-white' : 'border-line bg-white text-ink')}>{t || 'All'}</button>
          ))}
        </div>
      )}

      {mode !== 'loading' && !items.length ? (
        <EmptyState icon={<BookOpen />} title="No stories yet" text="Turn your experience into interview-ready stories in a couple of minutes."
          action={<div className="flex flex-wrap justify-center gap-2"><Link href="/tools/achievement-miner"><Btn><Pickaxe className="h-4 w-4" /> Mine an achievement</Btn></Link><Btn variant="outline" onClick={() => setEditing({ data: { ...blank } })}>Write one myself</Btn></div>} />
      ) : (
        <Stagger className="grid gap-4 md:grid-cols-2">
          {shown.map(it => (
            <StaggerItem key={it.id}>
              <div className="card card-hover h-full p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-display text-[16px] font-bold text-ink">{it.data.title || 'Untitled story'}</div>
                  {it.data.capability && <span className="flex-shrink-0 rounded-full bg-sky-light px-2.5 py-0.5 text-[11.5px] font-semibold text-sky">{it.data.capability}</span>}
                </div>
                <div className="mt-3 space-y-1.5 text-[13.5px]">
                  {(['situation', 'task', 'action', 'result'] as const).map(k => (
                    <p key={k} className="m-0 line-clamp-2 text-slate"><b className="mr-1 text-brand-700">{k[0].toUpperCase()}</b>{it.data[k]}</p>
                  ))}
                </div>
                <div className="mt-4 flex gap-1.5">
                  <Btn size="sm" variant="outline" onClick={() => setEditing({ id: it.id, data: it.data })}>Open</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => copy(it.id, it.data)}><Copy className="h-4 w-4" /> {copied === it.id ? 'Copied' : 'Copy'}</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => remove(it.id)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Btn>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Your story' : 'New story'}>
        {editing && (
          <>
            <Field label="Title"><Input value={editing.data.title} onChange={e => set({ title: e.target.value })} placeholder="e.g. Turning round the Year 9 results" /></Field>
            <Field label="Skill it proves"><Input value={editing.data.capability || ''} onChange={e => set({ capability: e.target.value })} placeholder="e.g. Stakeholder management" /></Field>
            <Field label="Situation" hint="Where were you and what was going on?"><Textarea value={editing.data.situation} onChange={e => set({ situation: e.target.value })} /></Field>
            <Field label="Task" hint="What needed to happen, and what was your part?"><Textarea value={editing.data.task} onChange={e => set({ task: e.target.value })} /></Field>
            <Field label="Action" hint="What did YOU do? Use “I”, not “we”."><Textarea value={editing.data.action} onChange={e => set({ action: e.target.value })} /></Field>
            <Field label="Result" hint="What changed? Add numbers if you can."><Textarea value={editing.data.result} onChange={e => set({ result: e.target.value })} /></Field>
            <Btn onClick={save}>Save story</Btn>
          </>
        )}
      </Sheet>
    </div>
  )
}
