'use client'
import { useEffect, useState } from 'react'
import { Activity } from 'lucide-react'

type Bucket = { calls: number; failed: number; inTokens: number; outTokens: number }
type Usage = { days: Record<string, Record<string, Bucket>> }

const EMPTY: Bucket = { calls: 0, failed: 0, inTokens: 0, outTokens: 0 }
const add = (a: Bucket, b: Bucket): Bucket => ({ calls: a.calls + b.calls, failed: a.failed + b.failed, inTokens: a.inTokens + b.inTokens, outTokens: a.outTokens + b.outTokens })
const sum = (m: Record<string, Bucket> = {}) => Object.values(m).reduce(add, EMPTY)

/** Roughly 3 words per 4 "tokens"; round so it reads naturally. */
function words(tokens: number): string {
  const w = Math.round(tokens * 0.75)
  if (w < 100) return `${w}`
  if (w < 10_000) return (Math.round(w / 100) * 100).toLocaleString()
  return (Math.round(w / 1000) * 1000).toLocaleString()
}
const times = (n: number) => n === 1 ? 'once' : `${n.toLocaleString()} times`
const level = (calls: number) => calls === 0 ? 'None yet' : calls < 40 ? 'Light' : calls < 150 ? 'Moderate' : 'Heavy'
const levelColour = (calls: number) => calls < 40 ? 'text-emerald-700' : calls < 150 ? 'text-amber-700' : 'text-red-700'

/** Plain names: the stronger model is slower and costs more. */
const friendlyModel = (m: string) => /pro/i.test(m) ? 'Advanced assistant (slower, uses more credit)' : 'Everyday assistant (quick, uses little credit)'

export function AiUsageCard() {
  const [usage, setUsage] = useState<Usage | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    fetch('/api/ai/usage').then(r => r.ok ? r.json() : Promise.reject()).then(setUsage).catch(() => setError(true))
  }, [])

  const days = Object.keys(usage?.days || {}).sort().reverse()
  const today = new Date().toISOString().slice(0, 10)
  const t = sum(usage?.days[today])
  const lastWeekDays = days.slice(0, 7)
  const week = lastWeekDays.reduce((a, d) => add(a, sum(usage!.days[d])), EMPTY)
  const byKind: Record<string, Bucket> = {}
  for (const d of lastWeekDays) for (const [m, b] of Object.entries(usage!.days[d])) byKind[friendlyModel(m)] = add(byKind[friendlyModel(m)] ?? EMPTY, b)

  return (
    <div className="card mb-5 p-6">
      <div className="mb-1 flex items-center gap-2 font-semibold"><Activity className="h-5 w-5 text-brand-600" /> How much AI you’ve used</div>
      <div className="mb-4 text-[13px] leading-relaxed text-slate">
        Every time Youbility asks the AI for help (writing your CV, matching careers, running a tool), it uses a little of your AI credit. This shows how much, so there are no surprises. We only count the amount, never what you wrote.
      </div>
      {error && <div className="text-[13px] text-slate">We can’t show this right now. Please try again later.</div>}
      {!error && !usage && <div className="text-[13px] text-slate">Loading…</div>}
      {usage && days.length === 0 && <div className="text-[13px] text-slate">Nothing used yet. We’ll start counting the next time you use an AI feature.</div>}
      {usage && days.length > 0 && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line p-4">
              <div className="text-[12px] font-semibold uppercase tracking-wide text-slate">Today</div>
              <div className={`mt-1 text-[20px] font-semibold ${levelColour(t.calls)}`}>{level(t.calls)} use</div>
              <div className="mt-1 text-[13px] text-ink">The AI was asked {times(t.calls)}.</div>
              <div className="text-[12.5px] text-slate">It read about {words(t.inTokens)} words and wrote about {words(t.outTokens)}.</div>
              {t.failed > 0 && <div className="mt-1 text-[12.5px] text-slate">{times(t.failed)} it couldn’t answer (these still use a little credit).</div>}
            </div>
            <div className="rounded-xl border border-line p-4">
              <div className="text-[12px] font-semibold uppercase tracking-wide text-slate">Past 7 days</div>
              <div className="mt-1 text-[20px] font-semibold text-ink">{week.calls.toLocaleString()} {week.calls === 1 ? 'request' : 'requests'}</div>
              <div className="mt-1 text-[13px] text-ink">About {words(week.inTokens)} words read, {words(week.outTokens)} written.</div>
              {week.failed > 0 && <div className="mt-1 text-[12.5px] text-slate">{week.failed.toLocaleString()} didn’t work.</div>}
            </div>
          </div>
          {Object.keys(byKind).length > 0 && (
            <div className="mt-4">
              <div className="mb-1 text-[13px] font-semibold">Which assistant did the work (past 7 days)</div>
              <div className="space-y-1">
                {Object.entries(byKind).sort((a, b) => b[1].calls - a[1].calls).map(([k, b]) => (
                  <div key={k} className="flex justify-between gap-3 text-[13px]"><span className="text-ink">{k}</span><span className="shrink-0 text-slate">{times(b.calls)}</span></div>
                ))}
              </div>
              <div className="mt-2 text-[12.5px] text-slate">The advanced assistant is used for the big jobs, like matching careers and building your report. It uses more credit each time.</div>
            </div>
          )}
          <div className="mt-4 text-[12px] leading-relaxed text-slate">
            “Words” are an estimate. Light use is under 40 requests in a day. The numbers cover this app only, and may start again from zero if the app is moved to a new host.
          </div>
        </>
      )}
    </div>
  )
}
