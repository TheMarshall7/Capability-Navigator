'use client'
// Animated graphics for personality and interest results. Used in the report, while
// people take the tests (live "detecting your type" meters) and when they enter a type
// they already know. Everything falls back to a still picture when the person has
// asked their device for reduced motion.
import { useEffect, useId, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { clsx } from 'clsx'
import { ScanLine, Sparkles } from 'lucide-react'
import { HOLLAND, HOLLAND_ORDER, type Answers, type ExampleAnswer, type Interest } from '@/lib/assessment/questions'
import { B5_NORMS, BIG5_ITEMS, ENNEAGRAM_ITEMS, ENNEAGRAM_TYPES, LETTER_MEANING, TRAITS, TRAIT_ORDER, type Trait } from '@/lib/assessment/personality'
import { OPPOSITE, TYPE_ITEMS, type Axis, type Letter } from '@/lib/assessment/type-items'
import { DISC_GROUPS, DISC_ORDER, DISC_STYLES, discAnswered, discNet, discPicks, selfDisc, type DiscLetter } from '@/lib/assessment/disc'

const EASE = [0.22, 1, 0.36, 1] as const
const AXES: Axis[] = ['EI', 'NS', 'FT', 'JP']
const AXIS_NAME: Record<Axis, string> = { EI: 'Energy', NS: 'Information', FT: 'Decisions', JP: 'Structure' }
const BRAND = 'rgb(var(--yb-600))'
const VIOLET = '#7C3AED'

type Percents = Record<Axis, Record<string, number>>

const grid = (v: unknown): ExampleAnswer => (v && typeof v === 'object' && !Array.isArray(v) ? (v as ExampleAnswer) : {})

// ── 16-type personality ─────────────────────────────────────────────────────────

/** Four tiles that scramble through both letters of each pair, then lock in one by one. */
export function TypeReveal({ code, size = 'lg', caption }: { code: string; size?: 'lg' | 'md'; caption?: string }) {
  const reduce = useReducedMotion()
  const [locked, setLocked] = useState(reduce ? 4 : 0)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (reduce) { setLocked(4); return }
    setLocked(0)
    const spin = setInterval(() => setTick(t => t + 1), 70)
    const timers = [0, 1, 2, 3].map(i => setTimeout(() => setLocked(i + 1), 450 + i * 320))
    const stop = setTimeout(() => clearInterval(spin), 450 + 4 * 320)
    return () => { clearInterval(spin); timers.forEach(clearTimeout); clearTimeout(stop) }
  }, [code, reduce])
  const box = size === 'lg' ? 'h-[68px] w-[54px] text-[38px] sm:h-[78px] sm:w-[62px] sm:text-[44px]' : 'h-12 w-10 text-[26px]'
  return (
    <div className="relative inline-flex flex-col items-center">
      <div className="relative flex gap-2 overflow-hidden rounded-2xl p-1.5">
        {code.split('').map((l, i) => {
          const done = i < locked
          const shown = done ? l : (tick + i) % 2 ? l : OPPOSITE[l as Letter] ?? l
          return (
            <motion.div key={i}
              className={clsx('relative flex items-center justify-center rounded-xl font-display font-extrabold', box,
                done ? 'bg-brand-gradient text-white shadow-[0_10px_30px_-10px_rgb(var(--yb-600)/.65)]' : 'bg-brand-50 text-brand-300')}
              animate={done && !reduce ? { rotateX: [90, 0], scale: [0.9, 1.06, 1] } : {}}
              transition={{ duration: 0.45, ease: EASE }}
              style={{ transformPerspective: 400 }}>
              {shown}
              {done && !reduce && (
                <motion.span className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-brand-400"
                  initial={{ opacity: 0.9, scale: 1 }} animate={{ opacity: 0, scale: 1.35 }} transition={{ duration: 0.7 }} />
              )}
            </motion.div>
          )
        })}
        {!reduce && locked < 4 && (
          <motion.span className="pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/80 to-transparent"
            initial={{ left: '-20%' }} animate={{ left: '110%' }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }} />
        )}
      </div>
      {caption && <motion.div className="mt-1.5 text-[12px] font-semibold text-slate" initial={{ opacity: 0 }} animate={{ opacity: locked >= 4 ? 1 : 0 }}>{caption}</motion.div>}
    </div>
  )
}

/** Each letter pair as a tug of war: the marker springs from the middle to the person's side. */
export function AxisTug({ percents, live = false, estimated = false }: { percents: Partial<Percents>; live?: boolean; estimated?: boolean }) {
  const reduce = useReducedMotion()
  return (
    <div className="space-y-3">
      {AXES.map((axis, i) => {
        const [l, r] = axis.split('')
        const pc = percents[axis]
        const left = pc ? pc[l] : 50
        const known = !!pc
        const win = !known ? null : left >= 50 ? l : r
        const balanced = known && Math.abs(left - 50) <= 6
        return (
          <div key={axis}>
            <div className="mb-1 flex items-center justify-between text-[12.5px] font-semibold">
              <span className={clsx('flex items-center gap-1.5', win === l ? 'text-brand-700' : 'text-slate')}><b className="text-[14px]">{l}</b>{known && !estimated && <span>{left}%</span>}</span>
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate/70">{AXIS_NAME[axis]}</span>
              <span className={clsx('flex items-center gap-1.5', win === r ? 'text-brand-700' : 'text-slate')}>{known && !estimated && <span>{100 - left}%</span>}<b className="text-[14px]">{r}</b></span>
            </div>
            <div className="relative h-3 rounded-full bg-gradient-to-r from-brand-100 via-line to-violet-100">
              <div className="absolute left-1/2 top-[-3px] h-[18px] w-px bg-slate-300" />
              {known && (
                <motion.div className="absolute inset-y-0 rounded-full bg-brand-gradient opacity-80"
                  initial={reduce ? false : { left: '50%', right: '50%' }}
                  animate={left >= 50 ? { left: `${100 - left}%`, right: '50%' } : { left: '50%', right: `${left}%` }}
                  transition={{ duration: live ? 0.4 : 1, ease: EASE, delay: live ? 0 : 0.15 * i }} />
              )}
              <motion.span
                className={clsx('absolute top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full border-[3px] border-white shadow-md', known ? 'bg-brand-600' : 'bg-slate-300')}
                initial={reduce ? false : { left: 'calc(50% - 11px)' }}
                animate={{ left: `calc(${100 - left}% - 11px)` }}
                transition={{ type: 'spring', stiffness: live ? 260 : 120, damping: live ? 22 : 14, delay: live ? 0 : 0.15 * i }}>
                {known && !reduce && !live && (
                  <motion.span className="absolute inset-[-6px] rounded-full ring-2 ring-brand-400" initial={{ opacity: 0.8, scale: 0.6 }} animate={{ opacity: 0, scale: 1.6 }} transition={{ duration: 1.2, delay: 0.15 * i + 0.6 }} />
                )}
              </motion.span>
            </div>
            {known && !live && <div className="mt-1 text-[11.5px] text-slate">{balanced ? 'Balanced: you use both. ' : ''}{win}: {LETTER_MEANING[win!]}.</div>}
          </div>
        )
      })}
    </div>
  )
}

