'use client'
import { useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { clsx } from 'clsx'
import type { ToolField } from '@/lib/tools/types'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'

type Rated = { label: string; score: number }

const MOODS = [
  { v: -2, e: '😫', l: 'Very draining' },
  { v: -1, e: '😕', l: 'Draining' },
  { v: 0, e: '😐', l: 'Neutral' },
  { v: 1, e: '🙂', l: 'Energising' },
  { v: 2, e: '🤩', l: 'Very energising' },
]

function RatedList({ value, onChange, placeholder }: { value: Rated[]; onChange: (v: Rated[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const t = draft.trim()
    if (!t) return
    onChange([...value, { label: t, score: 0 }])
    setDraft('')
  }
  return (
    <div>
      <div className="flex gap-2">
        <Input value={draft} placeholder={placeholder} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
        <button type="button" onClick={add} className="flex-shrink-0 rounded-xl border-none bg-brand-600 px-4 text-[14px] font-semibold text-white cursor-pointer hover:bg-brand-700">
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-3 space-y-2">
        {value.map((r, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white p-2.5">
            <span className="min-w-0 flex-1 text-[14px] font-medium text-ink">{r.label}</span>
            <div className="flex gap-1">
              {MOODS.map(m => (
                <button
                  key={m.v}
                  type="button"
                  title={m.l}
                  aria-label={`${r.label}: ${m.l}`}
                  onClick={() => onChange(value.map((x, j) => (j === i ? { ...x, score: m.v } : x)))}
                  className={clsx('h-9 w-9 rounded-lg border text-[18px] cursor-pointer transition-all', r.score === m.v ? 'border-brand-500 bg-brand-50 scale-110' : 'border-transparent bg-canvas opacity-60 hover:opacity-100')}
                >
                  {m.e}
                </button>
              ))}
            </div>
            <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))} className="rounded-lg border-none bg-transparent p-1 text-slate hover:text-red-600 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        {!value.length && <p className="text-[13px] text-slate">Add at least 3 tasks, then tap a face for each one.</p>}
      </div>
    </div>
  )
}

export function FieldInput({ f, value, onChange }: { f: ToolField; value: unknown; onChange: (v: unknown) => void }) {
  switch (f.type) {
    case 'textarea':
      return <Textarea value={(value as string) || ''} placeholder={f.placeholder} onChange={e => onChange(e.target.value)} />
    case 'number':
      return (
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => onChange(Math.max(0, Number(value || 0) - 1))} className="rounded-lg border border-line bg-white p-2 cursor-pointer"><Minus className="h-4 w-4" /></button>
          <Input type="number" value={String(value ?? '')} onChange={e => onChange(e.target.value)} className="!w-28 text-center" />
          <button type="button" onClick={() => onChange(Number(value || 0) + 1)} className="rounded-lg border border-line bg-white p-2 cursor-pointer"><Plus className="h-4 w-4" /></button>
        </div>
      )
    case 'select':
      return (
        <div className="flex flex-wrap gap-2">
          {f.options?.map(o => (
            <button
              key={o}
              type="button"
              onClick={() => onChange(o)}
              className={clsx('rounded-xl border px-3.5 py-2 text-[14px] font-medium cursor-pointer transition-all', value === o ? 'border-brand-500 bg-brand-600 text-white shadow-[0_6px_14px_-6px_rgb(var(--yb-600)/.7)]' : 'border-line bg-white text-ink hover:border-brand-300')}
            >
              {o}
            </button>
          ))}
        </div>
      )
    case 'chips': {
      const arr = (value as string[]) || []
      return (
        <div>
          <div className="flex flex-wrap gap-2">
            {f.options?.map(o => {
              const on = arr.includes(o)
              const full = !on && !!f.max && arr.length >= f.max
              return (
                <button
                  key={o}
                  type="button"
                  disabled={full}
                  onClick={() => onChange(on ? arr.filter(x => x !== o) : [...arr, o])}
                  className={clsx('rounded-full border px-3.5 py-1.5 text-[13.5px] font-medium cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed', on ? 'border-brand-500 bg-brand-600 text-white' : 'border-line bg-white text-ink hover:border-brand-300')}
                >
                  {on && '✓ '}{o}
                </button>
              )
            })}
          </div>
          {f.max && <p className="mt-2 text-[12px] text-slate">{arr.length} of {f.max} chosen</p>}
        </div>
      )
    }
    case 'ratedList':
      return <RatedList value={(value as Rated[]) || []} onChange={onChange} placeholder={f.placeholder} />
    default:
      return <Input value={(value as string) || ''} placeholder={f.placeholder} onChange={e => onChange(e.target.value)} />
  }
}
