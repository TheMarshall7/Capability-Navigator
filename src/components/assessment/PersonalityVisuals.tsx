'use client'
// Animated graphics for personality and interest results. Used in the report, while
// people take the tests (live "detecting your type" meters) and when they enter a type
// they already know. Everything falls back to a still picture when the person has
// asked their device for reduced motion.
import { useEffect, useMemo, useState } from 'react'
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

// ── Four-letter type ─────────────────────────────────────────────────────────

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
  const cx = size / 2, cy = size / 2, R = size / 2 - 42
  const vals = TRAIT_ORDER.map(t => scores[t] ?? 0)
  const avg = TRAIT_ORDER.map(t => ((B5_NORMS[t] - 1) / 4) * 100)
  const zero = TRAIT_ORDER.map(() => 4)
  const short: Record<Trait, string> = { O: 'Openness', C: 'Organised', E: 'Outgoing', A: 'Warmth', N: 'Sensitivity' }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[300px]" role="img"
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
        return (
          <g key={t}>
            {has && <motion.circle r={4.5} fill="#fff" stroke={BRAND} strokeWidth={2.5}
              initial={reduce ? false : { cx, cy, scale: 0 }} animate={{ cx: x, cy: y, scale: 1 }}
              transition={{ duration: live ? 0.45 : 1.1, ease: EASE, delay: live || reduce ? 0 : 0.9 + i * 0.05 }} />}
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" className="fill-slate-500 text-[10.5px] font-semibold">{short[t]}</text>
            {has && !live && <motion.text x={lx} y={ly + 12} textAnchor="middle" dominantBaseline="middle" className="fill-brand-700 text-[10.5px] font-bold"
              initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 + i * 0.08 }}>{scores[t]}</motion.text>}
          </g>
        )
      })}
    </svg>
  )
}

// ── Enneagram wheel ──────────────────────────────────────────────────────────

const HEXAD = [1, 4, 2, 8, 5, 7, 1]
const TRIANGLE = [3, 6, 9, 3]

/** The nine-point Enneagram figure draws itself, then the person's type lights up and pulses. */
export function EnneagramWheel({ type, wing, scores, live = false, size = 240 }: { type: number | null; wing?: number | null; scores?: { type: number; score: number }[]; live?: boolean; size?: number }) {
  const reduce = useReducedMotion()
  const cx = size / 2, cy = size / 2, R = size / 2 - 26
  const at = (n: number) => pt(cx, cy, R, n % 9, 9) // 9 sits at the top
  const path = (seq: number[]) => seq.map((n, i) => `${i ? 'L' : 'M'}${at(n).join(',')}`).join(' ')
  const scoreOf = (n: number) => scores?.find(s => s.type === n)?.score
  const delay = (d: number) => (reduce || live ? 0 : d)
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[260px]" role="img"
      aria-label={type ? `Enneagram type ${type}${wing ? ` with a ${wing} wing` : ''}` : 'Enneagram wheel'}>
      <defs><radialGradient id="ennglow"><stop offset="0%" stopColor={VIOLET} stopOpacity="0.5" /><stop offset="100%" stopColor={VIOLET} stopOpacity="0" /></radialGradient></defs>
      <motion.circle cx={cx} cy={cy} r={R} fill="none" stroke="#E9E3F7" strokeWidth={2}
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: live ? 0 : 0.9, ease: EASE }} />
      <motion.path d={path(HEXAD)} fill="none" stroke="#C4B5FD" strokeWidth={1.4}
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: live ? 0 : 1.3, delay: delay(0.5), ease: 'easeInOut' }} />
      <motion.path d={path(TRIANGLE)} fill="none" stroke="#C4B5FD" strokeWidth={1.4}
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: live ? 0 : 0.8, delay: delay(1.1), ease: 'easeInOut' }} />
      {type && <motion.circle cx={at(type)[0]} cy={at(type)[1]} r={34} fill="url(#ennglow)"
        initial={{ opacity: 0 }} animate={reduce ? { opacity: 1 } : { opacity: [0.4, 1, 0.4], scale: [0.9, 1.1, 0.9] }}
        transition={reduce ? {} : { duration: 2.4, repeat: Infinity, delay: delay(1.8) }} style={{ originX: `${at(type)[0]}px`, originY: `${at(type)[1]}px` }} />}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => {
        const [x, y] = at(n)
        const main = n === type
        const isWing = n === wing
        const sc = scoreOf(n)
        const r = main ? 17 : sc != null ? 9 + (sc / 100) * 6 : 11
        return (
          <motion.g key={n} initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, delay: delay(0.2 + n * 0.06) }} style={{ originX: `${x}px`, originY: `${y}px` }}>
            <motion.circle cx={x} cy={y} fill={main ? VIOLET : isWing ? '#DDD6FE' : '#fff'} stroke={main || isWing ? VIOLET : '#C4B5FD'} strokeWidth={2}
              initial={{ r }} animate={{ r }} transition={{ duration: 0.4 }} />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className={clsx('text-[12px] font-bold', main ? 'fill-white' : 'fill-violet-700')}>{n}</text>
          </motion.g>
        )
      })}
    </svg>
  )
}