// ── Big Five radar ───────────────────────────────────────────────────────────

const pt = (cx: number, cy: number, r: number, i: number, n: number) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const
}
const poly = (vals: number[], cx: number, cy: number, R: number) => vals.map((v, i) => pt(cx, cy, (Math.max(4, v) / 100) * R, i, vals.length).join(',')).join(' ')

/** A radar chart that sweeps like a scanner, then draws the person's shape against the average. */
export function BigFiveRadar({ scores, live = false, size = 260 }: { scores: Partial<Record<Trait, number>>; live?: boolean; size?: number }) {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<Trait | null>(null)
  const cx = size / 2, cy = size / 2, R = size / 2 - 42
  const vals = TRAIT_ORDER.map(t => scores[t] ?? 0)
  const avg = TRAIT_ORDER.map(t => ((B5_NORMS[t] - 1) / 4) * 100)
  const zero = TRAIT_ORDER.map(() => 4)
  const short: Record<Trait, string> = { O: 'Openness', C: 'Organised', E: 'Outgoing', A: 'Warmth', N: 'Sensitivity' }
  const at = active ? scores[active] : undefined
  const avgOf = (t: Trait) => Math.round(((B5_NORMS[t] - 1) / 4) * 100)
  return (
    <div onMouseLeave={() => setActive(null)}>
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[300px] select-none overflow-visible" role="group"
      aria-label={`Big Five: ${TRAIT_ORDER.map(t => `${TRAITS[t].name} ${scores[t] ?? 'not answered'}`).join(', ')}`}>
      <defs>
        <radialGradient id="b5fill" cx="50%" cy="50%" r="60%"><stop offset="0%" stopColor={BRAND} stopOpacity="0.45" /><stop offset="100%" stopColor={VIOLET} stopOpacity="0.25" /></radialGradient>
        <linearGradient id="b5sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={BRAND} stopOpacity="0" /><stop offset="100%" stopColor={BRAND} stopOpacity="0.35" /></linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map(k => <polygon key={k} points={poly(TRAIT_ORDER.map(() => k * 100), cx, cy, R)} fill="none" stroke="rgb(var(--yb-line))" strokeWidth={1} />)}
      {TRAIT_ORDER.map((_, i) => { const [x, y] = pt(cx, cy, R, i, 5); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgb(var(--yb-line))" /> })}
      {!reduce && (
        <motion.g style={{ originX: `${cx}px`, originY: `${cy}px` }} initial={{ rotate: 0, opacity: 1 }}
          animate={live ? { rotate: 360 } : { rotate: 360, opacity: [1, 1, 0] }}
          transition={live ? { duration: 3.2, repeat: Infinity, ease: 'linear' } : { duration: 1.6, ease: 'linear' }}>
          <path d={`M${cx},${cy} L${cx},${cy - R} A${R},${R} 0 0,1 ${pt(cx, cy, R, 1, 8).join(',')} Z`} fill="url(#b5sweep)" />
          <line x1={cx} y1={cy} x2={cx} y2={cy - R} stroke={BRAND} strokeWidth={1.5} strokeOpacity={0.7} />
        </motion.g>
      )}
      <polygon points={poly(avg, cx, cy, R)} fill="none" stroke="rgb(var(--yb-slate-400))" strokeDasharray="4 4" strokeWidth={1.2} />
      <motion.polygon fill="url(#b5fill)" stroke={BRAND} strokeWidth={2} strokeLinejoin="round"
        initial={reduce ? false : { points: poly(zero, cx, cy, R) }} animate={{ points: poly(vals, cx, cy, R) }}
        transition={{ duration: live ? 0.45 : 1.1, ease: EASE, delay: live || reduce ? 0 : 0.9 }} />
      {TRAIT_ORDER.map((t, i) => {
        const has = scores[t] != null
        const [x, y] = pt(cx, cy, (Math.max(4, vals[i]) / 100) * R, i, 5)
        const [lx, ly] = pt(cx, cy, R + 22, i, 5)
        const on = active === t
        return (
          <motion.g key={t} {...(live ? {} : pick(() => setActive(t)))} aria-label={`${TRAITS[t].name}${has ? ` ${scores[t]}` : ''}`}>
            {!live && <line x1={cx} y1={cy} x2={pt(cx, cy, R, i, 5)[0]} y2={pt(cx, cy, R, i, 5)[1]} stroke={BRAND} strokeOpacity={on ? 0.5 : 0} strokeWidth={2} strokeDasharray="3 4" style={{ transition: 'stroke-opacity .25s' }} />}
            {has && on && !reduce && <motion.circle cx={x} cy={y} fill={BRAND} initial={{ r: 4, opacity: 0.5 }} animate={{ r: [6, 16], opacity: [0.45, 0] }} transition={{ duration: 1.2, repeat: Infinity }} />}
            {has && <motion.circle r={on ? 6.5 : 4.5} fill={on ? BRAND : '#fff'} stroke={BRAND} strokeWidth={2.5}
              initial={reduce ? false : { cx, cy, scale: 0 }} animate={{ cx: x, cy: y, scale: 1 }}
              transition={{ duration: live ? 0.45 : 1.1, ease: EASE, delay: live || reduce ? 0 : 0.9 + i * 0.05 }} />}
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" className={clsx('text-[10.5px] transition-colors', on ? 'fill-brand-700 font-extrabold' : 'fill-slate-500 font-semibold')}>{short[t]}</text>
            {has && !live && <motion.text x={lx} y={ly + 12} textAnchor="middle" dominantBaseline="middle" className="fill-brand-700 text-[10.5px] font-bold"
              initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 + i * 0.08 }}>{scores[t]}</motion.text>}
            {/* generous hit area round each point and label */}
            {!live && <circle cx={(x + lx) / 2} cy={(y + ly) / 2} r={22} fill="transparent" />}
          </motion.g>
        )
      })}
    </svg>
    {!live && (
      <ChartCaption k={active} hint="Tap a point to see what each trait means" colour={BRAND}
        title={active && <>{TRAITS[active].name}{at != null && <span className="ml-1.5 font-semibold text-slate">{at}/100 · typical {avgOf(active)}</span>}</>}
        body={active && (at == null ? 'Not answered yet.' : at >= avgOf(active) + 8 ? `Higher than most: ${TRAITS[active].high}.` : at <= avgOf(active) - 8 ? `Lower than most: ${TRAITS[active].low}.` : `About average: a balance of ${TRAITS[active].high.split(',')[0]} and ${TRAITS[active].low.split(',')[0]}.`)} />
    )}
    </div>
  )
}

// ── Enneagram wheel ──────────────────────────────────────────────────────────

const HEXAD = [1, 4, 2, 8, 5, 7, 1]
const TRIANGLE = [3, 6, 9, 3]

/** The nine-point Enneagram figure draws itself, then the person's type lights up and pulses. */
export function EnneagramWheel({ type, wing, scores, live = false, size = 240 }: { type: number | null; wing?: number | null; scores?: { type: number; score: number }[]; live?: boolean; size?: number }) {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<number | null>(null)
  const cx = size / 2, cy = size / 2, R = size / 2 - 26
  const at = (n: number) => pt(cx, cy, R, n % 9, 9) // 9 sits at the top
  const path = (seq: number[]) => seq.map((n, i) => `${i ? 'L' : 'M'}${at(n).join(',')}`).join(' ')
  const scoreOf = (n: number) => scores?.find(s => s.type === n)?.score
  const delay = (d: number) => (reduce || live ? 0 : d)
  const focus = active ?? (live ? null : type)
  const lines = focus ? [HEXAD, TRIANGLE].flatMap(seq => seq.flatMap((n, i) => (n === focus ? [seq[i - 1], seq[i + 1]] : [])).filter((x): x is number => x != null)) : []
  return (
    <div onMouseLeave={() => setActive(null)}>
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[260px] select-none overflow-visible" role="group"
      aria-label={type ? `Enneagram type ${type}${wing ? ` with a ${wing} wing` : ''}` : 'Enneagram wheel'}>
      <defs><radialGradient id="ennglow"><stop offset="0%" stopColor={VIOLET} stopOpacity="0.5" /><stop offset="100%" stopColor={VIOLET} stopOpacity="0" /></radialGradient></defs>
      <motion.circle cx={cx} cy={cy} r={R} fill="none" stroke="#E9E3F7" strokeWidth={2}
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: live ? 0 : 0.9, ease: EASE }} />
      <motion.path d={path(HEXAD)} fill="none" stroke="#C4B5FD" strokeWidth={1.4}
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: live ? 0 : 1.3, delay: delay(0.5), ease: 'easeInOut' }} />
      <motion.path d={path(TRIANGLE)} fill="none" stroke="#C4B5FD" strokeWidth={1.4}
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: live ? 0 : 0.8, delay: delay(1.1), ease: 'easeInOut' }} />
      {/* the lines that connect the focused type light up */}
      {focus && !live && lines.filter((n, i) => lines.indexOf(n) === i).map(n => (
        <motion.line key={`${focus}-${n}`} x1={at(focus)[0]} y1={at(focus)[1]} x2={at(n)[0]} y2={at(n)[1]} stroke={VIOLET} strokeWidth={2.5} strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.8 }} transition={{ duration: 0.4, delay: active ? 0 : delay(1.9) }} />
      ))}
      {type && <motion.circle cx={at(type)[0]} cy={at(type)[1]} r={34} fill="url(#ennglow)"
        initial={{ opacity: 0 }} animate={reduce ? { opacity: 1 } : { opacity: [0.4, 1, 0.4], scale: [0.9, 1.1, 0.9] }}
        transition={reduce ? {} : { duration: 2.4, repeat: Infinity, delay: delay(1.8) }} style={{ originX: `${at(type)[0]}px`, originY: `${at(type)[1]}px` }} />}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => {
        const [x, y] = at(n)
        const main = n === type
        const isWing = n === wing
        const sc = scoreOf(n)
        const r = main ? 17 : sc != null ? 9 + (sc / 100) * 6 : 11
        const hov = active === n
        return (
          <motion.g key={n} {...(live ? {} : pick(() => setActive(n)))} aria-label={`Type ${n}: ${ENNEAGRAM_TYPES[n].name}`}
            initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: hov ? 1.2 : 1 }}
            transition={hov || active ? { type: 'spring', stiffness: 400, damping: 18 } : { duration: 0.35, delay: delay(0.2 + n * 0.06) }} style={{ originX: `${x}px`, originY: `${y}px`, cursor: live ? undefined : 'pointer', outline: 'none' }}>
            <motion.circle cx={x} cy={y} fill={main ? VIOLET : isWing ? '#DDD6FE' : '#fff'} stroke={main || isWing ? VIOLET : '#C4B5FD'} strokeWidth={2}
              initial={{ r }} animate={{ r }} transition={{ duration: 0.4 }} />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className={clsx('pointer-events-none text-[12px] font-bold', main ? 'fill-white' : 'fill-violet-700')}>{n}</text>
            {!live && <circle cx={x} cy={y} r={18} fill="transparent" />}
          </motion.g>
        )
      })}
    </svg>
    {!live && (
      <ChartCaption k={active ? String(active) : null} colour={VIOLET} hint="Tap a number to explore each type"
        title={active && <>Type {active}: {ENNEAGRAM_TYPES[active].name}{scoreOf(active) != null && <span className="ml-1.5 font-semibold text-slate">{scoreOf(active)}/100</span>}{active === type ? ' · yours' : active === wing ? ' · your wing' : ''}</>}
        body={active && <>Driven by {ENNEAGRAM_TYPES[active].core}. At work: {ENNEAGRAM_TYPES[active].atWork}.</>} />
    )}
    </div>
  )
}

