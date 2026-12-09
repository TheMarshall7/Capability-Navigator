'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Clock, Compass, Plus, Search, Sparkles, Telescope, Trash2, Wand2, X } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { PageGuide } from '@/components/motion/PageGuide'
import { AiWorking } from '@/components/motion/AiWorking'
import { ProgressRing, Stagger, StaggerItem } from '@/components/motion'
import { celebrate } from '@/components/motion/celebrate'
import { useItems } from '@/lib/use-items'
import type { DiscoveryCandidate } from '@/lib/discover'

export default function DiscoverPage() {
  const store = useItems<{ items: string[] }>('responsibilities')
  const [items, setItems] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [interests, setInterests] = useState('')
  const [avoid, setAvoid] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState<DiscoveryCandidate[] | null>(null)
  const [added, setAdded] = useState<Record<string, string>>({})
  const loaded = useRef(false)
  const resultsRef = useRef<HTMLDivElement>(null)

  // Load saved responsibilities, or extract them from the CV the first time
  useEffect(() => {
    if (store.mode === 'loading' || loaded.current) return
    loaded.current = true
    const saved = store.items[0]?.data.items
    if (saved?.length) { setItems(saved); return }
    setExtracting(true)
    fetch('/api/discover/responsibilities', { method: 'POST' })
      .then(r => r.json())
      .then(j => { if (Array.isArray(j.items) && j.items.length) setItems(j.items) })
      .finally(() => setExtracting(false))
  }, [store.mode, store.items])

  const persist = async (next: string[]) => {
    setItems(next)
    const rec = store.items[0]
    if (rec) await store.update(rec.id, { items: next })
    else await store.add({ items: next })
  }

  const addItem = () => {
    const t = draft.trim()
    if (t.length < 4) return
    persist([...items, t])
    setDraft('')
  }

  const run = async () => {
    setError('')
    setLoading(true)
    setResults(null)
    try {
      await persist(items)
      const r = await fetch('/api/discover', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ responsibilities: items, interests, avoid }) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      setResults(j.candidates)
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const addPathway = async (c: DiscoveryCandidate) => {
    const r = await fetch('/api/discover/add', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ candidate: c }) })
    const j = await r.json()
    if (r.ok) { setAdded(a => ({ ...a, [c.title]: j.id })); celebrate(null, 24) }
    else setError(j.error)
  }

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow={<><Telescope className="h-3.5 w-3.5" /> Career discovery</>}
        title="Careers you’d never have searched for"
        subtitle="We ignore your job titles and match what you actually did against hundreds of real occupations, checked against the official skills list for each."
        className="!mb-6"
      />
      <PageGuide
        id="discover"
        className="mb-6"
        title="How discovery works"
        encouragement="Most people find at least one career they’d never considered."
        steps={[
          { icon: <Wand2 />, title: 'Check what you did', text: 'We’ve written your experience as plain actions. Fix anything wrong and add anything missing, even from outside work.' },
          { icon: <Telescope />, title: 'Discover', text: 'We match those actions to real jobs in any industry, including surprising ones.' },
          { icon: <Compass />, title: 'Add the best to your pathways', text: 'Each one gets a full explained match, distance score and roadmap.' },
        ]}
      />

      <div className="card mb-6 p-5 sm:p-6" data-tour="discover-did">
        <div className="mb-1 font-semibold">What you actually did</div>
        <p className="mb-4 text-[13px] text-slate">Not job titles: the real things you did. Include volunteering, caring, hobbies and side projects.</p>
        {extracting ? (
          <div className="space-y-2">{[0, 1, 2, 3].map(i => <div key={i} className="h-10 animate-pulse rounded-xl bg-canvas" />)}<p className="text-[12.5px] text-slate">Reading your CV and history…</p></div>
        ) : (
          <ul className="space-y-1.5 pl-0">
            <AnimatePresence initial={false}>
              {items.map((it, i) => (
                <motion.li key={`${it}-${i}`} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="group flex list-none items-center gap-2 rounded-xl border border-line bg-white px-3 py-2">
                  <Check className="h-4 w-4 flex-shrink-0 text-emerald-600" />
                  <input value={it} onChange={e => setItems(items.map((x, j) => (j === i ? e.target.value : x)))} onBlur={() => persist(items)} aria-label={`Responsibility ${i + 1}`}
                    className="min-w-0 flex-1 border-none bg-transparent text-[14px] text-ink outline-none" />
                  <button type="button" aria-label="Remove" onClick={() => persist(items.filter((_, j) => j !== i))} className="border-none bg-transparent p-1 text-slate-300 cursor-pointer hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
        <div className="mt-3 flex gap-2">
          <Input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && addItem()} placeholder="e.g. Organised a charity fun run for 300 people" />
          <Btn variant="outline" onClick={addItem} disabled={draft.trim().length < 4}><Plus className="h-4 w-4" /> Add</Btn>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div><label className="mb-1.5 block text-[13.5px] font-semibold">Anything that interests you? (optional)</label><Input value={interests} onChange={e => setInterests(e.target.value)} placeholder="e.g. the outdoors, technology, helping people" /></div>
          <div><label className="mb-1.5 block text-[13.5px] font-semibold">Anything to avoid? (optional)</label><Input value={avoid} onChange={e => setAvoid(e.target.value)} placeholder="e.g. sales targets, night shifts" /></div>
        </div>
        {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <Btn className="mt-5" onClick={run} loading={loading} disabled={items.length < 2 || extracting} data-tour="discover-run">
          {!loading && <Telescope className="h-4 w-4" />} Discover careers
        </Btn>
      </div>

      {loading && (
        <div className="card mb-6 py-10 text-center">
          <AiWorking size={130} />
          <p className="mt-5 font-display text-[17px] font-bold">Searching across industries…</p>
          <p className="mt-1 text-sm text-slate">Matching your actions to real jobs and checking each against its official skills list. About 30 seconds.</p>
        </div>
      )}

      <div ref={resultsRef} className="scroll-mt-24">
        {results && (
          <>
            <div className="mb-4 flex items-end justify-between">
              <div>
                <div className="eyebrow">{results.filter(r => r.surprise).length} surprises · {results.length} careers</div>
                <h2 className="mt-1 font-display text-[22px] font-bold">Where your experience could take you</h2>
              </div>
            </div>
            <Stagger className="grid gap-4 md:grid-cols-2">
              {results.map(c => (
                <StaggerItem key={c.title}>
                  <div className={clsx('card relative h-full overflow-hidden p-5', c.surprise && 'ring-1 ring-cyan/50')}>
                    {c.surprise && <div className="absolute inset-x-0 top-0 h-1 bg-brand-gradient" />}
                    <div className="flex items-start gap-4">
                      <ProgressRing value={c.overlap} size={72} stroke={7} sublabel="match" />
                      <div className="min-w-0 flex-1">
                        {c.surprise && <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-cyan/10 px-2 py-0.5 text-[11px] font-bold text-sky"><Sparkles className="h-3 w-3" /> You might not have searched this</span>}
                        <h3 className="font-display text-[17px] font-bold leading-tight text-ink">{c.title}</h3>
                        <div className="mt-1 flex flex-wrap gap-2 text-[12px] text-slate">
                          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{c.months}</span>{c.typicalPay && <span title="UK full-time pay for the matching occupation, Office for National Statistics 2025">· UK pay: {c.typicalPay} a year</span>}
                          <span>· {c.difficulty} effort</span>
                          {c.occupation && <span title="Official ESCO occupation used to check skills">· ESCO: {c.occupation}</span>}
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 text-[13.5px] leading-relaxed text-ink">{c.whyYou}</p>
                    {c.dayToDay && <p className="mt-1.5 text-[12.5px] italic text-slate">A typical day: {c.dayToDay}</p>}
                    <div className="mt-3 space-y-1.5">
                      {c.matched.map((m, i) => (
                        <div key={i} className="flex items-start gap-2 rounded-lg bg-canvas px-2.5 py-1.5 text-[12.5px]">
                          <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-emerald-600" />
                          <span><span className="text-ink">{m.did}</span> <ArrowRight className="inline h-3 w-3 text-slate" /> <b className="text-brand-700">{m.skill}</b></span>
                        </div>
                      ))}
                    </div>
                    {c.gaps.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {c.gaps.map(g => <span key={g} className="rounded-lg border border-dashed border-amber-300 bg-amber-50/60 px-2 py-0.5 text-[11.5px] font-medium text-amber-800">+ {g}</span>)}
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {added[c.title] ? (
                        <Link href="/pathways" className="no-underline"><Btn size="sm" variant="outline"><Check className="h-4 w-4" /> Added, see explained match</Btn></Link>
                      ) : (
                        <Btn size="sm" onClick={() => addPathway(c)}><Plus className="h-4 w-4" /> Add to my pathways</Btn>
                      )}
                      <Link href={`/jobs?what=${encodeURIComponent(c.searchTerms[0] || c.title)}`} className="no-underline"><Btn size="sm" variant="ghost"><Search className="h-4 w-4" /> Find jobs</Btn></Link>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <button type="button" onClick={() => setResults(null)} className="mt-5 inline-flex items-center gap-1 border-none bg-transparent text-[13px] font-semibold text-slate cursor-pointer hover:text-ink"><X className="h-4 w-4" /> Clear results</button>
          </>
        )}
      </div>
    </div>
  )
}
