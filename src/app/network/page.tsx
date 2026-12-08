'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Coffee, MessageSquare, Pencil, Plus, Send, Trash2, UserPlus, Users } from 'lucide-react'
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
import { useItems } from '@/lib/use-items'
import type { Contact } from '@/lib/records'

const STATUS: { id: Contact['status']; label: string; next: string }[] = [
  { id: 'to-contact', label: 'To contact', next: 'Mark messaged' },
  { id: 'messaged', label: 'Messaged', next: 'They replied' },
  { id: 'replied', label: 'Replied', next: 'We met' },
  { id: 'met', label: 'Met', next: '' },
]
const blank: Contact = { name: '', role: '', status: 'to-contact' }

export default function NetworkPage() {
  const { items, add, update, remove, mode } = useItems<Contact>('contact')
  const [editing, setEditing] = useState<{ id?: string; data: Contact } | null>(null)
  const [filter, setFilter] = useState<Contact['status'] | 'all'>('all')
  const counts = useMemo(() => Object.fromEntries(STATUS.map(s => [s.id, items.filter(i => i.data.status === s.id).length])), [items])
  const replyRate = (counts.replied + counts.met) / Math.max(1, counts.messaged + counts.replied + counts.met)
  const shown = items.filter(i => filter === 'all' || i.data.status === filter)
  const set = (p: Partial<Contact>) => setEditing(e => (e ? { ...e, data: { ...e.data, ...p } } : e))
  const save = async () => {
    if (!editing?.data.name.trim()) return
    if (editing.id) await update(editing.id, editing.data); else await add(editing.data)
    setEditing(null)
  }
  const advance = async (id: string, s: Contact['status']) => {
    const i = STATUS.findIndex(x => x.id === s)
    if (i < STATUS.length - 1) {
      await update(id, { status: STATUS[i + 1].id, date: new Date().toISOString().slice(0, 10) })
      if (STATUS[i + 1].id !== 'messaged') celebrate(null, 20)
    }
  }

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow={<><Users className="h-3.5 w-3.5" /> Networking tracker</>}
        title="Most career changes happen through people"
        subtitle="Keep track of who you’re reaching out to. Write messages with one click and follow each conversation."
        aside={<Btn onClick={() => setEditing({ data: { ...blank } })} className="!bg-white !from-white !to-white !text-brand-700"><UserPlus className="h-4 w-4" /> Add person</Btn>}
        className="!mb-6"
      />
      <PageGuide
        id="network"
        className="mb-6"
        title="Networking without the awkwardness"
        encouragement="Aim for 3 messages a week, replies come."
        steps={[
          { icon: <UserPlus />, title: 'Add people in your target field', text: 'Search LinkedIn for your target job title and add 5 to 10 people here.' },
          { icon: <Pencil />, title: 'Write a genuine message', text: 'Use the Networking Message Writer, it creates a short, personal note in seconds.' },
          { icon: <Send />, title: 'Track replies', text: 'Press the arrow to move each person along: messaged → replied → met.' },
          { icon: <Coffee />, title: 'Have the chat', text: 'Ask about their path and what they’d look for. Then add notes here.' },
        ]}
      />
      <StorageNote mode={mode} />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {STATUS.map(s => <button key={s.id} type="button" onClick={() => setFilter(filter === s.id ? 'all' : s.id)} className={clsx('card px-4 py-3 text-left cursor-pointer', filter === s.id && 'ring-2 ring-brand-500')}><div className="text-[12px] font-semibold text-slate">{s.label}</div><div className="font-display text-[24px] font-extrabold"><CountUp value={counts[s.id] || 0} /></div></button>)}
        <div className="card px-4 py-3"><div className="text-[12px] font-semibold text-slate">Reply rate</div><div className="font-display text-[24px] font-extrabold text-brand-600"><CountUp value={Math.round(replyRate * 100)} suffix="%" /></div></div>
      </div>
      <div className="mb-5"><Link href="/tools/outreach-writer"><Btn variant="outline" size="sm"><MessageSquare className="h-4 w-4" /> Write a networking message</Btn></Link></div>

      {mode !== 'loading' && !items.length ? (
        <EmptyState icon={<Users />} title="No contacts yet" text="Add someone who does the job you want. Three conversations will teach you more than thirty applications." action={<Btn onClick={() => setEditing({ data: { ...blank } })}><Plus className="h-4 w-4" /> Add your first person</Btn>} />
      ) : (
        <div className="space-y-3">
          {shown.map(it => {
            const st = STATUS.find(s => s.id === it.data.status)!
            return (
              <motion.div layout key={it.id} className="card flex flex-wrap items-center gap-4 p-4">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand-gradient font-bold text-white">{it.data.name[0]?.toUpperCase()}</div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-ink">{it.data.name}</div>
                  <div className="text-[13px] text-slate">{it.data.role}{it.data.company ? ` · ${it.data.company}` : ''}</div>
                  {it.data.nextStep && <div className="mt-0.5 text-[12.5px] text-brand-700">Next: {it.data.nextStep}</div>}
                </div>
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[12px] font-semibold text-brand-700">{st.label}</span>
                {st.next && <Btn size="sm" variant="outline" onClick={() => advance(it.id, it.data.status)}>{st.next} <ArrowRight className="h-3.5 w-3.5" /></Btn>}
                <button type="button" aria-label="Edit" onClick={() => setEditing({ id: it.id, data: it.data })} className="rounded-md border-none bg-transparent p-1.5 text-slate hover:text-brand-700 cursor-pointer"><Pencil className="h-4 w-4" /></button>
                <button type="button" aria-label="Delete" onClick={() => remove(it.id)} className="rounded-md border-none bg-transparent p-1.5 text-slate hover:text-red-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
              </motion.div>
            )
          })}
        </div>
      )}

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit contact' : 'Add a person'}>
        {editing && (<>
          <Field label="Name *"><Input value={editing.data.name} onChange={e => set({ name: e.target.value })} /></Field>
          <Field label="Their role"><Input value={editing.data.role} onChange={e => set({ role: e.target.value })} placeholder="e.g. Senior Learning Designer" /></Field>
          <Field label="Company"><Input value={editing.data.company || ''} onChange={e => set({ company: e.target.value })} /></Field>
          <Field label="How you found them"><Input value={editing.data.how || ''} onChange={e => set({ how: e.target.value })} placeholder="LinkedIn post, event, mutual friend…" /></Field>
          <Field label="Next step"><Input value={editing.data.nextStep || ''} onChange={e => set({ nextStep: e.target.value })} placeholder="e.g. Follow up on Friday" /></Field>
          <Field label="Notes"><Textarea value={editing.data.notes || ''} onChange={e => set({ notes: e.target.value })} /></Field>
          <Btn onClick={save}>Save</Btn>
        </>)}
      </Sheet>
    </div>
  )
}
