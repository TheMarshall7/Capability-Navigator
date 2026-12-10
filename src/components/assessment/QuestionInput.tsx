'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, FileText, Plus, Trash2, Upload } from 'lucide-react'
import { clsx } from 'clsx'
import { createClient } from '@/lib/supabase-browser'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { FREQUENCY, LIKES_ITEMS, LIKES_SCALE, type Answer, type ExampleAnswer, type Question } from '@/lib/assessment/questions'

const choice = (on: boolean) =>
  clsx('w-full rounded-2xl border px-4 py-3.5 text-left text-[15px] font-medium cursor-pointer transition-all',
    on ? 'border-brand-600 bg-brand-50 text-brand-800 shadow-[0_0_0_3px_rgb(var(--yb-600)/.12)]' : 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50/40')

export function QuestionInput({ q, value, onChange }: { q: Question; value: Answer | undefined; onChange: (v: Answer) => void }) {
  switch (q.type) {
    case 'single':
      return (
        <div className="grid gap-2.5">
          {q.options!.map((o, i) => (
            <motion.button key={o.id} type="button" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              onClick={() => onChange(o.id)} className={choice(value === o.id)} aria-pressed={value === o.id}>
              <span className="flex items-center gap-3">
                <span className={clsx('flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2', value === o.id ? 'border-brand-600 bg-brand-600' : 'border-slate-300')}>{value === o.id && <Check className="h-3 w-3 text-white" />}</span>
                {o.label}
              </span>
            </motion.button>
          ))}
        </div>
      )
    case 'multi':
    case 'chips': {
      const sel = Array.isArray(value) ? (value as string[]) : []
      const toggle = (id: string) => onChange(sel.includes(id) ? sel.filter(x => x !== id) : q.max === 1 ? [id] : q.max && sel.length >= q.max ? sel : [...sel, id])
      return (
        <div>
          <div className={clsx(q.type === 'chips' ? 'flex flex-wrap gap-2' : 'grid gap-2.5')}>
            {q.options!.map(o => {
              const on = sel.includes(o.id)
              return q.type === 'chips' ? (
                <button key={o.id} type="button" onClick={() => toggle(o.id)} aria-pressed={on}
                  className={clsx('rounded-full border px-4 py-2 text-[14px] font-medium cursor-pointer transition', on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink hover:border-brand-300')}>{o.label}</button>
              ) : (
                <button key={o.id} type="button" onClick={() => toggle(o.id)} className={choice(on)} aria-pressed={on}>
                  <span className="flex items-center gap-3"><span className={clsx('flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border-2', on ? 'border-brand-600 bg-brand-600' : 'border-slate-300')}>{on && <Check className="h-3 w-3 text-white" />}</span>{o.label}</span>
                </button>
              )
            })}
          </div>
          {q.max && q.max > 1 && <p className="mt-2 text-[12.5px] text-slate">{sel.length} of up to {q.max} chosen</p>}
        </div>
      )
    }
    case 'rank': {
      const sel = Array.isArray(value) ? (value as string[]) : []
      const toggle = (id: string) => onChange(sel.includes(id) ? sel.filter(x => x !== id) : sel.length >= (q.max ?? 3) ? sel : [...sel, id])
      return (
        <div>
          <p className="mb-3 text-[13px] text-slate">Tap in order: your first tap is your #1.</p>
          <div className="grid gap-2.5">
            {q.options!.map(o => {
              const pos = sel.indexOf(o.id)
              return (
                <button key={o.id} type="button" onClick={() => toggle(o.id)} className={choice(pos >= 0)}>
                  <span className="flex items-center gap-3">
                    <span className={clsx('flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold', pos >= 0 ? 'bg-brand-gradient text-white' : 'border-2 border-slate-300 text-transparent')}>{pos >= 0 ? pos + 1 : '·'}</span>
                    {o.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )
    }
    case 'scale':
      return (
        <div>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} type="button" onClick={() => onChange(n)} aria-label={`${n} of 5`} aria-pressed={value === n}
                className={clsx('h-14 rounded-2xl border text-[18px] font-extrabold cursor-pointer transition', value === n ? 'border-brand-600 bg-brand-gradient text-white shadow-glow' : 'border-line bg-white text-ink hover:border-brand-300')}>{n}</button>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[12.5px] font-medium text-slate"><span>{q.ends?.[0]}</span><span>{q.ends?.[1]}</span></div>
          <button type="button" onClick={() => onChange('na')} className={clsx('mt-3 rounded-full border px-3 py-1.5 text-[13px] cursor-pointer', value === 'na' ? 'border-brand-600 bg-brand-50 text-brand-800' : 'border-line bg-white text-slate')}>Not sure</button>
        </div>
      )
    case 'frequency':
      return (
        <div className="grid gap-2">
          {FREQUENCY.map((label, n) => (
            <button key={label} type="button" onClick={() => onChange(n)} className={choice(value === n)}>
              <span className="flex items-center gap-3"><span className="flex gap-0.5">{[0, 1, 2, 3, 4].map(i => <span key={i} className={clsx('h-3 w-1.5 rounded-sm', i <= n ? 'bg-brand-600' : 'bg-line')} />)}</span>{label}</span>
            </button>
          ))}
          <button type="button" onClick={() => onChange('na')} className={choice(value === 'na')}>
            <span className="text-slate">Not experienced (that’s fine, it’s recorded as unknown)</span>
          </button>
        </div>
      )
    case 'likes': {
      const val = value && typeof value === 'object' && !Array.isArray(value) ? (value as ExampleAnswer) : {}
      const done = LIKES_ITEMS.filter(i => val[i.id]).length
      return (
        <div>
          <div className="grid gap-2.5">
            {LIKES_ITEMS.map(item => (
              <div key={item.id} className="rounded-2xl border border-line bg-white px-4 py-3">
                <p className="text-[14.5px] font-medium text-ink">{item.label}</p>
                <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label={item.label}>
                  {LIKES_SCALE.map(opt => {
                    const on = val[item.id] === opt.id
                    return (
                      <button key={opt.id} type="button" aria-pressed={on} onClick={() => onChange({ ...val, [item.id]: on ? '' : opt.id })}
                        className={clsx('rounded-xl border px-2 py-2 text-[13px] font-semibold cursor-pointer transition', on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-slate hover:border-brand-300')}>{opt.label}</button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[12.5px] text-slate">{done} of {LIKES_ITEMS.length} answered{done < Math.ceil(LIKES_ITEMS.length / 2) ? ` (answer at least ${Math.ceil(LIKES_ITEMS.length / 2)} to continue)` : ''}</p>
        </div>
      )
    }
    case 'grid': {
      const val = value && typeof value === 'object' && !Array.isArray(value) ? (value as ExampleAnswer) : {}
      const items = q.items ?? []
      const scale = q.scale ?? []
      const done = items.filter(i => val[i.id]).length
      const need = q.optional ? 0 : Math.ceil(items.length * 0.8)
      return (
        <div>
          <div className="mb-2 hidden justify-between px-1 text-[11.5px] font-semibold text-slate sm:flex"><span>{scale[0]}</span><span>{scale[scale.length - 1]}</span></div>
          <div className="grid gap-2.5">
            {items.map(item => (
              <div key={item.id} className="rounded-2xl border border-line bg-white px-4 py-3">
                <p className="text-[14.5px] font-medium text-ink">{item.label}</p>
                <div className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${scale.length}, minmax(0, 1fr))` }} role="radiogroup" aria-label={item.label}>
                  {scale.map((label, n) => {
                    const v = String(n + 1)
                    const on = val[item.id] === v
                    return (
                      <button key={v} type="button" role="radio" aria-checked={on} title={label} onClick={() => onChange({ ...val, [item.id]: on ? '' : v })}
                        className={clsx('rounded-xl border px-1 py-2 text-[11.5px] font-semibold leading-tight cursor-pointer transition', on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-slate hover:border-brand-300')}>{label}</button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[12.5px] text-slate">{done} of {items.length} answered{need && done < need ? ` (answer at least ${need} to continue)` : ''}</p>
        </div>
      )
    }
    case 'pairs': {
      const val = value && typeof value === 'object' && !Array.isArray(value) ? (value as ExampleAnswer) : {}
      const items = q.items ?? []
      const done = items.filter(i => val[i.id]).length
      const need = q.optional ? 0 : Math.ceil(items.length * 0.8)
      const opt = (id: string, side: 'a' | 'b', text: string) => {
        const on = val[id] === side
        return (
          <button type="button" role="radio" aria-checked={on} onClick={() => onChange({ ...val, [id]: on ? '' : side })}
            className={clsx('w-full rounded-xl border px-3 py-2.5 text-left text-[14px] leading-snug cursor-pointer transition', on ? 'border-brand-600 bg-brand-50 font-semibold text-brand-800 shadow-[0_0_0_3px_rgb(var(--yb-600)/.12)]' : 'border-line bg-white text-ink hover:border-brand-300')}>{text}</button>
        )
      }
      return (
        <div>
          <div className="grid gap-3">
            {items.map((item, n) => (
              <div key={item.id} className="rounded-2xl border border-line bg-canvas/60 p-2.5" role="radiogroup" aria-label={`Pair ${n + 1}`}>
                <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                  {opt(item.id, 'a', item.label)}
                  <span className="text-center text-[11px] font-bold uppercase text-slate">or</span>
                  {opt(item.id, 'b', item.b ?? '')}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[12.5px] text-slate">{done} of {items.length} answered{need && done < need ? ` (answer at least ${need} to continue)` : ''}</p>
        </div>
      )
    }
    case 'mostleast': {
      const val = value && typeof value === 'object' && !Array.isArray(value) ? (value as ExampleAnswer) : {}
      const groups = q.groups ?? []
      const done = groups.filter(g => val[`${g.id}m`] && val[`${g.id}l`]).length
      const need = Math.ceil(groups.length * 0.8)
      const pick = (gid: string, side: 'm' | 'l', letter: string) => {
        const other = side === 'm' ? 'l' : 'm'
        const next = { ...val, [`${gid}${side}`]: val[`${gid}${side}`] === letter ? '' : letter }
        // the same word can't be both most and least like you
        if (next[`${gid}${other}`] === letter) next[`${gid}${other}`] = ''
        onChange(next)
      }
      const spring = { type: 'spring' as const, stiffness: 520, damping: 34 }
      return (
        <div>
          {/* one segment per group, filling as each is finished */}
          <div className="mb-3 flex gap-1.5" aria-hidden>
            {groups.map(g => {
              const n = (val[`${g.id}m`] ? 1 : 0) + (val[`${g.id}l`] ? 1 : 0)
              return (
                <div key={g.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  <motion.div className="h-full rounded-full bg-brand-gradient" initial={false} animate={{ width: `${n * 50}%` }} transition={spring} />
                </div>
              )
            })}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {groups.map((g, n) => {
              const m = val[`${g.id}m`], l = val[`${g.id}l`]
              const complete = !!(m && l)
              return (
                <motion.div key={g.id} initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: n * 0.05, type: 'spring', stiffness: 260, damping: 24 }}
                  className={clsx('relative overflow-hidden rounded-2xl border p-2.5 transition-colors duration-300', complete ? 'border-brand-300 bg-brand-50/40 shadow-[0_6px_20px_-12px_rgb(var(--yb-600)/.6)]' : 'border-line bg-canvas/60')}>
                  <AnimatePresence>
                    {complete && (
                      <motion.span key="flash" className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-brand-400"
                        initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} />
                    )}
                  </AnimatePresence>
                  <div className="mb-1.5 flex items-center justify-between px-1">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate">
                      Group {n + 1}
                      <AnimatePresence>
                        {complete && (
                          <motion.span key="ok" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                            className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-white"><Check className="h-3 w-3" /></motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                    <span className="flex gap-1 text-[10.5px] font-bold uppercase tracking-wider text-slate"><span className="w-11 text-center">Most</span><span className="w-11 text-center">Least</span></span>
                  </div>
                  <div className="space-y-1">
                    {g.words.map(w => {
                      const isM = m === w.letter, isL = l === w.letter
                      return (
                        <motion.div key={w.letter} layout transition={spring}
                          className={clsx('flex items-center gap-2 rounded-xl px-2.5 py-1.5 ring-1 transition-colors duration-200',
                            isM ? 'bg-white ring-brand-500 shadow-[0_4px_14px_-8px_rgb(var(--yb-600)/.7)]' : isL ? 'bg-white/60 ring-slate-300' : 'bg-white ring-line')}>
                          <motion.span animate={{ x: isM ? 2 : 0, opacity: isL ? 0.55 : 1 }} transition={spring}
                            className={clsx('flex-1 text-[14px] leading-snug', isM ? 'font-semibold text-brand-800' : 'text-ink')}>{w.label}</motion.span>
                          {(['m', 'l'] as const).map(side => {
                            const on = side === 'm' ? isM : isL
                            return (
                              <motion.button key={side} type="button" aria-pressed={on} aria-label={`${w.label}: ${side === 'm' ? 'most' : 'least'} like me`}
                                onClick={() => pick(g.id, side, w.letter)} whileTap={{ scale: 0.85 }} whileHover={{ y: -1 }}
                                className={clsx('relative h-8 w-11 rounded-lg border text-[15px] font-bold cursor-pointer transition-colors',
                                  on ? 'border-transparent text-white' : side === 'm' ? 'border-line bg-white text-slate hover:border-brand-300 hover:text-brand-600' : 'border-line bg-white text-slate hover:border-slate-400')}>
                                {on && <motion.span layoutId={`${q.id}-${g.id}-${side}`} transition={spring}
                                  className={clsx('absolute inset-0 rounded-lg', side === 'm' ? 'bg-brand-gradient shadow-[0_4px_12px_-4px_rgb(var(--yb-600)/.7)]' : 'bg-slate-600')} />}
                                <span className="relative">{side === 'm' ? '+' : '−'}</span>
                              </motion.button>
                            )
                          })}
                        </motion.div>
                      )
                    })}
                  </div>
                </motion.div>
              )
            })}
          </div>
          <p className="mt-2 text-[12.5px] text-slate">{done} of {groups.length} groups done{done < need ? ` (finish at least ${need} to continue)` : ''}</p>
        </div>
      )
    }
    case 'text':
      return <Textarea value={typeof value === 'string' ? value : ''} onChange={e => onChange(e.target.value)} placeholder={q.placeholder} maxLength={1500} className="min-h-[120px]" />
    case 'example': {
      // an older typed answer (or one filled from the CV) shows as the note
      const v = (typeof value === 'string' ? { note: value } : value && typeof value === 'object' && !Array.isArray(value) ? value : {}) as ExampleAnswer
      const hasChoices = q.detail!.some(d => d.choices)
      return (
        <div className="space-y-4">
          {q.detail!.map((d, i) => (
            <motion.div key={d.name} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
              <label className="mb-2 flex items-center gap-2 text-[14px] font-semibold text-ink"><span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 text-[12px] font-bold text-brand-700">{i + 1}</span>{d.label}{d.multi && d.multi > 1 && <span className="font-normal text-slate">(up to {d.multi})</span>}</label>
              {d.choices ? (
                <div className="flex flex-wrap gap-2">
                  {d.choices.map(c => {
                    const sel = (v[d.name] ?? '').split('; ').filter(Boolean)
                    const on = sel.includes(c)
                    const next = on ? sel.filter(x => x !== c) : (d.multi ?? 1) > 1 ? (sel.length >= (d.multi ?? 1) ? sel : [...sel, c]) : [c]
                    return (
                      <motion.button key={c} type="button" whileTap={{ scale: 0.95 }} aria-pressed={on} onClick={() => onChange({ ...v, [d.name]: next.join('; ') })}
                        className={clsx('rounded-full border px-3.5 py-2 text-left text-[13.5px] font-medium cursor-pointer transition', on ? 'border-brand-600 bg-brand-600 text-white shadow-[0_4px_12px_-6px_rgb(var(--yb-600)/.8)]' : 'border-line bg-white text-ink hover:border-brand-300')}>
                        {on && <Check className="mr-1 inline h-3.5 w-3.5" />}{c}
                      </motion.button>
                    )
                  })}
                </div>
              ) : (
                <Textarea value={v[d.name] ?? ''} onChange={e => onChange({ ...v, [d.name]: e.target.value })} maxLength={800} className="min-h-[72px]" />
              )}
            </motion.div>
          ))}
          {hasChoices && <NoteField value={v.note ?? ''} onChange={note => onChange({ ...v, note })} />}
        </div>
      )
    }
    case 'list':
      return <ListInput value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} placeholder={q.placeholder} />
    case 'cv':
      return <CvStatus />
    default:
      return null
  }
}

function ListInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  // Prefill from the CV the first time
  useEffect(() => {
    if (value.length) return
    setLoading(true)
    fetch('/api/discover/responsibilities', { method: 'POST' }).then(r => r.json()).then(j => { if (Array.isArray(j.items) && j.items.length) onChange(j.items) }).catch(() => {}).finally(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const add = () => { if (draft.trim().length > 3) { onChange([...value, draft.trim()]); setDraft('') } }
  return (
    <div>
      {loading && <p className="mb-2 text-[13px] text-slate">Reading your CV to draft these…</p>}
      <ul className="space-y-1.5 pl-0">
        {value.map((it, i) => (
          <li key={i} className="flex list-none items-center gap-2 rounded-xl border border-line bg-white px-3 py-2">
            <Check className="h-4 w-4 flex-shrink-0 text-emerald-600" />
            <input value={it} onChange={e => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Item ${i + 1}`} className="min-w-0 flex-1 border-none bg-transparent text-[14px] text-ink outline-none" />
            <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))} className="border-none bg-transparent p-1 text-slate-300 cursor-pointer hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <div className="mt-2.5 flex gap-2">
        <Input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} placeholder={placeholder} />
        <button type="button" onClick={add} className="flex items-center gap-1 rounded-xl border border-line bg-white px-3 text-[14px] font-semibold text-ink cursor-pointer hover:border-brand-300"><Plus className="h-4 w-4" />Add</button>
      </div>
    </div>
  )
}

function CvStatus() {
  const supabase = useMemo(() => createClient(), [])
  const [cv, setCv] = useState<{ name: string; at: string } | null | undefined>(undefined)
  useEffect(() => {
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return setCv(null)
      const { data } = await supabase.from('cv_uploads').select('file_name, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle()
      setCv(data ? { name: data.file_name || 'Your CV', at: data.created_at } : null)
    })()
  }, [supabase])
  if (cv === undefined) return <div className="h-20 animate-pulse rounded-2xl bg-canvas" />
  return cv ? (
    <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
      <FileText className="h-6 w-6 text-emerald-600" />
      <div className="flex-1"><div className="text-[14.5px] font-semibold text-ink">We’ll use {cv.name}</div><div className="text-[12.5px] text-slate">Uploaded {new Date(cv.at).toLocaleDateString()}</div></div>
      <Link href="/cv-upload" className="text-[13px] font-semibold text-brand-600 no-underline">Replace</Link>
    </div>
  ) : (
    <div className="rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 p-5 text-center">
      <Upload className="mx-auto h-7 w-7 text-brand-600" />
      <div className="mt-2 text-[14.5px] font-semibold text-ink">No CV yet</div>
      <p className="mt-1 text-[13px] text-slate">Upload one for a stronger result, or press Next to describe your experience instead.</p>
      <Link href="/cv-upload" className="mt-3 inline-block text-[13.5px] font-semibold text-brand-600 no-underline">Upload my CV →</Link>
    </div>
  )
}

/** Optional short detail under a tap-to-answer story: hidden until they want it. */
function NoteField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(!!value)
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="inline-flex cursor-pointer items-center gap-1 border-none bg-transparent p-0 text-[13px] font-semibold text-brand-600"><Plus className="h-4 w-4" /> Add a number or detail (optional)</button>
  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-semibold text-ink">A number or detail <span className="font-normal text-slate">(optional, makes your profile stronger)</span></label>
      <Input value={value} onChange={e => onChange(e.target.value)} maxLength={200} placeholder="e.g. cut waiting times by half for 40 customers a day" />
    </div>
  )
}