// ── Shared: the caption under an interactive chart ───────────────────────────

/** Details for whatever is hovered or tapped on a chart; a hint when nothing is. */
function ChartCaption({ k, title, body, colour, hint }: { k: string | null; title?: React.ReactNode; body?: React.ReactNode; colour?: string; hint: string }) {
  return (
    <div className="relative mt-2 min-h-[64px]" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {k ? (
          <motion.div key={k} initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }} className="rounded-xl border bg-white/80 px-3 py-2 text-[12.5px] shadow-sm backdrop-blur" style={{ borderColor: colour ? `${colour}55` : undefined }}>
            <div className="font-bold" style={{ color: colour }}>{title}</div>
            <div className="mt-0.5 text-slate">{body}</div>
          </motion.div>
        ) : (
          <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-2 text-center text-[11.5px] text-slate">{hint}</motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Hover on desktop, tap on touch, Enter/Space on keyboard. */
const pick = (set: () => void) => ({
  onMouseEnter: set, onFocus: set, onClick: set, tabIndex: 0, role: 'button',
  onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set() } },
  style: { cursor: 'pointer', outline: 'none' } as React.CSSProperties,
})

// ── DISC circle ──────────────────────────────────────────────────────────────

// Quadrant centres in SVG degrees (y points down): D top-left, I top-right, S bottom-right, C bottom-left
const DISC_ANGLE: Record<DiscLetter, number> = { D: 225, I: 315, S: 45, C: 135 }
const rad = (d: number) => (d * Math.PI) / 180

