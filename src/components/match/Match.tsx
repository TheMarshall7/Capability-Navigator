'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle, ArrowRight, BarChart3, Check, CheckCircle2, ChevronDown, Circle, Flag, Gauge, Info, Loader2, RefreshCw, Route, ShieldCheck, TrendingUp,
} from 'lucide-react'
import { clsx } from 'clsx'
import { createClient } from '@/lib/supabase-browser'
import { useItems } from '@/lib/use-items'
import { AnimatedBar, CountUp, LiveDot, Sparkline } from '@/components/motion'
import { DISTANCE_METHOD, FIT_METHOD, WEIGHTS, readiness, type MatchReport, type PathwayMatch } from '@/lib/match/types'
import type { BrainData } from '@/lib/brain-types'
import type { MarketPulse } from '@/lib/grounding-types'

// ── Provider: loads the explained report, re-scores automatically when stale ─

interface Signals { stories: number; practiceAvg: number | null; interviewDone: boolean; applications: number; portfolio: boolean; endorsements: number; cvPathways: string[] }
interface MatchCtx {
  report: MatchReport | null
  loading: boolean
  error: string
  changed: boolean
  refresh: () => Promise<void>
  signals: Signals
}
const Ctx = createContext<MatchCtx | null>(null)

export function MatchProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [report, setReport] = useState<MatchReport | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [changed, setChanged] = useState(false)
  const started = useRef(false)

  const stories = useItems<object>('story')
  const practice = useItems<{ score: number; kind: string }>('practice')
  const apps = useItems<object>('application')
  const [extra, setExtra] = useState({ portfolio: false, endorsements: 0, cvPathways: [] as string[] })

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const before = report?.matches.map(m => m.pathwayId).join()
      const r = await fetch('/api/match', { method: 'POST' })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Could not update your matches.')
      setReport(j.report)
      const order = [...(j.report as MatchReport).matches].sort((a, b) => b.fit - a.fit).map(m => m.pathwayId).join()
      setChanged(!!before && before !== order)
      router.refresh() // pathway order and overlap rings come from the server
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update your matches.')
    } finally {
      setLoading(false)
    }
  }, [report, router])

  useEffect(() => {
    if (started.current) return
    started.current = true
    ;(async () => {
      try {
        const r = await fetch('/api/match')
        const j = await r.json()
        if (j.report) setReport(j.report)
        if (r.ok && j.stale && j.hasPathways) await refresh()
      } catch { /* shown as not explained yet */ }
    })()
  }, [refresh])

  useEffect(() => {
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const [p, e, c] = await Promise.all([
        supabase.from('portfolios').select('published').eq('user_id', user.id).maybeSingle(),
        supabase.from('endorsements').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('cv_drafts').select('pathway_id').eq('user_id', user.id),
      ])
      setExtra({ portfolio: !!p.data?.published, endorsements: e.count ?? 0, cvPathways: (c.data ?? []).map(x => x.pathway_id as string) })
    })()
  }, [supabase])

  const scores = practice.items.filter(p => p.data.kind !== 'interview').map(p => p.data.score)
  const signals: Signals = {
    stories: stories.items.length,
    practiceAvg: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    interviewDone: practice.items.some(p => p.data.kind === 'interview'),
    applications: apps.items.length,
    ...extra,
  }
  return <Ctx.Provider value={{ report, loading, error, changed, refresh, signals }}>{children}</Ctx.Provider>
}

function useMatch() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useMatch must be inside MatchProvider')
  return c
}

// ── Status bar ───────────────────────────────────────────────────────────────

export function MatchStatusBar() {
  const { report, loading, error, changed, refresh } = useMatch()
  return (
    <div className="card mb-5 flex flex-wrap items-center gap-3 p-4" data-tour="match-status">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-white">
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldCheck className="h-5 w-5" />}
      </span>
      <div className="min-w-[200px] flex-1">
        <div className="text-[14.5px] font-semibold text-ink">
          {loading ? 'Re-checking every match against your latest information…' : report ? 'Every score is explained with your own evidence' : 'Your matches have not been explained yet'}
        </div>
        <div className="text-[12.5px] text-slate">
          {loading ? 'This takes about 20-40 seconds. Your pathways will re-order if anything changed.'
            : error ? <span className="text-red-600">{error}</span>
            : changed ? 'Your ranking changed based on what you told Youbility.'
            : report ? <>Updated {new Date(report.generatedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })} · re-scores automatically when your profile or memory changes · {report.sources.join(' · ')}</>
            : 'Press the button to see exactly why each pathway suits you.'}
        </div>
      </div>
      <button type="button" disabled={loading} onClick={refresh}
        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-[13px] font-semibold text-ink cursor-pointer hover:border-brand-300 disabled:opacity-50">
        <RefreshCw className={clsx('h-4 w-4', loading && 'animate-spin')} /> {report ? 'Re-check' : 'Explain my matches'}
      </button>
    </div>
  )
}

