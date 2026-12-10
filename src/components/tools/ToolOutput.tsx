'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, ArrowRight, Check, CheckCircle2, Copy, Database, Info, ShieldCheck } from 'lucide-react'
import type { Section, ToolResult } from '@/lib/tools/types'
import { AnimatedBar, CountUp, ProgressRing, Stagger, StaggerItem } from '@/components/motion'

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 1800)
        } catch {
          /* clipboard blocked */
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1 text-[12px] font-semibold text-slate transition-colors hover:border-brand-200 hover:text-brand-700 cursor-pointer"
    >
      {done ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? 'Copied' : label}
    </button>
  )
}

function H({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return <h3 className="mb-3 font-display text-[15.5px] font-bold text-ink">{children}</h3>
}

const LIST_ICON = {
  check: <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />,
  warn: <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />,
  bullet: <span className="mt-[7px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-500" />,
}

export function SectionView({ s }: { s: Section }) {
  switch (s.type) {
    case 'text':
      return (
        <div className="card p-5">
          <H>{s.title}</H>
          <p className="whitespace-pre-line text-[14.5px] leading-relaxed text-ink/90">{s.body}</p>
        </div>
      )
    case 'list':
      return (
        <div className="card p-5">
          <H>{s.title}</H>
          <ul className="m-0 list-none space-y-2 p-0">
            {s.items.map((it, i) => (
              <li key={i} className="flex gap-2.5 text-[14px] leading-relaxed text-ink/90">
                {s.style === 'number' ? (
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">{i + 1}</span>
                ) : (
                  LIST_ICON[s.style ?? 'bullet']
                )}
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </div>
      )
    case 'cards':
      return (
        <div>
          <H>{s.title}</H>
          <div className="grid gap-3 sm:grid-cols-2">
            {s.cards.map((c, i) => (
              <div key={i} className="card card-hover p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-display text-[14.5px] font-bold text-ink">{c.title}</div>
                  {c.tag && <span className="flex-shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100">{c.tag}</span>}
                </div>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate">{c.body}</p>
                {c.meta && <div className="mt-2 text-[12px] font-medium text-sky">{c.meta}</div>}
              </div>
            ))}
          </div>
        </div>
      )
    case 'score':
      return (
        <div className="card flex items-center gap-5 p-5">
          <ProgressRing value={s.value} size={104} stroke={9} sublabel={s.label || 'score'} />
          <div>
            <H>{s.title}</H>
            {s.note && <p className="-mt-1 text-[14px] leading-relaxed text-slate">{s.note}</p>}
          </div>
        </div>
      )
    case 'meter':
      return (
        <div className="card p-5">
          <H>{s.title}</H>
          <div className="space-y-3.5">
            {s.bars.map((b, i) => (
              <div key={i}>
                <div className="mb-1.5 flex justify-between gap-3 text-[13.5px]">
                  <span className="font-medium text-ink">{b.label}</span>
                  <span className="font-semibold tabular-nums text-brand-700"><CountUp value={b.value} /></span>
                </div>
                <AnimatedBar value={b.value} delay={i * 0.08} color={b.value >= 70 ? 'linear-gradient(90deg,rgb(var(--yb-bright)),rgb(var(--yb-600)))' : b.value >= 40 ? 'rgb(var(--yb-400))' : 'rgb(var(--yb-200))'} />
                {b.note && <div className="mt-1 text-[12px] text-slate">{b.note}</div>}
              </div>
            ))}
          </div>
        </div>
      )
    case 'compare':
      return (
        <div className="card overflow-hidden">
          {s.title && <div className="border-b border-line px-5 py-3.5"><H>{s.title}</H></div>}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13.5px]">
              <thead>
                <tr className="bg-brand-50/60">
                  <th className="px-4 py-2.5 text-left font-semibold text-slate" />
                  {s.columns.map(c => <th key={c} className="px-4 py-2.5 text-left font-semibold text-brand-800">{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {s.rows.map((r, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="px-4 py-2.5 font-semibold text-ink">{r.label}</td>
                    {r.values.map((v, j) => <td key={j} className="px-4 py-2.5 align-top text-ink/85">{v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
    case 'steps':
      return (
        <div className="card p-5">
          <H>{s.title}</H>
          <div className="relative">
            <div className="absolute bottom-3 left-[13px] top-3 w-[2px] bg-gradient-to-b from-brand-500 to-cyan opacity-30" />
            <div className="space-y-4">
              {s.steps.map((st, i) => (
                <div key={i} className="relative pl-10">
                  <span className="absolute left-0 top-0 flex h-7 w-7 items-center justify-center rounded-full bg-brand-gradient text-[12px] font-bold text-white ring-4 ring-white">{i + 1}</span>
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-semibold text-ink">{st.title}</span>
                    {st.when && <span className="text-[12px] font-medium text-sky">{st.when}</span>}
                  </div>
                  <p className="mt-0.5 text-[13.5px] leading-relaxed text-slate">{st.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    case 'copy':
      return (
        <div className="overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-brand-100 bg-brand-50/60 px-4 py-2.5">
            <span className="text-[13px] font-semibold text-brand-800">{s.title || 'Ready to use'}</span>
            <CopyButton text={s.text} />
          </div>
          <p className="m-0 whitespace-pre-line px-4 py-3.5 text-[14px] leading-relaxed text-ink">{s.text}</p>
        </div>
      )
    case 'beforeAfter':
      return (
        <div>
          <H>{s.title}</H>
          <div className="space-y-3">
            {s.pairs.map((p, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="grid sm:grid-cols-[1fr_auto_1fr]">
                  <div className="bg-slate-50 p-4">
                    <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate">Before</div>
                    <p className="m-0 text-[13.5px] text-slate">{p.before || 'None'}</p>
                  </div>
                  <div className="hidden items-center px-1 text-brand-400 sm:flex"><ArrowRight className="h-4 w-4" /></div>
                  <div className="p-4">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">After</span>
                      <CopyButton text={p.after} />
                    </div>
                    <p className="m-0 text-[13.5px] font-medium text-ink">{p.after}</p>
                  </div>
                </div>
                {p.why && <div className="border-t border-line bg-brand-50/40 px-4 py-2 text-[12.5px] text-slate"><b className="text-brand-700">Why:</b> {p.why}</div>}
              </div>
            ))}
          </div>
        </div>
      )
    case 'chips':
      return (
        <div className="card p-5">
          <H>{s.title}</H>
          <div className="flex flex-wrap gap-2">
            {s.items.map(it => <span key={it} className="rounded-full bg-brand-50 px-3 py-1 text-[13px] font-medium text-brand-800 ring-1 ring-brand-100">{it}</span>)}
          </div>
        </div>
      )
    case 'story':
      return (
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <H>{s.title || 'Your STAR story'}</H>
            <CopyButton text={`Situation: ${s.situation}\nTask: ${s.task}\nAction: ${s.action}\nResult: ${s.result}`} />
          </div>
          {s.capability && <div className="mb-3 inline-flex rounded-full bg-sky-light px-2.5 py-0.5 text-[12px] font-semibold text-sky">Shows: {s.capability}</div>}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {([['S', 'Situation', s.situation], ['T', 'Task', s.task], ['A', 'Action', s.action], ['R', 'Result', s.result]] as const).map(([k, l, v]) => (
              <div key={k} className="rounded-xl bg-canvas p-3">
                <div className="mb-1 flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-brand-700">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-brand-600 text-[11px] text-white">{k}</span>{l}
                </div>
                <p className="m-0 text-[13.5px] leading-relaxed text-ink/90">{v}</p>
              </div>
            ))}
          </div>
        </div>
      )
  }
}

export function ToolOutput({ result }: { result: ToolResult }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
      {result.demo && (
        <div className="mb-4 flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[13.5px] text-amber-900">
          <Info className="mt-0.5 h-4 w-4 flex-shrink-0" /> {result.summary}
        </div>
      )}
      {!result.demo && (
        <div className="mb-5">
          <h2 className="font-display text-[22px] font-extrabold tracking-tight text-ink">{result.title}</h2>
          {result.summary && <p className="mt-1 text-[15px] leading-relaxed text-slate">{result.summary}</p>}
        </div>
      )}
      <Stagger className="space-y-4">
        {result.sections.map((s, i) => (
          <StaggerItem key={i}><SectionView s={s} /></StaggerItem>
        ))}
      </Stagger>
      {result.sources?.length ? (
        <div className="mt-4 flex items-start gap-2 text-[12.5px] text-slate">
          <Database className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-brand-500" /> <span>Based on {result.sources.join(' · ')}</span>
        </div>
      ) : null}
      {result.reviewed && (
        <div className="mt-1.5 flex items-center gap-2 text-[12.5px] text-slate">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Double-checked for invented facts, clichés and missing parts
        </div>
      )}
    </motion.div>
  )
}