/**
 * Four quadrants bloom out to each score, a scanner sweeps, then a glowing marker springs
 * to the person's style along a drawn line. Hover or tap a quadrant to read about it.
 */
export function DiscCircle({ scores, primary, live = false, size = 260 }: { scores: Partial<Record<DiscLetter, number>>; primary?: DiscLetter | null; live?: boolean; size?: number }) {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<DiscLetter | null>(null)
  const focus = active ?? (live ? null : primary ?? null)
  const cx = size / 2, cy = size / 2, R = size / 2 - 34
  const wedge = (l: DiscLetter, r = R) => {
    const a0 = rad(DISC_ANGLE[l] - 45 + 1.5), a1 = rad(DISC_ANGLE[l] + 45 - 1.5)
    return `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 0,1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z`
  }
  let vx = 0, vy = 0
  for (const l of DISC_ORDER) {
    const k = ((scores[l] ?? 50) - 50) / 50
    vx += k * Math.cos(rad(DISC_ANGLE[l])); vy += k * Math.sin(rad(DISC_ANGLE[l]))
  }
  // opposite styles both add to the pull, so scale down and keep the marker inside
  vx *= 0.6; vy *= 0.6
  const mag = Math.hypot(vx, vy), cap = 0.74
  if (mag > cap) { vx = (vx / mag) * cap; vy = (vy / mag) * cap }
  const dot = { x: cx + vx * R, y: cy + vy * R }
  const has = DISC_ORDER.some(l => scores[l] != null)
  const delay = (d: number) => (reduce || live ? 0 : d)
  const id = `disc${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const st = focus ? DISC_STYLES[focus] : null
  return (
    <div onMouseLeave={() => setActive(null)}>
      <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[300px] select-none overflow-visible" role="group"
        aria-label={`People Style: ${DISC_ORDER.map(l => `${DISC_STYLES[l].name} ${scores[l] ?? 'not answered'}`).join(', ')}`}>
        <defs>
          {DISC_ORDER.map(l => (
            <radialGradient key={l} id={`${id}${l}`} cx={cx} cy={cy} r={R} gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={DISC_STYLES[l].colour} stopOpacity="0.25" />
              <stop offset="100%" stopColor={DISC_STYLES[l].colour} stopOpacity="0.85" />
            </radialGradient>
          ))}
          <radialGradient id={`${id}glow`}><stop offset="0%" stopColor="#0F172A" stopOpacity="0.35" /><stop offset="100%" stopColor="#0F172A" stopOpacity="0" /></radialGradient>
          <linearGradient id={`${id}sweep`} x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#fff" stopOpacity="0" /><stop offset="100%" stopColor="#fff" stopOpacity="0.55" /></linearGradient>
          <filter id={`${id}soft`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>

        {/* a slowly turning dashed halo keeps the chart feeling alive */}
        <motion.circle cx={cx} cy={cy} r={R + 8} fill="none" stroke="rgb(var(--yb-line))" strokeWidth={1.5} strokeDasharray="2 7" strokeLinecap="round"
          style={{ originX: `${cx}px`, originY: `${cy}px` }} animate={reduce ? {} : { rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }} />
        {DISC_ORDER.map(l => <path key={`bg${l}`} d={wedge(l)} fill={DISC_STYLES[l].colour} fillOpacity={focus === l ? 0.12 : 0.05} style={{ transition: 'fill-opacity .3s' }} />)}
        {[0.25, 0.5, 0.75].map(k => <circle key={k} cx={cx} cy={cy} r={R * k} fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={1} />)}

        {/* petals */}
        {DISC_ORDER.map((l, i) => {
          const v = scores[l]
          const on = focus === l
          const dim = focus && !on
          const k = v == null ? 0 : Math.max(0.1, v / 100)
          return (
            <motion.g key={l} {...pick(() => setActive(l))} aria-label={`${DISC_STYLES[l].name}${v != null ? ` ${v}` : ''}`}>
              {on && !reduce && <motion.path d={wedge(l)} fill={DISC_STYLES[l].colour} filter={`url(#${id}soft)`} style={{ originX: `${cx}px`, originY: `${cy}px` }}
                initial={{ opacity: 0, scale: k }} animate={{ opacity: 0.35, scale: k }} transition={{ duration: 0.3 }} />}
              <motion.path d={wedge(l)} fill={`url(#${id}${l})`} stroke="#fff" strokeWidth={2}
                style={{ originX: `${cx}px`, originY: `${cy}px` }}
                initial={reduce ? false : { scale: 0, opacity: 0 }}
                animate={{ scale: on ? k * 1.05 : k, opacity: dim ? 0.38 : 1 }}
                transition={{ scale: { type: 'spring', stiffness: live ? 260 : 90, damping: live ? 24 : 13, delay: delay(0.3 + i * 0.13) }, opacity: { duration: 0.25 } }} />
              {/* an invisible full-size wedge so small quadrants are easy to hover */}
              <path d={wedge(l)} fill="transparent" />
            </motion.g>
          )
        })}

        {/* scanner sweep */}
        {!reduce && (
          <motion.g style={{ originX: `${cx}px`, originY: `${cy}px` }} initial={{ rotate: -90, opacity: 1 }}
            animate={live ? { rotate: 270 } : { rotate: 270, opacity: [1, 1, 0] }}
            transition={live ? { duration: 3.6, repeat: Infinity, ease: 'linear' } : { duration: 1.6, ease: 'easeInOut' }} className="pointer-events-none">
            <path d={`M${cx},${cy} L${cx},${cy - R} A${R},${R} 0 0,1 ${cx + R * Math.cos(rad(-45))},${cy + R * Math.sin(rad(-45))} Z`} fill={`url(#${id}sweep)`} />
          </motion.g>
        )}

        {/* scores inside each petal */}
        {!live && DISC_ORDER.map((l, i) => {
          const v = scores[l]
          if (v == null) return null
          const r = Math.max(0.42, (v / 100) * 0.62) * R
          const x = cx + r * Math.cos(rad(DISC_ANGLE[l])), y = cy + r * Math.sin(rad(DISC_ANGLE[l]))
          return (
            <motion.text key={`v${l}`} x={x} y={y} textAnchor="middle" dominantBaseline="central" className="pointer-events-none text-[12px] font-extrabold" fill="#fff"
              style={{ paintOrder: 'stroke', stroke: DISC_STYLES[l].colour, strokeWidth: 3 }}
              initial={reduce ? false : { opacity: 0, scale: 0.6 }} animate={{ opacity: focus && focus !== l ? 0.5 : 1, scale: 1 }} transition={{ delay: delay(1.2 + i * 0.08) }}>{v}</motion.text>
          )
        })}

        {/* marker: a line drawn from the centre, then a glowing dot springs to the end */}
        {has && (
          <g className="pointer-events-none">
            <motion.line x1={cx} y1={cy} stroke="#0F172A" strokeOpacity={0.55} strokeWidth={2} strokeLinecap="round" strokeDasharray="1 5"
              initial={reduce ? false : { x2: cx, y2: cy }} animate={{ x2: dot.x, y2: dot.y }}
              transition={{ type: 'spring', stiffness: live ? 200 : 70, damping: 15, delay: delay(1.1) }} />
            <motion.circle r={22} fill={`url(#${id}glow)`} initial={reduce ? false : { cx, cy, opacity: 0 }} animate={{ cx: dot.x, cy: dot.y, opacity: 1 }}
              transition={{ type: 'spring', stiffness: live ? 200 : 70, damping: 15, delay: delay(1.1) }} />
            {!reduce && <motion.circle r={9} fill="none" stroke="#0F172A" strokeWidth={2}
              initial={{ cx, cy, opacity: 0, r: 9 }} animate={{ cx: dot.x, cy: dot.y, opacity: [0.7, 0], r: [9, 22] }}
              transition={{ cx: { type: 'spring', stiffness: live ? 200 : 70, damping: 15, delay: delay(1.1) }, cy: { type: 'spring', stiffness: live ? 200 : 70, damping: 15, delay: delay(1.1) }, opacity: { duration: 1.8, repeat: Infinity, delay: delay(2) }, r: { duration: 1.8, repeat: Infinity, delay: delay(2) } }} />}
            <motion.circle r={8} fill="#0F172A" stroke="#fff" strokeWidth={3}
              initial={reduce ? false : { cx, cy, scale: 0 }} animate={{ cx: dot.x, cy: dot.y, scale: 1 }}
              transition={{ type: 'spring', stiffness: live ? 200 : 70, damping: 15, delay: delay(1.1) }} />
            <motion.circle r={2.5} fill="#fff" initial={reduce ? false : { cx, cy }} animate={{ cx: dot.x, cy: dot.y }}
              transition={{ type: 'spring', stiffness: live ? 200 : 70, damping: 15, delay: delay(1.1) }} />
          </g>
        )}

        {/* letter badges */}
        {DISC_ORDER.map((l, i) => {
          const a = rad(DISC_ANGLE[l]), x = cx + (R + 20) * Math.cos(a), y = cy + (R + 20) * Math.sin(a)
          const on = focus === l || l === primary
          return (
            <motion.g key={`t${l}`} {...pick(() => setActive(l))} aria-label={DISC_STYLES[l].name}
              initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: focus === l ? 1.18 : 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16, delay: focus ? 0 : delay(0.15 + i * 0.08) }} style={{ originX: `${x}px`, originY: `${y}px`, cursor: 'pointer', outline: 'none' }}>
              <circle cx={x} cy={y} r={15} fill={on ? DISC_STYLES[l].colour : '#fff'} stroke={DISC_STYLES[l].colour} strokeWidth={2} />
              <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="pointer-events-none text-[14px] font-extrabold" fill={on ? '#fff' : DISC_STYLES[l].colour}>{l}</text>
            </motion.g>
          )
        })}
      </svg>
      {!live && (
        <ChartCaption k={focus} colour={st?.colour} hint="Tap a quarter to see what it means"
          title={st && focus && <>{focus} · {st.name}{scores[focus] != null && <span className="ml-1.5 font-semibold text-slate">{scores[focus]}/100</span>}</>}
          body={st && <>{st.word[0].toUpperCase() + st.word.slice(1)}. At their best: {st.bestAt}.</>} />
      )}
    </div>
  )
}