// ── DISC circle ──────────────────────────────────────────────────────────────

// Quadrant centres in SVG degrees (y points down): D top-left, I top-right, S bottom-right, C bottom-left
const DISC_ANGLE: Record<DiscLetter, number> = { D: 225, I: 315, S: 45, C: 135 }
const rad = (d: number) => (d * Math.PI) / 180

/** Four quadrants grow like petals to each score, a scanner sweeps, then a dot lands on the person's style. */
export function DiscCircle({ scores, primary, live = false, size = 240 }: { scores: Partial<Record<DiscLetter, number>>; primary?: DiscLetter | null; live?: boolean; size?: number }) {
  const reduce = useReducedMotion()
  const cx = size / 2, cy = size / 2, R = size / 2 - 30
  const petal = (l: DiscLetter) => {
    const a0 = rad(DISC_ANGLE[l] - 45), a1 = rad(DISC_ANGLE[l] + 45)
    return `M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 0,1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`
  }
  let vx = 0, vy = 0
  for (const l of DISC_ORDER) {
    const k = ((scores[l] ?? 50) - 50) / 50
    vx += k * Math.cos(rad(DISC_ANGLE[l])); vy += k * Math.sin(rad(DISC_ANGLE[l]))
  }
  // opposite styles both add to the pull, so scale down and keep the dot inside the circle
  vx *= 0.6; vy *= 0.6
  const mag = Math.hypot(vx, vy), cap = 0.74
  if (mag > cap) { vx = (vx / mag) * cap; vy = (vy / mag) * cap }
  const dot = { x: cx + vx * R, y: cy + vy * R }
  const has = DISC_ORDER.some(l => scores[l] != null)
  const delay = (d: number) => (reduce || live ? 0 : d)
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[280px]" role="img"
      aria-label={`DISC style: ${DISC_ORDER.map(l => `${DISC_STYLES[l].name} ${scores[l] ?? 'not answered'}`).join(', ')}`}>
      <defs>
        <radialGradient id="discdot"><stop offset="0%" stopColor="#fff" stopOpacity="0.9" /><stop offset="100%" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id="discsweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#0F172A" stopOpacity="0" /><stop offset="100%" stopColor="#0F172A" stopOpacity="0.18" /></linearGradient>
      </defs>
      {DISC_ORDER.map(l => <path key={`bg${l}`} d={petal(l)} fill={DISC_STYLES[l].colour} fillOpacity={0.07} />)}
      {[0.5, 1].map(k => <circle key={k} cx={cx} cy={cy} r={R * k} fill="none" stroke="rgb(var(--yb-line))" />)}
      <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke="rgb(var(--yb-line))" />
      <line x1={cx} y1={cy - R} x2={cx} y2={cy + R} stroke="rgb(var(--yb-line))" />
      {DISC_ORDER.map((l, i) => {
        const v = scores[l]
        const main = l === primary
        return (
          <motion.path key={l} d={petal(l)} fill={DISC_STYLES[l].colour} fillOpacity={main ? 0.55 : 0.32} stroke={DISC_STYLES[l].colour} strokeOpacity={main ? 0.9 : 0.4} strokeWidth={main ? 2 : 1}
            style={{ originX: `${cx}px`, originY: `${cy}px` }}
            initial={reduce ? false : { scale: 0 }} animate={{ scale: v == null ? 0 : Math.max(0.08, v / 100) }}
            transition={{ duration: live ? 0.45 : 0.9, ease: EASE, delay: delay(0.35 + i * 0.12) }} />
        )
      })}
      {!reduce && (
        <motion.g style={{ originX: `${cx}px`, originY: `${cy}px` }} initial={{ rotate: 0, opacity: 1 }}
          animate={live ? { rotate: 360 } : { rotate: 360, opacity: [1, 1, 0] }}
          transition={live ? { duration: 3.6, repeat: Infinity, ease: 'linear' } : { duration: 1.5, ease: 'linear' }}>
          <path d={`M${cx},${cy} L${cx},${cy - R} A${R},${R} 0 0,1 ${cx + R * Math.cos(rad(-45))},${cy + R * Math.sin(rad(-45))} Z`} fill="url(#discsweep)" />
        </motion.g>
      )}
      {DISC_ORDER.map(l => {
        const a = rad(DISC_ANGLE[l]), x = cx + (R + 16) * Math.cos(a), y = cy + (R + 16) * Math.sin(a)
        const main = l === primary
        return (
          <g key={`t${l}`}>
            {main && <motion.circle cx={x} cy={y} r={14} fill={DISC_STYLES[l].colour} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: delay(1.4) }} style={{ originX: `${x}px`, originY: `${y}px` }} />}
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="text-[14px] font-extrabold" fill={main ? '#fff' : DISC_STYLES[l].colour}>{l}</text>
          </g>
        )
      })}
      {has && (
        <>
          {!reduce && <motion.circle cx={dot.x} cy={dot.y} r={16} fill="none" stroke="#0F172A" strokeOpacity={0.35}
            initial={{ cx, cy, scale: 0.6, opacity: 0 }} animate={{ cx: dot.x, cy: dot.y, scale: [0.6, 1.5], opacity: [0.6, 0] }}
            transition={{ cx: { duration: 0.9, delay: delay(1.1), ease: EASE }, cy: { duration: 0.9, delay: delay(1.1), ease: EASE }, scale: { duration: 1.6, repeat: Infinity, delay: delay(2) }, opacity: { duration: 1.6, repeat: Infinity, delay: delay(2) } }}
            style={{ originX: `${dot.x}px`, originY: `${dot.y}px` }} />}
          <motion.circle r={7.5} fill="#0F172A" stroke="#fff" strokeWidth={3}
            initial={reduce ? false : { cx, cy, scale: 0 }} animate={{ cx: dot.x, cy: dot.y, scale: 1 }}
            transition={{ type: 'spring', stiffness: 120, damping: 14, delay: delay(1.1) }} />
        </>
      )}
    </svg>
  )
}