// ── Per-pathway explanation ──────────────────────────────────────────────────

const STRENGTH = {
  strong: { icon: <CheckCircle2 className="h-4 w-4 text-emerald-600" />, label: 'Strong' },
  partial: { icon: <Circle className="h-4 w-4 text-amber-500" />, label: 'Partial' },
  gap: { icon: <AlertTriangle className="h-4 w-4 text-rose-500" />, label: 'Gap' },
}

export function PathwayExplain({ pathwayId, title }: { pathwayId: string; title: string }) {
  const { report, loading } = useMatch()
  const m = report?.matches.find(x => x.pathwayId === pathwayId)
  const [open, setOpen] = useState(false)

  if (!m) {
    return loading ? (
      <div className="mt-5 h-12 animate-pulse rounded-xl bg-canvas" />
    ) : null
  }

  return (
    <div className="mt-5">
      {/* At-a-glance chips */}
      <div className="flex flex-wrap items-center gap-2">
        <DistanceChip m={m} />
        <ReadyChip m={m} />
        {m.fit !== m.previousFit && m.previousFit > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-[12px] font-semibold text-slate ring-1 ring-line">
            <TrendingUp className="h-3.5 w-3.5" /> was {m.previousFit}%
          </span>
        )}
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
          className="ml-auto inline-flex items-center gap-1 rounded-full border-none bg-brand-50 px-3 py-1.5 text-[12.5px] font-semibold text-brand-700 cursor-pointer hover:bg-brand-100" data-tour="why-match">
          Why this match? <ChevronDown className={clsx('h-4 w-4 transition-transform', open && 'rotate-180')} />
        </button>
      </div>
      {m.summary && <p className="mt-3 text-[13.5px] leading-relaxed text-ink">{m.summary}</p>}

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <ScoreBreakdown m={m} />
              <EvidenceList m={m} />
              <DistanceCard m={m} />
              <ReadinessCard m={m} pathwayId={pathwayId} />
              <div className="lg:col-span-2"><MarketPulseCard role={title} /></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Panel({ icon, title, children, foot }: { icon: ReactNode; title: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <div className="mb-3 flex items-center gap-2 text-[13.5px] font-bold text-ink"><span className="text-brand-600 [&>svg]:h-4 [&>svg]:w-4">{icon}</span>{title}</div>
      {children}
      {foot && <div className="mt-3 flex gap-1.5 border-t border-line pt-2.5 text-[11.5px] leading-snug text-slate"><Info className="mt-px h-3.5 w-3.5 flex-shrink-0" />{foot}</div>}
    </div>
  )
}

function ScoreBreakdown({ m }: { m: PathwayMatch }) {
  return (
    <Panel icon={<BarChart3 />} title={`How we got ${m.fit}%`} foot={FIT_METHOD}>
      <div className="space-y-3">
        {m.components.map((c, i) => (
          <div key={c.key}>
            <div className="mb-1 flex justify-between text-[12.5px]">
              <span className="font-semibold text-ink" title={WEIGHTS[c.key].help}>{WEIGHTS[c.key].label} <span className="font-normal text-slate">× {Math.round(WEIGHTS[c.key].weight * 100)}%</span></span>
              <span className="font-bold tabular-nums text-brand-600">{c.score}</span>
            </div>
            <AnimatedBar value={c.score} delay={i * 0.08} />
            {c.reason && <div className="mt-1 text-[12px] leading-snug text-slate">{c.reason}</div>}
          </div>
        ))}
      </div>
    </Panel>
  )
}

function EvidenceList({ m }: { m: PathwayMatch }) {
  const brain = useItems<BrainData>('brain')
  const { refresh } = useMatch()
  const [flagged, setFlagged] = useState<number[]>([])

  const flag = async (i: number) => {
    const e = m.evidence[i]
    const fact = { id: crypto.randomUUID(), text: `Not accurate: "${e.you}" (for ${m.title})`, kind: 'avoid' as const, source: 'You corrected a match', pinned: true, at: new Date().toISOString() }
    const rec = brain.items[0]
    if (rec) await brain.update(rec.id, { facts: [fact, ...rec.data.facts] })
    else await brain.add({ facts: [fact] })
    setFlagged(f => [...f, i])
  }

  return (
    <Panel icon={<Route />} title="Your evidence" foot={<>Every line should be something you really did. Tap <b>Not right?</b> and we’ll remember it and re-score.</>}>
      <ul className="space-y-2 pl-0">
        {m.evidence.map((e, i) => (
          <li key={i} className={clsx('list-none rounded-xl bg-canvas px-3 py-2.5', flagged.includes(i) && 'opacity-50 line-through')}>
            <div className="flex items-start gap-2">
              <span className="mt-0.5">{STRENGTH[e.strength].icon}</span>
              <div className="min-w-0 flex-1 text-[12.5px] leading-snug">
                <div className="text-ink"><b>You:</b> {e.you}</div>
                <div className="mt-0.5 text-slate"><b className="text-ink">Role needs:</b> {e.role}</div>
              </div>
              {!flagged.includes(i) && (
                <button type="button" onClick={() => flag(i)} className="flex-shrink-0 border-none bg-transparent p-0 text-[11.5px] font-semibold text-slate cursor-pointer hover:text-rose-600"><Flag className="mr-0.5 inline h-3 w-3" />Not right?</button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {flagged.length > 0 && (
        <button type="button" onClick={refresh} className="mt-3 inline-flex items-center gap-1.5 rounded-xl border-none bg-brand-600 px-3 py-2 text-[12.5px] font-semibold text-white cursor-pointer">
          <RefreshCw className="h-3.5 w-3.5" /> Re-score with my corrections
        </button>
      )}
    </Panel>
  )
}

const distTone = (s: number) => (s < 30 ? 'text-emerald-700 bg-emerald-50 ring-emerald-200' : s < 55 ? 'text-sky bg-sky-light ring-yb-100' : s < 75 ? 'text-amber-700 bg-amber-50 ring-amber-200' : 'text-rose-700 bg-rose-50 ring-rose-200')

function DistanceChip({ m }: { m: PathwayMatch }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1', distTone(m.distance.score))} title={DISTANCE_METHOD}>
      <Route className="h-3.5 w-3.5" /> {m.distance.label} · distance {m.distance.score}
    </span>
  )
}

function DistanceCard({ m }: { m: PathwayMatch }) {
  const d = m.distance
  return (
    <Panel icon={<Route />} title="Transition distance" foot={DISTANCE_METHOD}>
      <div className="mb-3 flex items-center gap-3">
        {/* animated track: you → role */}
        <div className="relative h-2.5 flex-1 rounded-full bg-line">
          <motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(6, d.score)}%` }} transition={{ duration: 1 }} className="absolute inset-y-0 left-0 rounded-full bg-brand-gradient" />
          <motion.span initial={{ left: 0 }} animate={{ left: `calc(${Math.max(6, d.score)}% - 8px)` }} transition={{ duration: 1 }} className="absolute -top-[3px] h-4 w-4 rounded-full border-2 border-white bg-brand-600 shadow" />
        </div>
        <span className={clsx('rounded-full px-2.5 py-0.5 text-[12px] font-bold ring-1', distTone(d.score))}>{d.label}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {d.parts.map(p => (
          <div key={p.label} className="rounded-xl bg-canvas px-3 py-2">
            <div className="text-[11.5px] text-slate">{p.label}</div>
            <div className="text-[13.5px] font-bold text-ink">{p.note}</div>
          </div>
        ))}
      </div>
      {(d.costNote || d.payNote) && <div className="mt-2.5 space-y-1 text-[12px] text-slate">{d.costNote && <div>💷 {d.costNote}</div>}{d.payNote && <div>📈 {d.payNote}</div>}</div>}
      {d.skillsGap.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {d.skillsGap.map(g => <span key={g} className="rounded-lg border border-dashed border-amber-300 bg-amber-50/60 px-2 py-0.5 text-[11.5px] font-medium text-amber-800">{g}</span>)}
        </div>
      )}
      <Link href="/tools/income-keeper" className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600 no-underline hover:underline">Keep your income while you switch <ArrowRight className="h-3.5 w-3.5" /></Link>
    </Panel>
  )
}

function ReadyChip({ m }: { m: PathwayMatch }) {
  const { signals } = useMatch()
  const r = readiness({ fit: m.fit, ...signals, hasCv: signals.cvPathways.includes(m.pathwayId) })
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-ink ring-1 ring-line">
      <Gauge className="h-3.5 w-3.5 text-brand-600" /> {r.label} · {r.score}%
    </span>
  )
}

function ReadinessCard({ m, pathwayId }: { m: PathwayMatch; pathwayId: string }) {
  const { signals } = useMatch()
  const r = readiness({ fit: m.fit, ...signals, hasCv: signals.cvPathways.includes(pathwayId) })
  return (
    <Panel icon={<Gauge />} title={`Job-ready check: ${r.label}`} foot="Based on what you’ve actually done in Youbility, not guesses. Tick these off to become job-ready.">
      <div className="mb-3 flex items-center gap-3">
        <div className="font-display text-[30px] font-extrabold leading-none text-ink"><CountUp value={r.score} suffix="%" /></div>
        <div className="flex-1"><AnimatedBar value={r.score} /></div>
      </div>
      <ul className="space-y-1 pl-0">
        {r.items.map(i => (
          <li key={i.key} className="list-none">
            <Link href={i.key === 'cv' ? `/cv-builder?pathwayId=${pathwayId}` : i.href} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] text-ink no-underline hover:bg-canvas">
              {i.done ? <Check className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-300" />}
              <span className={clsx('flex-1', i.done && 'text-slate')}>{i.label}</span>
              {!i.done && <ArrowRight className="h-3.5 w-3.5 text-slate" />}
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

// ── Market pulse (#22) ───────────────────────────────────────────────────────

export function MarketPulseCard({ role }: { role: string }) {
  const [data, setData] = useState<MarketPulse | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    fetch(`/api/market?role=${encodeURIComponent(role)}`).then(async r => {
      const j = await r.json()
      if (!r.ok) setError(j.error || 'Unavailable')
      else setData(j)
    }).catch(() => setError('Unavailable'))
  }, [role])

  return (
    <Panel icon={<TrendingUp />} title={`Market pulse: ${role}`} foot={data?.note || error || 'Loading live data…'}>
      {!data ? (
        <div className="h-24 animate-pulse rounded-xl bg-canvas" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
          <div className="space-y-2">
            {data.live ? (
              <>
                <div className="rounded-xl bg-canvas px-3 py-2"><div className="flex items-center gap-1.5 text-[11.5px] text-slate"><LiveDot /> Open roles now</div><div className="font-display text-[22px] font-extrabold text-ink"><CountUp value={data.postings ?? 0} /></div></div>
                {data.meanSalary && <div className="rounded-xl bg-canvas px-3 py-2"><div className="text-[11.5px] text-slate">Average advertised pay</div><div className="font-display text-[18px] font-extrabold text-ink">{data.meanSalary.toLocaleString()}</div></div>}
                {data.history && data.history.length > 2 && <div className="rounded-xl bg-canvas px-3 py-2"><div className="text-[11.5px] text-slate">Pay trend, 12 months</div><Sparkline points={data.history.map(h => h.salary)} width={170} /></div>}
              </>
            ) : (
              <div className="rounded-xl bg-canvas px-3 py-3 text-[12.5px] text-slate">Live demand and pay trends appear here once live job data is switched on.</div>
            )}
          </div>
          <div>
            <div className="mb-2 text-[12px] font-semibold text-ink">{data.live ? 'Skills employers mention most' : `Core skills for ${data.occupation || role} (official list)`}</div>
            <div className="space-y-1.5">
              {data.topSkills.map((s, i) => (
                <div key={s.skill} className="flex items-center gap-2 text-[12.5px]">
                  <span className="w-1/2 truncate text-ink" title={s.skill}>{s.skill}</span>
                  {s.pct != null ? (<><div className="flex-1"><AnimatedBar value={s.pct} delay={i * 0.05} /></div><span className="w-9 text-right tabular-nums text-slate">{s.pct}%</span></>) : <span className="text-slate">essential</span>}
                </div>
              ))}
              {!data.topSkills.length && <div className="text-[12.5px] text-slate">No skills data found for this title.</div>}
            </div>
          </div>
        </div>
      )}
    </Panel>
  )
}