/** One bar per DISC letter, filling from the left with a count-up; hover a row to light it up. */
export function DiscBars({ scores, primary }: { scores: Record<DiscLetter, number>; primary?: DiscLetter | null }) {
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<DiscLetter | null>(null)
  return (
    <div className="space-y-2.5" onMouseLeave={() => setHover(null)}>
      {DISC_ORDER.map((l, i) => {
        const s = DISC_STYLES[l]
        const on = hover ? hover === l : l === primary
        return (
          <motion.div key={l} onMouseEnter={() => setHover(l)} className="group"
            initial={reduce ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: reduce ? 0 : 0.3 + i * 0.08 }}>
            <div className="mb-1 flex items-center gap-2 text-[12.5px]">
              <span className="flex h-6 w-6 items-center justify-center rounded-md text-[12px] font-extrabold text-white transition-transform group-hover:scale-110" style={{ background: s.colour }}>{l}</span>
              <span className={clsx('flex-1 font-semibold transition-colors', on ? 'text-ink' : 'text-slate')}>{s.name}</span>
              <span className="font-bold tabular-nums" style={{ color: on ? s.colour : undefined }}><CountUpNum value={scores[l]} delay={reduce ? 0 : 0.4 + i * 0.08} /></span>
            </div>
            <div className="relative h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div className="absolute inset-y-0 left-1/2 w-px bg-white" />
              <motion.div className="relative h-full rounded-full" style={{ background: `linear-gradient(90deg, ${s.colour}66, ${s.colour})` }}
                initial={reduce ? false : { width: 0 }} animate={{ width: `${scores[l]}%` }} transition={{ type: 'spring', stiffness: 60, damping: 14, delay: reduce ? 0 : 0.4 + i * 0.08 }}>
                {!reduce && <motion.span className="absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                  initial={{ left: '-30%' }} animate={{ left: '120%' }} transition={{ duration: 1.1, delay: 1.2 + i * 0.1, ease: 'easeInOut' }} />}
              </motion.div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

function CountUpNum({ value, delay = 0 }: { value: number; delay?: number }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? value : 0)
  useEffect(() => {
    if (reduce) { setN(value); return }
    let raf = 0
    const start = performance.now() + delay * 1000
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / 900))
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, delay, reduce])
  return <>{n}</>
}

// ── Holland hexagon ──────────────────────────────────────────────────────────

/** RIASEC hexagon: the person's interest shape grows out from the centre, top three letters glow. */
export function HollandHex({ interests, size = 230 }: { interests: { key: Interest; score: number }[]; size?: number }) {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<Interest | null>(null)
  const cx = size / 2, cy = size / 2, R = size / 2 - 30
  const top = interests.slice().sort((a, b) => b.score - a.score).slice(0, 3).map(i => i.key)
  const vals = HOLLAND_ORDER.map(k => interests.find(i => i.key === k)?.score ?? 0)
  const score = (k: Interest) => interests.find(i => i.key === k)?.score
  return (
    <div onMouseLeave={() => setActive(null)}>
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[240px] select-none overflow-visible" role="group"
      aria-label={`Interest Code: ${HOLLAND_ORDER.map((k, i) => `${HOLLAND[k].name} ${vals[i]}`).join(', ')}`}>
      <defs><linearGradient id="hexfill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={BRAND} stopOpacity="0.4" /><stop offset="100%" stopColor="rgb(var(--yb-sky))" stopOpacity="0.2" /></linearGradient></defs>
      {[0.33, 0.66, 1].map(k => <polygon key={k} points={poly(HOLLAND_ORDER.map(() => k * 100), cx, cy, R)} fill="none" stroke="rgb(var(--yb-line))" />)}
      <motion.polygon fill="url(#hexfill)" stroke={BRAND} strokeWidth={2} strokeLinejoin="round"
        initial={reduce ? false : { points: poly(HOLLAND_ORDER.map(() => 4), cx, cy, R) }} animate={{ points: poly(vals, cx, cy, R) }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.2 }} />
      {HOLLAND_ORDER.map((k, i) => {
        const [x, y] = pt(cx, cy, R + 16, i, 6)
        const rank = top.indexOf(k)
        const on = active === k
        const [px, py] = pt(cx, cy, (Math.max(4, vals[i]) / 100) * R, i, 6)
        return (
          <motion.g key={k} {...pick(() => setActive(k))} aria-label={`${HOLLAND[k].name} ${vals[i]}`}
            initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1, scale: on ? 1.2 : 1 }} transition={on || active ? { type: 'spring', stiffness: 400, damping: 18 } : { delay: 0.4 + i * 0.07 }}
            style={{ originX: `${x}px`, originY: `${y}px`, cursor: 'pointer', outline: 'none' }}>
            <line x1={cx} y1={cy} x2={px} y2={py} stroke={BRAND} strokeWidth={2} strokeOpacity={on ? 0.7 : 0} strokeLinecap="round" style={{ transition: 'stroke-opacity .25s' }} />
            {on && <circle cx={px} cy={py} r={5} fill={BRAND} stroke="#fff" strokeWidth={2} />}
            {rank < 0 && on && <circle cx={x} cy={y} r={13} fill="none" stroke={BRAND} strokeWidth={2} />}
            {rank >= 0 && <motion.circle cx={x} cy={y} r={13} fill={BRAND} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 1.1 + rank * 0.18 }} style={{ originX: `${x}px`, originY: `${y}px` }} />}
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className={clsx('pointer-events-none text-[12.5px] font-extrabold', rank >= 0 ? 'fill-white' : on ? 'fill-brand-700' : 'fill-slate-400')}>{HOLLAND[k].letter}</text>
            <circle cx={x} cy={y} r={18} fill="transparent" />
          </motion.g>
        )
      })}
    </svg>
    <ChartCaption k={active} colour={BRAND} hint="Tap a letter to see what it means"
      title={active && <>{HOLLAND[active].letter} · {HOLLAND[active].name}{score(active) != null && <span className="ml-1.5 font-semibold text-slate">{score(active)}/100{top.includes(active) ? ` · your #${top.indexOf(active) + 1}` : ''}</span>}</>}
      body={active && <>Enjoys {HOLLAND[active].plain}.</>} />
    </div>
  )
}

