'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { BookmarkPlus, Check, ExternalLink, MapPin, Search, ScanText, Sparkles, Wand2 } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { PageGuide } from '@/components/motion/PageGuide'
import { AnimatedBar, LiveBadge, ProgressRing } from '@/components/motion'
import { useUserBasics } from '@/lib/use-user-basics'
import { useItems } from '@/lib/use-items'
import type { Application } from '@/lib/records'
import { celebrate } from '@/components/motion/celebrate'
import { clsx } from 'clsx'
import { trackEvent } from '@/lib/analytics'
import { careerForTitle } from '@/lib/assessment/career-pay'

interface Posting {
  id: string; title: string; company: string; location: string; description: string; url: string
  salaryMin?: number; salaryMax?: number; created: string
  fit: { fit: number; matched: string[]; gaps: string[]; verdict: string; estimated?: boolean } | null
  typicalPay?: string
}

const COUNTRIES = ['UK', 'US', 'Canada', 'Australia', 'New Zealand']
const money = (n?: number) => (n ? `${Math.round(n / 1000)}k` : '')

export default function JobsPage() {
  const router = useRouter()
  const basics = useUserBasics()
  const tracker = useItems<Application>('application')
  const [what, setWhat] = useState('')
  const [where, setWhere] = useState('')
  const [country, setCountry] = useState('UK')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [configured, setConfigured] = useState(true)
  const [data, setData] = useState<{ count: number; postings: Posting[] } | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [savedIds, setSavedIds] = useState<string[]>([])

  // ?what= from Discovery or a pathway wins over the default top pathway
  const [fromLink, setFromLink] = useState('')
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('what')
    if (q) { setFromLink(q); setWhat(q) }
  }, [])
  useEffect(() => {
    if (basics.topPathway && !what && !fromLink) setWhat(basics.topPathway)
  }, [basics.topPathway]) // eslint-disable-line react-hooks/exhaustive-deps

  const search = async (w = what) => {
    trackEvent('job_search', { career: careerForTitle(w)?.id }) // the matched career only, never the typed words
    if (!w.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/jobs?${new URLSearchParams({ what: w, where, country })}`)
      const json = await res.json()
      if (json.configured === false) {
        setConfigured(false)
        setData(null)
      } else if (!res.ok) throw new Error(json.error)
      else {
        setConfigured(true)
        const postings = (json.postings as Posting[]).sort((a, b) => (b.fit?.fit ?? -1) - (a.fit?.fit ?? -1))
        setData({ count: json.count, postings })
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  const save = async (p: Posting) => {
    await tracker.add({ title: p.title, company: p.company, url: p.url, location: p.location, stage: 'saved', fit: p.fit?.fit, salary: p.salaryMin ? `${money(p.salaryMin)} to ${money(p.salaryMax)}` : undefined })
    setSavedIds(s => [...s, p.id])
    celebrate(null, 14)
  }

  /** One tap: hand the advert to the CV Builder, which writes a tailored CV and cover letter together. */
  const applyKit = (p: Posting) => {
    try { sessionStorage.setItem('yb-job-handoff', JSON.stringify({ title: p.title, company: p.company, description: p.description, url: p.url })) } catch { /* private mode */ }
    router.push('/cv-builder?fromJob=1')
  }

  const q = encodeURIComponent(what || basics.topPathway || '')
  const l = encodeURIComponent(where)

  return (
    <div className="page-shell">
      <PageHeader eyebrow={<><LiveBadge label="Live" className="!bg-white/15 !text-white !border-white/20" /> Job matches</>} title="Real jobs, ranked by your fit" subtitle="Live openings for your pathways. Each one shows how much you already match, and what’s missing." className="!mb-6" />

      <PageGuide
        id="jobs"
        className="mb-6"
        title="Finding jobs that fit you"
        encouragement="Apply to the 60%+ matches, you don’t need 100%."
        steps={[
          { icon: <Search />, title: 'Search a pathway', text: 'Your top pathway is filled in. Add a town or city to see local roles.' },
          { icon: <Sparkles />, title: 'Check your fit', text: 'Each job gets a fit score with the skills you already have and the gaps.' },
          { icon: <BookmarkPlus />, title: 'Save to your tracker', text: 'Save jobs you like, they go straight into your Application Tracker.' },
          { icon: <Wand2 />, title: 'Tailor and apply', text: 'Tap “CV + cover letter for this job” and we build both from the advert, using only what is true about you.' },
        ]}
      />

      <div className="card mb-6 p-4 sm:p-5" data-tour="jobs-search">
        {basics.pathways.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {basics.pathways.slice(0, 5).map(p => (
              <button key={p.id} type="button" onClick={() => { setWhat(p.title); search(p.title) }}
                className={clsx('rounded-full border px-3 py-1 text-[13px] font-medium cursor-pointer', what === p.title ? 'border-brand-500 bg-brand-600 text-white' : 'border-line bg-white text-ink hover:border-brand-300')}>
                {p.title}
              </button>
            ))}
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto]">
          <Input value={what} onChange={e => setWhat(e.target.value)} placeholder="Job title" onKeyDown={e => e.key === 'Enter' && search()} />
          <Input value={where} onChange={e => setWhere(e.target.value)} placeholder="Town or city (optional)" onKeyDown={e => e.key === 'Enter' && search()} />
          <select value={country} onChange={e => setCountry(e.target.value)} className="rounded-xl border border-line bg-white px-3 text-[14px]">
            {COUNTRIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <Btn onClick={() => search()} loading={loading}><Search className="h-4 w-4" /> Search</Btn>
        </div>
      </div>

      <div className="card mb-6 flex flex-wrap items-center gap-3 p-4">
        <Wand2 className="h-5 w-5 text-brand-600" />
        <div className="min-w-[200px] flex-1 text-[13.5px]"><b className="text-ink">Found a job somewhere else?</b> <span className="text-slate">Paste the advert and get a CV and cover letter written for it, using only what is true about you.</span></div>
        <Link href="/cv-builder?jd=1"><Btn size="sm" variant="outline">Paste a job advert</Btn></Link>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {!configured && (
        <div className="card mb-6 p-6">
          <div className="font-display text-[17px] font-bold">Live job search isn’t switched on yet</div>
          <p className="mt-1 text-[14px] text-slate">In the meantime, search these sites directly, then paste any advert into the <Link href="/tools/jd-decoder" className="font-semibold text-brand-600">Job Description Decoder</Link> to see your fit.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              ['LinkedIn', `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${l}`],
              ['Indeed', `https://www.indeed.com/jobs?q=${q}&l=${l}`],
              ['Reed (UK)', `https://www.reed.co.uk/jobs?keywords=${q}`],
              ['Google Jobs', `https://www.google.com/search?q=${q}+jobs+${l}&ibp=htl;jobs`],
            ].map(([n, href]) => (
              <a key={n} href={href} target="_blank" rel="noreferrer"><Btn variant="outline" size="sm"><ExternalLink className="h-4 w-4" /> {n}</Btn></a>
            ))}
          </div>
        </div>
      )}

      {data && (
        <>
          <div className="mb-3 text-[13.5px] text-slate"><b className="text-ink">{data.count.toLocaleString()}</b> live openings · showing the best matches first</div>
          <div className="space-y-3">
            {data.postings.map(p => (
              <motion.div key={p.id} layout className="card p-4 sm:p-5">
                <div className="flex gap-4">
                  {p.fit ? <ProgressRing value={p.fit.fit} size={64} stroke={6} sublabel="fit" /> : <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-canvas text-[11px] text-slate">no fit</div>}
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-[16px] font-bold text-ink">{p.title}</div>
                    <div className="mt-0.5 flex flex-wrap gap-x-3 text-[13px] text-slate">
                      <span>{p.company}</span>
                      {p.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{p.location}</span>}
                      {p.typicalPay && !p.salaryMin ? <span className="text-slate" title="UK full-time pay for this kind of role, Office for National Statistics 2025. The advert gives no salary.">Typical pay: {p.typicalPay}</span> : null}
                      {p.salaryMin ? <span className="font-semibold text-emerald-700">{money(p.salaryMin)}{p.salaryMax && p.salaryMax !== p.salaryMin ? ` to ${money(p.salaryMax)}` : ''}</span> : null}
                    </div>
                    {p.fit?.verdict && <p className="mt-1.5 text-[13.5px] text-ink/85">{p.fit.verdict}</p>}
                    {p.fit && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {p.fit.matched.map(m => <span key={m} className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11.5px] font-medium text-emerald-700">✓ {m}</span>)}
                        {p.fit.gaps.map(m => <span key={m} className="rounded-full bg-amber-50 px-2 py-0.5 text-[11.5px] font-medium text-amber-800">+ {m}</span>)}
                      </div>
                    )}
                  </div>
                </div>
                <AnimatePresence>
                  {open === p.id && (
                    <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 overflow-hidden text-[13.5px] leading-relaxed text-slate">
                      {p.description}
                    </motion.p>
                  )}
                </AnimatePresence>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Btn size="sm" onClick={() => save(p)} disabled={savedIds.includes(p.id)}>
                    {savedIds.includes(p.id) ? <><Check className="h-4 w-4" /> In tracker</> : <><BookmarkPlus className="h-4 w-4" /> Save to tracker</>}
                  </Btn>
                  <a href={p.url} target="_blank" rel="noreferrer"><Btn size="sm" variant="outline"><ExternalLink className="h-4 w-4" /> View advert</Btn></a>
                  <Btn size="sm" variant="ghost" onClick={() => applyKit(p)}><Wand2 className="h-4 w-4" /> CV + cover letter for this job</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => setOpen(open === p.id ? null : p.id)}><ScanText className="h-4 w-4" /> {open === p.id ? 'Hide' : 'Preview'}</Btn>
                </div>
                {p.fit && <div className="mt-3"><AnimatedBar value={p.fit.fit} height={4} /></div>}
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