/** Four bars, one per DISC letter. */
export function DiscBars({ scores, primary }: { scores: Record<DiscLetter, number>; primary?: DiscLetter | null }) {
  const reduce = useReducedMotion()
  return (
    <div className="space-y-2">
      {DISC_ORDER.map((l, i) => (
        <div key={l}>
          <div className="mb-0.5 flex justify-between text-[12.5px]">
            <span className={clsx('font-semibold', l === primary ? 'text-ink' : 'text-slate')}><span style={{ color: DISC_STYLES[l].colour }} className="font-extrabold">{l}</span> {DISC_STYLES[l].name}</span>
            <span className="text-slate">{scores[l]}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <motion.div className="h-full rounded-full" style={{ background: DISC_STYLES[l].colour }}
              initial={reduce ? false : { width: 0 }} animate={{ width: `${scores[l]}%` }} transition={{ duration: 0.9, ease: EASE, delay: reduce ? 0 : 0.4 + i * 0.08 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Holland hexagon ──────────────────────────────────────────────────────────

/** RIASEC hexagon: the person's interest shape grows out from the centre, top three letters glow. */
export function HollandHex({ interests, size = 230 }: { interests: { key: Interest; score: number }[]; size?: number }) {
  const reduce = useReducedMotion()
  const cx = size / 2, cy = size / 2, R = size / 2 - 30
  const top = interests.slice().sort((a, b) => b.score - a.score).slice(0, 3).map(i => i.key)
  const vals = HOLLAND_ORDER.map(k => interests.find(i => i.key === k)?.score ?? 0)
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block w-full max-w-[240px]" role="img"
      aria-label={`Holland interests: ${HOLLAND_ORDER.map((k, i) => `${HOLLAND[k].name} ${vals[i]}`).join(', ')}`}>
      <defs><linearGradient id="hexfill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={BRAND} stopOpacity="0.4" /><stop offset="100%" stopColor="rgb(var(--yb-sky))" stopOpacity="0.2" /></linearGradient></defs>
      {[0.33, 0.66, 1].map(k => <polygon key={k} points={poly(HOLLAND_ORDER.map(() => k * 100), cx, cy, R)} fill="none" stroke="rgb(var(--yb-line))" />)}
      <motion.polygon fill="url(#hexfill)" stroke={BRAND} strokeWidth={2} strokeLinejoin="round"
        initial={reduce ? false : { points: poly(HOLLAND_ORDER.map(() => 4), cx, cy, R) }} animate={{ points: poly(vals, cx, cy, R) }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.2 }} />
      {HOLLAND_ORDER.map((k, i) => {
        const [x, y] = pt(cx, cy, R + 16, i, 6)
        const rank = top.indexOf(k)
        return (
          <motion.g key={k} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + i * 0.07 }}>
            {rank >= 0 && <motion.circle cx={x} cy={y} r={13} fill={BRAND} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 1.1 + rank * 0.18 }} style={{ originX: `${x}px`, originY: `${y}px` }} />}
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className={clsx('text-[12.5px] font-extrabold', rank >= 0 ? 'fill-white' : 'fill-slate-400')}>{HOLLAND[k].letter}</text>
          </motion.g>
        )
      })}
    </svg>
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
export function LivePersonality({ qid, answers }: { qid: string; answers: Answers }) {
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
              <p className="mt-2 text-[12px] text-slate">Locked in. We’ll skip the DISC word groups and use this for interview, outreach and coaching advice.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    )
  }
  if (qid.startsWith('p_disc')) {
    return (
      <Scanner label={dsc.leader ? `Leaning ${dsc.leader}: ${DISC_STYLES[dsc.leader].name}` : 'Reading your DISC style'} progress={dsc.answered / DISC_GROUPS.length}>
        <DiscCircle scores={dsc.scores} primary={dsc.leader} live size={210} />
        <p className="mt-1 text-center text-[11.5px] text-slate">{dsc.answered < 22 ? `${dsc.answered} of 28 groups. The dot moves towards the words you pick.` : 'Enough for a result. Finish the rest to sharpen it.'}</p>
      </Scanner>
    )
  }
  if (qid.startsWith('p_type')) {
    return (
      <Scanner label={t.answered >= 48 ? 'Your type' : 'Detecting your type'} progress={t.answered / 60}>
        <div className="mb-3 flex justify-center gap-1.5">
          {t.code.split('').map((l, i) => (
            <motion.span key={`${i}${l}`} initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.3 }}
              className={clsx('flex h-11 w-9 items-center justify-center rounded-lg font-display text-[22px] font-extrabold', l === '?' ? 'bg-white text-slate-300 ring-1 ring-line' : 'bg-brand-gradient text-white')}
              style={{ transformPerspective: 300 }}>{l}</motion.span>
          ))}
        </div>
        <AxisTug percents={t.percents} live />
        <p className="mt-2 text-[11.5px] text-slate">{t.answered < 48 ? `Still forming: ${t.answered} of 60 answered. Letters can flip as you go.` : 'Enough answers for a result. The extra screens sharpen it.'}</p>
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
      <Scanner label={enn.leader ? `Leaning towards Type ${enn.leader}` : 'Finding your Enneagram type'} progress={enn.answered / 45} tone="violet">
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