// ── Live meters while taking the tests ───────────────────────────────────────

function liveType(a: Answers) {
  const pairs: Record<string, string> = {}
  for (let i = 1; i <= 9; i++) Object.assign(pairs, grid(a[`p_type${i}`]))
  const s: Record<Letter, number> = { E: 0, I: 0, N: 0, S: 0, F: 0, T: 0, J: 0, P: 0 }
  let answered = 0
  for (const q of TYPE_ITEMS) {
    const v = pairs[q.id]
    if (v !== 'a' && v !== 'b') continue
    answered++
    s[v === 'a' ? q.direction : OPPOSITE[q.direction]]++
  }
  const percents: Partial<Percents> = {}
  let code = ''
  for (const axis of AXES) {
    const [l, r] = axis.split('') as [Letter, Letter]
    if (s[l] + s[r] === 0) { code += '?'; continue }
    const p = Math.round((s[l] / (s[l] + s[r])) * 100)
    percents[axis] = { [l]: p, [r]: 100 - p }
    code += p >= 50 ? l : r
  }
  return { percents, code, answered }
}

function liveBigFive(a: Answers) {
  const v = { ...grid(a.p_b5a), ...grid(a.p_b5b) }
  const out: Partial<Record<Trait, number>> = {}
  for (const t of TRAIT_ORDER) {
    const vals = BIG5_ITEMS.filter(i => i.trait === t).map(i => { const n = Number(v[i.id]); return n >= 1 && n <= 5 ? (i.reverse ? 6 - n : n) : null }).filter((n): n is number => n != null)
    if (vals.length) out[t] = Math.round(((vals.reduce((x, y) => x + y, 0) / vals.length - 1) / 4) * 100)
  }
  return out
}

