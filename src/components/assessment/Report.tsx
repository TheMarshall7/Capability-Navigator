'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle, ArrowRight, BarChart3, Brain, Briefcase, Check, CheckCircle2, ChevronDown, Circle, Clock, Compass, Download, Eye, Heart, Info, Lightbulb,
  Map, Plus, RefreshCw, Route, Search, ShieldCheck, Sparkles, Target, Workflow, X,
} from 'lucide-react'
import { clsx } from 'clsx'
import { Btn } from '@/components/ui/Btn'
import { AiWorking } from '@/components/motion/AiWorking'
import { AnimatedBar, CountUp, ProgressRing, Reveal, Stagger, StaggerItem } from '@/components/motion'
import { celebrate } from '@/components/motion/celebrate'
import { useItems } from '@/lib/use-items'
import { learnFromText } from '@/lib/brain-client'
import { printDocument, safeFilename } from '@/lib/export/print'
import { resultToHtml } from '@/lib/export/result-html'
import { MATCH_WEIGHTS, matchMethod, matchWeight, type MatchFactor } from '@/lib/assessment/scoring'
import { useSignals } from '@/lib/assessment/signals-client'
import { DISMISS_REASONS, type DismissReason } from '@/lib/assessment/learning'
import { CAREER_MAP } from '@/lib/assessment/careers'
import { HOLLAND, hollandCode } from '@/lib/assessment/questions'
import { AxisTug, BigFiveRadar, DiscBars, DiscCircle, EnneagramWheel, HollandHex, TypeReveal } from '@/components/assessment/PersonalityVisuals'
import { DISC_STYLES, type DiscResult } from '@/lib/assessment/disc'
import { ENNEAGRAM_TYPES, TRAITS, enneagramLabel, fourLetterCode, type PersonalityResults } from '@/lib/assessment/personality'
import { HYBRID_TITLES } from '@/lib/assessment/careers-hybrid'
import { trainingRoutes } from '@/lib/assessment/training-routes'
import type { AssessmentRecord, CareerRec, ProfileResults } from '@/lib/assessment/report-types'
import type { Section, ToolResult } from '@/lib/tools/types'
import { AffiliateOffers } from '@/components/AffiliateOffers'