function liveDisc(a: Answers) {
  const picks = discPicks(a)
  const answered = discAnswered(picks)
  const net = discNet(picks)
  const scores: Partial<Record<DiscLetter, number>> = {}
  if (answered) for (const l of DISC_ORDER) scores[l] = Math.round(((net[l] + answered) / (2 * answered)) * 100)
  const leader = answered >= 4 ? [...DISC_ORDER].sort((x, y) => (scores[y] ?? 0) - (scores[x] ?? 0))[0] : null
  return { scores, leader, answered }
}

function liveEnneagram(a: Answers) {
  const v = { ...grid(a.p_enn1), ...grid(a.p_enn2), ...grid(a.p_enn3) }
  const answered = ENNEAGRAM_ITEMS.filter(i => Number(v[i.id]) >= 1)
  const scores = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => {
    const vals = answered.filter(i => i.type === t).map(i => Number(v[i.id]) - 1)
    return { type: t, score: vals.length ? Math.round((vals.reduce((x, y) => x + y, 0) / (vals.length * 4)) * 100) : 0 }
  }).sort((x, y) => y.score - x.score)
  return { scores, leader: answered.length >= 9 ? scores[0].type : null, answered: answered.length }
}

function Scanner({ label, progress, children, tone = 'brand' }: { label: string; progress: number; children: React.ReactNode; tone?: 'brand' | 'violet' }) {
  const reduce = useReducedMotion()
  const done = progress >= 1
  return (
    <div className={clsx('relative mt-6 overflow-hidden rounded-2xl border p-4', tone === 'violet' ? 'border-violet-200 bg-violet-50/40' : 'border-brand-100 bg-brand-50/40')}>
      {!reduce && !done && (
        <motion.div className={clsx('pointer-events-none absolute inset-x-0 h-12 bg-gradient-to-b from-transparent to-transparent', tone === 'violet' ? 'via-violet-300/25' : 'via-brand-300/25')}
          initial={{ top: '-15%' }} animate={{ top: '105%' }} transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }} />
      )}
      <div className="relative mb-3 flex items-center justify-between gap-2">
        <span className={clsx('inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider', tone === 'violet' ? 'text-violet-700' : 'text-brand-700')}>
          {done ? <Sparkles className="h-3.5 w-3.5" /> : <ScanLine className="h-3.5 w-3.5" />} {label}
        </span>
        <span className="text-[11.5px] font-semibold text-slate">{Math.round(Math.min(1, progress) * 100)}%</span>
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}

/**
 * Shown under the personality questions. Updates with every answer, so people can watch
 * their result take shape, and confirms a type they entered themselves.
 */
export function LivePersonality({ qid, answers, quick = false }: { qid: string; answers: Answers; quick?: boolean }) {
  // the quick assessment asks fewer questions, so its meters fill sooner
  const goal = quick ? { type: 16, enn: 18, disc: 7 } : { type: 60, enn: 45, disc: DISC_GROUPS.length }
  const ready = quick ? { type: 16, disc: 7 } : { type: 48, disc: 22 }
  const chip = (v: unknown) => (Array.isArray(v) && typeof v[0] === 'string' ? v[0] : '')
  const t = useMemo(() => liveType(answers), [answers])
  const b5 = useMemo(() => liveBigFive(answers), [answers])
  const enn = useMemo(() => liveEnneagram(answers), [answers])
  const dsc = useMemo(() => liveDisc(answers), [answers])

  if (qid === 'a_mbti') {
    const code = chip(answers.a_mbti)
    return (
      <AnimatePresence mode="wait">
        {code && (
          <motion.div key={code} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/40 p-4 text-center">
            <TypeReveal code={code} caption="Locked in. We’ll skip the type test and use this everywhere." />
            <div className="mx-auto mt-4 max-w-md"><AxisTug percents={selfPercents(code)} estimated /></div>
          </motion.div>
        )}
      </AnimatePresence>
    )
  }
  if (qid === 'a_enneagram') {
    const n = Number(chip(answers.a_enneagram))
    return (
      <AnimatePresence mode="wait">
        {n >= 1 && n <= 9 && (
          <motion.div key={n} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 grid items-center gap-3 rounded-2xl border border-violet-200 bg-violet-50/40 p-4 sm:grid-cols-[200px_1fr]">
            <EnneagramWheel type={n} size={200} />
            <div>
              <div className="font-display text-[18px] font-bold text-violet-800">Type {n}: {ENNEAGRAM_TYPES[n].name}</div>
              <p className="mt-1 text-[13px] text-ink">Driven by {ENNEAGRAM_TYPES[n].core}.</p>
              <p className="mt-2 text-[12px] text-slate">Locked in. We’ll skip the Enneagram statements and use this for coaching.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    )
  }
  if (qid === 'a_disc') {
    const r = selfDisc(chip(answers.a_disc))
    return (
      <AnimatePresence mode="wait">
        {r && (
          <motion.div key={r.code} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 grid items-center gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-[200px_1fr]">
            <DiscCircle scores={r.scores} primary={r.primary} size={200} />
            <div>
              <div className="font-display text-[18px] font-bold text-ink">{r.code}: {r.name}</div>
              <p className="mt-1 text-[13px] text-ink">Mostly {DISC_STYLES[r.primary].word}{r.secondary ? `, and ${DISC_STYLES[r.secondary].word}` : ''}.</p>
              <p className="mt-2 text-[12px] text-slate">Locked in. We’ll skip the People Style word groups and use this for interview, outreach and coaching advice.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    )
  }
  if (qid.startsWith('p_disc')) {
    return (
      <Scanner label={dsc.leader ? `Leaning ${dsc.leader}: ${DISC_STYLES[dsc.leader].name}` : 'Reading your People Style'} progress={dsc.answered / goal.disc}>
        <DiscCircle scores={dsc.scores} primary={dsc.leader} live size={210} />
        <p className="mt-1 text-center text-[11.5px] text-slate">{dsc.answered < ready.disc ? `${dsc.answered} of ${goal.disc} groups. The dot moves towards the words you pick.` : 'Enough for a result. More groups sharpen it.'}</p>
      </Scanner>
    )
  }
  if (qid.startsWith('p_type')) {
    return (
      <Scanner label={t.answered >= ready.type ? 'Your type' : 'Detecting your type'} progress={t.answered / goal.type}>
        <div className="mb-3 flex justify-center gap-1.5">
          {t.code.split('').map((l, i) => (
            <motion.span key={`${i}${l}`} initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.3 }}
              className={clsx('flex h-11 w-9 items-center justify-center rounded-lg font-display text-[22px] font-extrabold', l === '?' ? 'bg-white text-slate-300 ring-1 ring-line' : 'bg-brand-gradient text-white')}
              style={{ transformPerspective: 300 }}>{l}</motion.span>
          ))}
        </div>
        <AxisTug percents={t.percents} live />
        <p className="mt-2 text-[11.5px] text-slate">{t.answered < ready.type ? `Still forming: ${t.answered} of ${goal.type} answered. Letters can flip as you go.` : quick ? 'Enough for a first result. The full assessment and daily questions sharpen it.' : 'Enough answers for a result. The extra screens sharpen it.'}</p>
      </Scanner>
    )
  }
  if (qid.startsWith('p_b5')) {
    const n = Object.keys(b5).length
    return (
      <Scanner label={n === 5 ? 'Your personality shape' : 'Mapping your personality'} progress={n / 5}>
        <BigFiveRadar scores={b5} live size={220} />
        <p className="mt-1 text-center text-[11.5px] text-slate">Dashed line: a typical person. Your shape fills in as you answer.</p>
      </Scanner>
    )
  }
  if (qid.startsWith('p_enn')) {
    return (
      <Scanner label={enn.leader ? `Leaning towards Type ${enn.leader}` : 'Finding your Enneagram type'} progress={enn.answered / goal.enn} tone="violet">
        <EnneagramWheel type={enn.leader} scores={enn.answered ? enn.scores : undefined} live size={200} />
      </Scanner>
    )
  }
  return null
}

function selfPercents(code: string): Partial<Percents> {
  if (!/^[EI][NS][FT][JP]$/.test(code)) return {}
  const out: Partial<Percents> = {}
  AXES.forEach((axis, i) => { const [l, r] = axis.split(''); const on = code[i] === l; out[axis] = { [l]: on ? 65 : 35, [r]: on ? 35 : 65 } })
  return out
}