const STATUS = {
  demonstrated: { label: 'Demonstrated', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200', help: 'Backed by a real example you gave' },
  'self-reported': { label: 'Self-reported', cls: 'bg-sky-light text-sky ring-yb-100', help: 'From your answers; add examples to prove it' },
  unknown: { label: 'Unknown', cls: 'bg-slate-50 text-slate ring-line', help: 'No information yet. Not a weakness.' },
}

// ── The report ───────────────────────────────────────────────────────────────

function SectionTitle({ icon, eyebrow, title, sub }: { icon: React.ReactNode; eyebrow: string; title: string; sub?: string }) {
  return (
    <Reveal className="mb-4 mt-10 flex items-start gap-3">
      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white [&>svg]:h-5 [&>svg]:w-5">{icon}</span>
      <div><div className="eyebrow">{eyebrow}</div><h2 className="font-display text-[21px] font-bold text-ink">{title}</h2>{sub && <p className="mt-0.5 text-[13.5px] text-slate">{sub}</p>}</div>
    </Reveal>
  )
}

export function Report({ p, careers, at, onRegenerate }: { p: ProfileResults; careers: CareerRec[]; at: string; onRegenerate: () => void }) {
  const top = careers[0]
  const demonstrated = p.dims.filter(d => d.status === 'demonstrated').length
  return (
    <div className="page-shell-medium">
      {/* Hero */}
      <Reveal>
        <div className="relative overflow-clip rounded-3xl bg-ink-gradient p-6 text-white sm:p-8">
          <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="relative">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-200">Career Discovery report</div>
                <h1 className="mt-1 font-display text-[28px] font-extrabold leading-tight sm:text-[34px]">What you could become</h1>
                <p className="mt-1 text-[13px] text-white/60">Generated {new Date(at).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Btn size="sm" variant="outline" className="!border-white/30 !bg-white/10 !text-white" onClick={() => printDocument(resultToHtml('Career Discovery report', toToolResult(p, careers)), safeFilename('Youbility Career Discovery report'))}><Download className="h-4 w-4" /> Download PDF</Btn>
                <Link href="/portfolio"><Btn size="sm" variant="outline" className="!border-white/30 !bg-white/10 !text-white">Share on my profile</Btn></Link>
                <Link href="/assessment"><Btn size="sm" variant="outline" className="!border-white/30 !bg-white/10 !text-white">Retake</Btn></Link>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 sm:max-w-[520px]">
              {[{ n: p.capabilities.length, l: 'capabilities found' }, { n: demonstrated, l: 'proven by examples' }, { n: careers.length, l: 'careers that fit' }].map(x => (
                <div key={x.l} className="rounded-2xl bg-white/[0.08] px-3 py-3 ring-1 ring-white/10"><div className="font-display text-[26px] font-extrabold leading-none"><CountUp value={x.n} /></div><div className="mt-1 text-[11.5px] text-white/60">{x.l}</div></div>
              ))}
            </div>
            {top && <p className="mt-5 max-w-[620px] text-[15px] text-white/90">Your strongest match is <b className="text-cyan">{top.title}</b> at {top.score}%. Read on to see exactly why, what you’d need, and a 90-day plan.</p>}
          </div>
        </div>
      </Reveal>

      {/* 1. Working style */}
      <SectionTitle icon={<Workflow />} eyebrow="1 · Personal profile" title="How you like to work" sub="A working-style profile, not a permanent personality label." />
      <div className="card p-5 sm:p-6">
        <p className="text-[15px] leading-relaxed text-ink">{p.workStyle.summary}</p>
        <div className="mt-5 space-y-3.5">
          {p.workStyle.axes.map(a => (
            <div key={a.axis}>
              <div className="mb-1 flex justify-between text-[12.5px] font-semibold"><span className={a.value < -0.15 ? 'text-brand-700' : 'text-slate'}>{a.left}</span><span className={a.value > 0.15 ? 'text-brand-700' : 'text-slate'}>{a.right}</span></div>
              <div className="relative h-2.5 rounded-full bg-line">
                <div className="absolute left-1/2 top-0 h-full w-px bg-slate-300" />
                <motion.span initial={{ left: '50%' }} whileInView={{ left: `calc(${((a.value + 1) / 2) * 100}% - 9px)` }} viewport={{ once: true }} transition={{ duration: 0.9, type: 'spring' }} className="absolute -top-[4px] h-[18px] w-[18px] rounded-full border-[3px] border-white bg-brand-600 shadow" />
              </div>
            </div>
          ))}
        </div>
        {p.personality && <PersonalityCard r={p.personality} />}
        {!p.personality && (p.selfTypes?.mbti || p.selfTypes?.enneagram) && (
          <div className="mt-5 rounded-2xl bg-canvas p-4 text-[13px] text-slate">
            <div className="flex flex-wrap gap-2">
              {p.selfTypes.mbti && <span className="rounded-full bg-white px-3 py-1 font-semibold text-ink ring-1 ring-line">Myers-Briggs: {p.selfTypes.mbti}</span>}
              {p.selfTypes.enneagram && <span className="rounded-full bg-white px-3 py-1 font-semibold text-ink ring-1 ring-line">Enneagram: Type {p.selfTypes.enneagram}</span>}
            </div>
            <p className="mt-2">Types you told us you already know. We use them only to describe things in familiar words. They don’t affect your scores or career matches.</p>
          </div>
        )}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <ListBox title="You work best when" items={p.workStyle.bestWhen} icon={<Check className="h-4 w-4 text-emerald-600" />} />
          <ListBox title="Watch out for" items={p.workStyle.watchOut} icon={<Eye className="h-4 w-4 text-amber-600" />} />
        </div>
      </div>

      {/* 2. Capability map */}
      <SectionTitle icon={<BarChart3 />} eyebrow="2 · Capability map" title="Your six capability dimensions" sub="Examples you gave count for 65%, your answers for 35%. Anything without information is “unknown”, never a weakness." />
      <Stagger className="grid gap-3 md:grid-cols-2">
        {p.dims.map((d, i) => (
          <StaggerItem key={d.key}>
            <div className="card h-full p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="font-semibold text-ink">{d.label}</div>
                <div className="flex items-center gap-2">
                  <span title={STATUS[d.status].help} className={clsx('rounded-full px-2 py-0.5 text-[11px] font-bold ring-1', STATUS[d.status].cls)}>{STATUS[d.status].label}</span>
                  <span className="font-display text-[20px] font-extrabold text-brand-600">{d.score ?? '?'}</span>
                </div>
              </div>
              <div className="mt-2">{d.score != null ? <AnimatedBar value={d.score} delay={i * 0.06} /> : <div className="h-2 rounded-full bg-[repeating-linear-gradient(90deg,#DCE6F5_0_6px,transparent_6px_10px)]" />}</div>
              <p className="mt-2 text-[12.5px] leading-snug text-slate">{d.why}</p>
              {d.quotes.length > 0 && <div className="mt-2 space-y-1">{d.quotes.map((q, j) => <div key={j} className="rounded-lg bg-brand-50/60 px-2.5 py-1.5 text-[12px] italic text-brand-900">“{q}”</div>)}</div>}
              <div className="mt-2 text-[11px] text-slate">Confidence: {d.confidence}{d.self != null ? ` · your answers ${d.self}` : ''}{d.evidence != null ? ` · your examples ${d.evidence}` : ''}</div>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      {/* 3. Capabilities + experience */}
      <SectionTitle icon={<Target />} eyebrow="3 · Experience analysis" title="What your experience actually shows" sub="The capabilities underneath your job titles." />
      <div className="card p-5 sm:p-6">
        <p className="text-[15px] leading-relaxed text-ink">{p.experience.summary}</p>
        {p.experience.demonstrates.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{p.experience.demonstrates.map(x => <span key={x} className="rounded-full bg-brand-50 px-3 py-1 text-[12.5px] font-medium text-brand-800">{x}</span>)}</div>}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {p.capabilities.map(c => (
            <div key={c.name} className="rounded-2xl border border-line p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="font-semibold text-ink">{c.name}</div>
                <span className={clsx('flex-shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold ring-1', STATUS[c.status].cls)}>{STATUS[c.status].label}</span>
              </div>
              <p className="mt-1 text-[12.5px] text-slate">{c.description}</p>
              {c.evidence[0] && <p className="mt-1.5 text-[12px] italic text-brand-900">“{c.evidence[0]}”</p>}
              {c.industries.length > 0 && <div className="mt-2 text-[11.5px] text-slate">Also valued in: {c.industries.join(', ')}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Transferable map */}
      {p.transferable.length > 0 && (
        <div className="card mt-4 overflow-x-auto p-5">
          <div className="mb-3 font-semibold">Transferable skills map</div>
          <table className="w-full min-w-[520px] text-[13px]">
            <thead><tr className="text-left text-slate"><th className="pb-2 font-semibold">Capability</th><th className="pb-2 font-semibold">Transfers to</th><th className="pb-2 font-semibold">Example roles</th></tr></thead>
            <tbody>{p.transferable.map(t => <tr key={t.capability} className="border-t border-line align-top"><td className="py-2 pr-3 font-semibold text-ink">{t.capability}</td><td className="py-2 pr-3 text-slate">{t.industries.join(', ')}</td><td className="py-2 text-brand-700">{t.roles.join(', ')}</td></tr>)}</tbody>
          </table>
        </div>
      )}

      {/* 4. Hidden strengths + motivation */}
      <SectionTitle icon={<Lightbulb />} eyebrow="4 · Hidden strengths and motivation" title="What you may be overlooking, and what drives you" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          {p.hidden.map(h => (
            <div key={h.title} className="relative overflow-hidden rounded-2xl border border-yb-100 bg-gradient-to-br from-sky-light to-white p-4">
              <Sparkles className="absolute right-3 top-3 h-4 w-4 text-sky/40" />
              <div className="font-semibold text-ink">{h.title}</div>
              <p className="mt-1 text-[13px] text-slate">{h.why}</p>
            </div>
          ))}
        </div>
        <div className="card p-5">
          <div className="mb-2 flex items-center gap-2 font-semibold"><Heart className="h-4 w-4 text-brand-600" /> Motivation profile</div>
          <p className="text-[13.5px] leading-relaxed text-ink">{p.motivation.summary}</p>
          <div className="mt-3 rounded-2xl bg-brand-50 p-3.5">
            <div className="flex items-baseline gap-2"><span className="text-[12px] font-bold uppercase tracking-wider text-brand-700">Your Holland code</span><span className="font-display text-[22px] font-extrabold tracking-[0.12em] text-brand-700">{hollandCode(p.motivation.interests.map(i => i.key))}</span></div>
            <p className="mt-1 text-[12.5px] text-slate">{p.motivation.interests.slice(0, 3).map(i => `${HOLLAND[i.key].name}: ${HOLLAND[i.key].plain}`).join(' · ')}</p>
            <p className="mt-1 text-[11.5px] text-slate">Holland (RIASEC) interest types are the most widely used way to link interests to careers. Each career below shows its own code.</p>
            <div className="mt-2"><HollandHex interests={p.motivation.interests} size={210} /></div>
          </div>
          <div className="mt-3 space-y-2">
            {p.motivation.interests.map((it, i) => (
              <div key={it.key}><div className="mb-0.5 flex justify-between text-[12.5px]"><span className="text-ink">{it.label} <span className="text-slate">· {HOLLAND[it.key].letter} {HOLLAND[it.key].name}</span></span><span className="font-bold text-brand-600">{it.score}</span></div><AnimatedBar value={it.score} delay={i * 0.05} /></div>
            ))}
          </div>
          {p.motivation.values.length > 0 && <p className="mt-3 text-[12.5px] text-slate"><b className="text-ink">Values:</b> {p.motivation.values.join(' › ')}</p>}
          {p.motivation.more.length > 0 && <p className="mt-1 text-[12.5px] text-slate"><b className="text-ink">More of:</b> {p.motivation.more.join(', ')}</p>}
          {p.motivation.less.length > 0 && <p className="mt-1 text-[12.5px] text-slate"><b className="text-ink">Less of:</b> {p.motivation.less.join(', ')}</p>}
        </div>
      </div>

      {/* 5. Careers */}
      <SectionTitle icon={<Compass />} eyebrow="5 · Career recommendations" title={`${careers.length} careers that fit you`} sub="Filtered by your boundaries, ranked by fixed rules, explained with your own evidence." />
      <div className="mb-4 flex flex-wrap gap-2">{p.boundaries.map(b => <span key={b} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[12px] font-medium text-ink ring-1 ring-line"><ShieldCheck className="h-3.5 w-3.5 text-brand-600" />{b}</span>)}</div>
      <div className="space-y-4">{careers.map((c, i) => <CareerCard key={c.id} c={c} rank={i} />)}</div>
      <div className="mt-3 flex gap-1.5 text-[12px] text-slate"><Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />{matchMethod()} Career interest codes and work styles partly from O*NET 30.2 (U.S. Department of Labor, CC BY 4.0), matched to UK job titles by Youbility.</div>

      {/* 6. Comparison */}
      <SectionTitle icon={<Route />} eyebrow="6 · Career comparison" title="Side by side" />
      <div className="card overflow-x-auto p-5">
        <table className="w-full min-w-[620px] text-[13px]">
          <thead><tr className="text-left text-slate"><th className="pb-2 font-semibold">Career</th><th className="pb-2 font-semibold">Fit</th><th className="pb-2 font-semibold">Difficulty</th><th className="pb-2 font-semibold">Time</th><th className="pb-2 font-semibold">Remote</th><th className="pb-2 font-semibold">Typical pay</th><th className="pb-2 font-semibold">Qualification needed</th></tr></thead>
          <tbody>
            {careers.map(c => (
              <tr key={c.id} className="border-t border-line align-top">
                <td className="py-2.5 pr-3 font-semibold text-ink">{c.title}</td>
                <td className="py-2.5 pr-3 font-bold text-brand-600">{c.score}%</td>
                <td className="py-2.5 pr-3">{c.difficulty}</td>
                <td className="py-2.5 pr-3">{c.months[0]}-{c.months[1]} mo</td>
                <td className="py-2.5 pr-3 capitalize">{c.remote === 'high' ? 'Often' : c.remote === 'some' ? 'Sometimes' : 'Rarely'}</td>
                <td className="py-2.5 pr-3">{c.pay?.mean ? `${c.pay.mean.toLocaleString()} avg · ${c.pay.postings?.toLocaleString()} jobs` : c.refPay ? <span title={`UK occupation: ${c.refPay.occupation}. Source: ${c.refPay.source}`}>£{(Math.round(c.refPay.median / 500) * 500).toLocaleString('en-GB')}{c.refPay.p25 && c.refPay.p75 ? <span className="block text-[11.5px] text-slate">£{(Math.round(c.refPay.p25 / 500) * 500).toLocaleString('en-GB')} to £{(Math.round(c.refPay.p75 / 500) * 500).toLocaleString('en-GB')}</span> : null}{c.refPay.proxy && <span className="block text-[11px] italic text-slate">rough guide, newer role</span>}</span> : <span className="text-slate">No figure</span>}</td>
                <td className="py-2.5 text-slate">{c.mandatory || 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!careers.some(c => c.pay) && <p className="mt-3 text-[12px] text-slate">{careers.some(c => c.refPay) ? 'Pay is the typical yearly figure for full-time UK employees in the matching occupation, from the Office for National Statistics (2025). The smaller line is the range for the middle half of earners. It is a guide, not a promise for one job. ' : ''}Pay and demand never come from AI guesses. Live job data adds salary and demand once it is switched on. Meanwhile, try the <Link href="/tools/salary-reality" className="font-semibold text-brand-600">Salary Reality Check</Link>.</p>}
      </div>

      <div className="card mt-10 flex flex-wrap items-center gap-4 bg-brand-50/50 p-5">
        <Brain className="h-8 w-8 text-brand-600" />
        <div className="flex-1"><div className="font-semibold text-ink">Keep going</div><div className="text-[13px] text-slate">Add a career to your pathways for an explained match, distance score and full roadmap, or prove your capabilities on your profile.</div></div>
        <Link href="/pathways"><Btn size="sm">My pathways</Btn></Link>
        <Link href="/profile"><Btn size="sm" variant="outline">My profile</Btn></Link>
        <Btn size="sm" variant="ghost" onClick={onRegenerate}><RefreshCw className="h-4 w-4" /> Rebuild report</Btn>
      </div>
      <p className="mt-6 text-center text-[11.5px] text-slate">A career discovery and capability assessment, not a validated psychometric test. It does not predict career success. Use it as a starting point for your own research.</p>
    </div>
  )
}

const STRENGTH_WORD = { clear: 'Clear', moderate: 'Moderate', slight: 'Slight, close to balanced' }
const COMPARED_WORD = { higher: 'Higher than most people', average: 'About average', lower: 'Lower than most people' }

function PersonalityCard({ r }: { r: PersonalityResults }) {
  const enn = r.enneagram
  return (
    <div className="mt-5 grid gap-3 lg:grid-cols-2">
      {(r.type || r.bigFive) && (
        <div className="rounded-2xl border border-line p-4">
          <div className="text-[12px] font-bold uppercase tracking-wider text-brand-700">Your four-letter type</div>
          {fourLetterCode(r) && <div className="mt-2 flex justify-center"><TypeReveal code={fourLetterCode(r)!} caption={r.type?.source === 'self' ? 'The type you told us' : r.type ? 'Measured by your answers' : 'Estimated from your Big Five'} /></div>}
          {r.type?.source === 'self' ? (
            <div className="mt-4 space-y-2.5">
              <AxisTug percents={r.type.percents} estimated />
              <p className="text-[11.5px] text-slate">The type you told us you already know. It’s used across Youbility the same way as a tested result. Take our test any time for percentages on each letter.</p>
            </div>
          ) : r.type ? (
            <div className="mt-4 space-y-2.5">
              <AxisTug percents={r.type.percents} />
              {r.style && r.style.code !== r.type.code && <p className="text-[11.5px] text-slate">Your Big Five answers point to {r.style.code} on some letters, so you may be close to the middle there.</p>}
              <p className="text-[11.5px] text-slate">From {r.type.answered} “this or that” pairs{r.type.full ? ' (full version)' : r.type.quick ? ': an early result that sharpens as you answer more (daily questions count too)' : ' (short version)'}. A Myers-Briggs-style self-assessment, not the official MBTI®.</p>
            </div>
          ) : r.style && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {r.style.letters.map(l => (
              <div key={l.trait} className="rounded-xl bg-canvas p-2.5 text-[12px]">
                <div className="font-bold text-ink">{l.letter} <span className="font-normal text-slate">vs {l.other} · {STRENGTH_WORD[l.strength]}</span></div>
                <div className="mt-0.5 text-slate">{l.meaning}</div>
              </div>
            ))}
          </div>
          )}
          {r.bigFive && <div className="mt-4 space-y-2.5">
            <div className="text-[12px] font-bold uppercase tracking-wider text-slate">Big Five traits</div>
            <BigFiveRadar scores={Object.fromEntries(r.bigFive.map(t => [t.trait, t.score]))} />
            {r.bigFive.map((t, i) => (
              <div key={t.trait}>
                <div className="mb-0.5 flex justify-between text-[12.5px]"><span className="font-semibold text-ink">{t.name}</span><span className="text-slate">{COMPARED_WORD[t.compared]}</span></div>
                <AnimatedBar value={t.score} delay={i * 0.05} />
                <div className="mt-0.5 text-[11.5px] text-slate">{t.compared === 'lower' ? TRAITS[t.trait].low : t.compared === 'higher' ? TRAITS[t.trait].high : `A balance of ${TRAITS[t.trait].high.split(',')[0]} and ${TRAITS[t.trait].low.split(',')[0]}`}</div>
              </div>
            ))}
          </div>}
          {r.bigFive && <p className="mt-3 text-[11.5px] text-slate">Big Five: the most researched model of personality (20-item Mini-IPIP).{r.type ? '' : ' Your four letters are estimated from four of the five traits.'} This is not an official Myers-Briggs (MBTI®) result. No type or trait is better than another.</p>}
        </div>
      )}
      {r.disc && <DiscCard d={r.disc} />}
      {enn && (
        <div className="rounded-2xl border border-line p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[12px] font-bold uppercase tracking-wider text-violet-700">Your Enneagram type</span>
            <span className="font-display text-[26px] font-extrabold text-violet-700">{enneagramLabel(enn)}</span>
          </div>
          <div className="mt-2"><EnneagramWheel type={enn.type} wing={enn.wing} scores={enn.scores.length ? enn.scores : undefined} /></div>
          <div className="mt-1 font-display text-[17px] font-bold text-ink">{ENNEAGRAM_TYPES[enn.type].name}</div>
          <p className="mt-1 text-[13px] text-ink">Driven by {ENNEAGRAM_TYPES[enn.type].core}.{enn.wing ? ` With a ${enn.wing} wing: ${ENNEAGRAM_TYPES[enn.wing].core} matters to you too.` : ''}</p>
          <p className="mt-2 text-[12.5px] text-slate"><b className="text-ink">At work:</b> {ENNEAGRAM_TYPES[enn.type].atWork}.</p>
          <p className="mt-1 text-[12.5px] text-slate"><b className="text-ink">Watch for:</b> {ENNEAGRAM_TYPES[enn.type].watch}.</p>
          {enn.source === 'self' && <p className="mt-2 text-[12.5px] text-slate">The type you told us you already know.</p>}
          {enn.quick && <p className="mt-2 text-[12.5px] text-slate">An early result from {enn.answered} statements. It sharpens as you answer more.</p>}
          {enn.close && <p className="mt-2 text-[12.5px] text-slate">Type {enn.close} ({ENNEAGRAM_TYPES[enn.close].name}) scored almost as high. Read both and see which feels truer.</p>}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {enn.scores.length > 0 && enn.scores.map(s => <span key={s.type} className={clsx('rounded-full px-2 py-0.5 text-[11.5px] font-semibold ring-1', s.type === enn.type ? 'bg-violet-600 text-white ring-violet-600' : 'bg-white text-slate ring-line')}>{s.type}: {s.score}</span>)}
          </div>
          <p className="mt-3 text-[11.5px] text-slate">A short Youbility check for reflection and coaching. The Enneagram has little research behind it, so it never changes which careers we suggest.</p>
        </div>
      )}
    </div>
  )
}

function DiscCard({ d }: { d: DiscResult }) {
  const s = DISC_STYLES[d.primary]
  return (
    <div className="rounded-2xl border border-line p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[12px] font-bold uppercase tracking-wider" style={{ color: s.colour }}>Your DISC style</span>
        <span className="font-display text-[26px] font-extrabold" style={{ color: s.colour }}>{d.code}</span>
      </div>
      <div className="mt-2"><DiscCircle scores={d.scores} primary={d.primary} /></div>
      <div className="mt-1 font-display text-[17px] font-bold text-ink">{d.name}</div>
      <p className="mt-1 text-[13px] text-ink">Mostly {s.word}, driven by {s.core}.{d.secondary ? ` With ${DISC_STYLES[d.secondary].name} second: ${DISC_STYLES[d.secondary].word} too.` : ''}</p>
      <div className="mt-3 grid gap-1.5 text-[12.5px] text-slate">
        <p><b className="text-ink">At your best:</b> {s.bestAt}.</p>
        <p><b className="text-ink">How you communicate:</b> {s.communicates}.</p>
        <p><b className="text-ink">Under pressure:</b> you {s.underPressure}.</p>
        <p><b className="text-ink">Managed best with:</b> {s.managedBy}.</p>
        <p><b className="text-ink">Worth working on:</b> {s.watch}.</p>
      </div>
      {d.source !== 'self' && <div className="mt-3"><DiscBars scores={d.scores} primary={d.primary} /></div>}
      {d.bigFiveCode && <p className="mt-2 text-[11.5px] text-slate">Your Big Five answers lean towards {d.bigFiveCode[0]} ({DISC_STYLES[d.bigFiveCode[0] as keyof typeof DISC_STYLES].name}), so you may flex between the two.</p>}
      <p className="mt-3 text-[11.5px] text-slate">{d.source === 'self' ? 'The style you told us you already know.' : d.source === 'bigfive' ? 'Estimated from your Big Five answers. Take the 28 word groups for a measured result.' : `From ${d.answered} most/least word groups${d.quick ? ': an early result that sharpens as you answer more' : ''}, scored on the classic four-factor model.`} A DISC-style self-assessment, not Everything DiSC®. It shapes interview, outreach and coaching advice, never which careers we suggest.</p>
    </div>
  )
}

function ListBox({ title, items, icon }: { title: string; items: string[]; icon: React.ReactNode }) {
  if (!items.length) return null
  return (
    <div className="rounded-2xl bg-canvas p-4">
      <div className="mb-2 text-[13px] font-bold text-ink">{title}</div>
      <ul className="space-y-1.5 pl-0">{items.map(i => <li key={i} className="flex list-none gap-2 text-[13px] text-ink"><span className="mt-0.5">{icon}</span>{i}</li>)}</ul>
    </div>
  )
}

function CareerCard({ c, rank }: { c: CareerRec; rank: number }) {
  const [open, setOpen] = useState(rank === 0)
  const [added, setAdded] = useState(false)
  const [asking, setAsking] = useState(false)
  const { record } = useSignals()
  const toggle = () => setOpen(o => { if (!o) record('view', c); return !o })
  const add = async () => {
    const r = await fetch('/api/discover/add', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ candidate: { title: c.title, whyYou: c.why, overlap: c.score, gaps: c.develop.map(d => d.skill), months: `${c.months[0]}-${c.months[1]} months`, difficulty: c.difficulty === 'Low' ? 'Low' : c.difficulty === 'Moderate' ? 'Medium' : 'High', firstStep: c.plan.d30[0] || c.entry, searchTerms: [c.title], matched: c.have.map(h => ({ did: h, skill: h })) } }) })
    if (r.ok) { setAdded(true); celebrate(null, 24); record('save', c) }
  }
  const label = c.score >= 75 ? 'Strong potential match' : c.score >= 60 ? 'Good potential match' : 'Worth exploring'
  return (
    <Reveal>
      <div className={clsx('card relative overflow-hidden p-5 sm:p-6', rank === 0 && 'ring-2 ring-brand-500/70')}>
        {rank === 0 && <div className="absolute inset-x-0 top-0 h-1 bg-brand-gradient" />}
        <div className="flex flex-wrap items-start gap-4">
          <ProgressRing value={c.score} size={84} stroke={8} sublabel="match" />
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold uppercase tracking-wider text-brand-600">{label}</div>
            <h3 className="font-display text-[20px] font-bold text-ink">{c.title}{HYBRID_TITLES.has(c.title) && <span className="ml-2 align-middle rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700" title="A newer or hybrid role many people don’t know exists">Lesser-known role</span>}</h3>
            <div className="mt-1 flex flex-wrap gap-2 text-[12.5px] text-slate">
              <span>{c.industry}</span>{CAREER_MAP[c.id] && <span title="Holland interest code for this career">· Interest code {hollandCode(CAREER_MAP[c.id].interests)}</span>}<span>· {c.difficulty} transition</span><span className="inline-flex items-center gap-1">· <Clock className="h-3.5 w-3.5" />{c.months[0]}-{c.months[1]} months</span>{c.refPay && <span title={`UK occupation: ${c.refPay.occupation}. Source: ${c.refPay.source}`}>· Typical pay about £{(Math.round(c.refPay.median / 500) * 500).toLocaleString('en-GB')} a year (UK, ONS 2025{c.refPay.proxy ? ', nearest official occupation: a rough guide for a newer role' : ''})</span>}
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-ink">{c.why}</p>
            {c.adjust && <p className={clsx('mt-1.5 text-[12.5px] font-semibold', c.adjust.delta > 0 ? 'text-emerald-700' : 'text-amber-700')}>{c.adjust.delta > 0 ? '+' : ''}{c.adjust.delta} for you: {c.adjust.why.join('; ')}.</p>}
          </div>
        </div>
        <button type="button" onClick={toggle} aria-expanded={open} className="mt-3 inline-flex items-center gap-1 rounded-full border-none bg-brand-50 px-3 py-1.5 text-[12.5px] font-semibold text-brand-700 cursor-pointer">
          {open ? 'Hide' : 'See'} the reasoning and plan <ChevronDown className={clsx('h-4 w-4 transition-transform', open && 'rotate-180')} />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-line p-4">
                  <div className="mb-3 text-[13.5px] font-bold">How we got {c.score}%</div>
                  <div className="space-y-2.5">
                    {(Object.keys(MATCH_WEIGHTS) as MatchFactor[]).map((f, i) => (
                      <div key={f}>
                        <div className="mb-1 flex justify-between text-[12.5px]"><span className="font-semibold text-ink">{MATCH_WEIGHTS[f].label} <span className="font-normal text-slate">× {Math.round(matchWeight(f) * 100)}%</span></span><span className="font-bold text-brand-600">{c.factors[f] ?? '–'}</span></div>
                        <AnimatedBar value={c.factors[f] ?? 0} delay={i * 0.05} />
                        <div className="mt-0.5 text-[11.5px] text-slate">{c.notes[f] ?? 'Not part of this report yet. Rebuild the report to include it.'}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="rounded-2xl bg-emerald-50/60 p-4"><div className="mb-1.5 text-[13px] font-bold text-emerald-800">Capabilities you already have</div><ul className="space-y-1 pl-0">{c.have.map(h => <li key={h} className="flex list-none gap-2 text-[13px] text-ink"><Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />{h}</li>)}</ul></div>
                  <div className="rounded-2xl bg-amber-50/60 p-4"><div className="mb-1.5 text-[13px] font-bold text-amber-800">Capabilities to develop</div><ul className="space-y-1 pl-0">{c.develop.map(d => <li key={d.skill} className="flex list-none items-start gap-2 text-[13px] text-ink"><Plus className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" /><span className="flex-1">{d.skill}</span><span className={clsx('rounded-full px-2 py-0.5 text-[10.5px] font-bold', d.kind === 'formal' ? 'bg-rose-50 text-rose-700' : 'bg-white text-amber-800')}>{d.kind === 'formal' ? 'Formal training' : 'Learn quickly'}</span></li>)}</ul></div>
                  {c.mandatory && <div className="flex gap-2 rounded-2xl border border-rose-200 bg-rose-50/60 p-3 text-[12.5px] text-rose-900"><AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" /><span><b>Required:</b> {c.mandatory}</span></div>}
                  <div className="rounded-2xl border border-line p-3 text-[13px]"><b className="text-ink">Entry route:</b> <span className="text-slate">{c.entry}</span></div>
                </div>
              </div>
              {CAREER_MAP[c.id] && (
                <div className="mt-4 rounded-2xl border border-line p-4">
                  <div className="mb-3 flex items-center gap-2 text-[13.5px] font-bold"><Route className="h-4 w-4 text-brand-600" /> Ways to get qualified</div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {trainingRoutes(CAREER_MAP[c.id]).map(r => (
                      <div key={r.title} className="rounded-xl bg-canvas p-3 text-[13px]">
                        <div className="font-semibold text-ink">{r.title}</div>
                        <p className="mt-0.5 text-slate">{r.note}</p>
                        {r.href && <a href={r.href} target="_blank" rel="noreferrer" className="mt-1 inline-block font-semibold text-brand-600">{r.linkLabel} →</a>}
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[11.5px] text-slate">These are routes to check, not recommendations of a provider. Costs and funding depend on you and change often, so confirm on the official pages.</p>
                </div>
              )}
              <div className="mt-4 rounded-2xl border border-line p-4">
                <div className="mb-3 flex items-center gap-2 text-[13.5px] font-bold"><Map className="h-4 w-4 text-brand-600" /> Your 30/60/90-day plan</div>
                <div className="grid gap-3 md:grid-cols-3">
                  {([['Days 1-30', c.plan.d30], ['Days 31-60', c.plan.d60], ['Days 61-90', c.plan.d90]] as const).map(([t, items], i) => (
                    <div key={t} className="rounded-xl bg-canvas p-3">
                      <div className="mb-2 flex items-center gap-2 text-[12.5px] font-bold text-brand-700"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-gradient text-[11px] text-white">{i + 1}</span>{t}</div>
                      <ul className="space-y-1.5 pl-0">{items.map(x => <li key={x} className="list-none text-[12.5px] leading-snug text-ink">• {x}</li>)}</ul>
                    </div>
                  ))}
                </div>
              </div>
              <AffiliateOffers placement="report_career" careerId={c.id} industry={c.industry} text={[c.title, ...c.develop.map(d => d.skill)].join(' ')} className="mt-4" />
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mt-4 flex flex-wrap gap-2">
          {added ? <Link href="/pathways"><Btn size="sm" variant="outline"><Check className="h-4 w-4" /> Added, see explained match</Btn></Link> : <Btn size="sm" onClick={add}><Plus className="h-4 w-4" /> Add to my pathways</Btn>}
          <Link href={`/jobs?what=${encodeURIComponent(c.title)}`}><Btn size="sm" variant="ghost"><Search className="h-4 w-4" /> Find jobs</Btn></Link>
          <Link href="/tools/career-compare"><Btn size="sm" variant="ghost"><Briefcase className="h-4 w-4" /> Compare careers</Btn></Link>
          <Btn size="sm" variant="ghost" onClick={() => setAsking(a => !a)} aria-expanded={asking}><X className="h-4 w-4" /> Not for me</Btn>
        </div>
        <AnimatePresence initial={false}>
          {asking && <NotForMe onPick={r => { setAsking(false); record('dismiss', c, r) }} />}
        </AnimatePresence>
      </div>
    </Reveal>
  )
}

/** Converts the report into tool-result sections so it reuses the polished PDF export. */
function toToolResult(p: ProfileResults, careers: CareerRec[]): ToolResult {
  const sections: Section[] = [
    { type: 'text', title: 'How you like to work', body: p.workStyle.summary },
    ...(p.personality?.bigFive ? [{ type: 'meter' as const, title: `Personality (Big Five)${fourLetterCode(p.personality) ? `, four-letter type ${fourLetterCode(p.personality)}` : ''}`, bars: p.personality.bigFive.map(t => ({ label: t.name, value: t.score, note: COMPARED_WORD[t.compared] })) }] : []),
    ...(p.personality?.disc ? [{ type: 'meter' as const, title: `DISC style: ${p.personality.disc.code} ${p.personality.disc.name}`, bars: (['D', 'I', 'S', 'C'] as const).map(l => ({ label: `${l} ${DISC_STYLES[l].name}`, value: p.personality!.disc!.scores[l], note: l === p.personality!.disc!.primary ? DISC_STYLES[l].bestAt : undefined })) }] : []),
    ...(p.personality?.enneagram ? [{ type: 'text' as const, title: `Enneagram: ${enneagramLabel(p.personality.enneagram)} ${ENNEAGRAM_TYPES[p.personality.enneagram.type].name}`, body: `Driven by ${ENNEAGRAM_TYPES[p.personality.enneagram.type].core}. At work: ${ENNEAGRAM_TYPES[p.personality.enneagram.type].atWork}. Watch for: ${ENNEAGRAM_TYPES[p.personality.enneagram.type].watch}.` }] : []),
    { type: 'meter', title: 'Capability map', bars: p.dims.map(d => ({ label: `${d.label} (${d.status})`, value: d.score ?? 0, note: d.why })) },
    { type: 'text', title: 'What your experience shows', body: p.experience.summary },
    { type: 'cards', title: 'Capabilities', cards: p.capabilities.map(c => ({ title: c.name, body: c.description, tag: c.status, meta: c.evidence[0] })) },
    { type: 'cards', title: 'Hidden strengths', cards: p.hidden.map(h => ({ title: h.title, body: h.why })) },
    { type: 'text', title: 'What drives you', body: `${p.motivation.summary} Holland interest code: ${hollandCode(p.motivation.interests.map(i => i.key))} (${p.motivation.interests.slice(0, 3).map(i => HOLLAND[i.key].name).join(', ')}).` },
    { type: 'compare', title: 'Career comparison', columns: ['Fit', 'Difficulty', 'Time', 'Qualification needed'], rows: careers.map(c => ({ label: c.title, values: [`${c.score}%`, c.difficulty, `${c.months[0]}-${c.months[1]} months`, c.mandatory || 'No'] })) },
    ...careers.flatMap((c): Section[] => [
      { type: 'text', title: `${c.title}: why it fits`, body: c.why },
      { type: 'list', title: `${c.title}: to develop`, style: 'bullet', items: c.develop.map(d => `${d.skill} (${d.kind === 'formal' ? 'formal training' : 'learn quickly'})`) },
      { type: 'steps', title: `${c.title}: 30/60/90-day plan`, steps: [{ title: 'Days 1-30', body: c.plan.d30.join(' · ') }, { title: 'Days 31-60', body: c.plan.d60.join(' · ') }, { title: 'Days 61-90', body: c.plan.d90.join(' · ') }] },
    ]),
  ]
  return { title: 'What you could become', summary: `Strongest match: ${careers[0]?.title ?? ''}. ${matchMethod()}`, sections }
}

/** Why a career isn't for them: their reason shapes which similar careers move down. */
export function NotForMe({ onPick }: { onPick: (r: DismissReason) => void }) {
  return (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
      <div className="mt-3 rounded-2xl border border-line bg-canvas p-3">
        <div className="mb-2 text-[13px] font-semibold text-ink">What puts you off? We’ll hide it and learn from your answer.</div>
        <div className="flex flex-wrap gap-1.5">
          {DISMISS_REASONS.map((r, i) => (
            <motion.button key={r.id} type="button" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} whileTap={{ scale: 0.95 }}
              onClick={() => onPick(r.id)} className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-[12.5px] font-semibold text-ink ring-1 ring-line hover:bg-brand-50 hover:ring-brand-300">{r.label}</motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
