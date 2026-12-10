'use client'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type Variants } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { clsx } from 'clsx'

const EASE = [0.22, 1, 0.36, 1] as const

/* ───────────── Reveal / Stagger ───────────── */

export function Reveal({
  children,
  delay = 0,
  y = 10,
  className,
  as = 'div',
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'section' | 'li' | 'span'
}) {
  const reduce = useReducedMotion()
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: EASE, delay }}
    >
      {children}
    </Comp>
  )
}

const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.02 } },
}
const staggerChild: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
}

export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      variants={staggerParent}
      initial={reduce ? false : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={staggerChild}>
      {children}
    </motion.div>
  )
}

/* ───────────── Numbers ───────────── */

export function CountUp({
  value,
  duration = 1.2,
  prefix = '',
  suffix = '',
  decimals = 0,
  className,
}: {
  value: number
  duration?: number
  prefix?: string
  suffix?: string
  decimals?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20px' })
  const mv = useMotionValue(0)
  const text = useTransform(mv, v =>
    `${prefix}${v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`,
  )
  const [out, setOut] = useState(`${prefix}0${suffix}`)

  useEffect(() => text.on('change', v => setOut(v)), [text])
  useEffect(() => {
    if (!inView) return
    const controls = animate(mv, value, { duration, ease: EASE })
    return () => controls.stop()
  }, [inView, value, duration, mv])

  return (
    <span ref={ref} className={clsx('tabular-nums', className)}>
      {out}
    </span>
  )
}

/* ───────────── Live indicators ───────────── */

export function LiveDot({ color = '#22C55E', className }: { color?: string; className?: string }) {
  return (
    <span className={clsx('relative inline-flex w-2 h-2', className)}>
      <span className="absolute inset-0 rounded-full animate-ping2" style={{ background: color }} />
      <span className="relative w-2 h-2 rounded-full" style={{ background: color }} />
    </span>
  )
}

export function LiveBadge({ label = 'Live', className }: { label?: string; className?: string }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-emerald-700',
        className,
      )}
    >
      <LiveDot />
      {label}
    </span>
  )
}

/* ───────────── Bars & rings ───────────── */

export function AnimatedBar({
  value,
  max = 100,
  color = 'rgb(var(--yb-600))',
  track = 'rgb(var(--yb-slate-50))',
  height = 8,
  delay = 0,
  className,
  shimmer = true,
}: {
  value: number
  max?: number
  color?: string
  track?: string
  height?: number
  delay?: number
  className?: string
  shimmer?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20px' })
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div ref={ref} className={clsx('relative w-full overflow-hidden rounded-full', className)} style={{ height, background: track }}>
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full overflow-hidden"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: inView ? `${pct}%` : 0 }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      >
        {shimmer && (
          <span
            className="absolute inset-0 animate-shimmer"
            style={{
              backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,.45) 50%, transparent 100%)',
              backgroundSize: '200% 100%',
            }}
          />
        )}
      </motion.div>
    </div>
  )
}

export function ProgressRing({
  value,
  size = 96,
  stroke = 8,
  color = 'rgb(var(--yb-600))',
  track = 'rgb(var(--yb-slate-50))',
  label,
  sublabel,
  light = false,
}: {
  value: number
  size?: number
  stroke?: number
  color?: string
  track?: string
  label?: ReactNode
  sublabel?: string
  light?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true })
  const r = size / 2 - stroke / 2 - 1
  const circ = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div ref={ref} className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: inView ? circ * (1 - pct / 100) : circ }}
          transition={{ duration: 1.3, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={clsx('font-display font-bold leading-none', light ? 'text-white' : 'text-ink')} style={{ fontSize: size * 0.24 }}>
          {label ?? <CountUp value={pct} suffix="%" />}
        </span>
        {sublabel && (
          <span className={clsx('mt-1 text-[9.5px] font-semibold uppercase tracking-wider', light ? 'text-white/60' : 'text-slate')}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  )
}

/** Tiny animated sparkline — gives a "live trend" feel to a series of values. */
export function Sparkline({
  points,
  width = 120,
  height = 36,
  color = 'rgb(var(--yb-600))',
}: {
  points: number[]
  width?: number
  height?: number
  color?: string
}) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { once: true })
  if (points.length < 2) return null
  const min = Math.min(...points)
  const max = Math.max(...points)
  const span = max - min || 1
  const step = width / (points.length - 1)
  const coords = points.map((p, i) => [i * step, height - 4 - ((p - min) / span) * (height - 8)] as const)
  const d = coords.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${d} L${width},${height} L0,${height} Z`
  const last = coords[coords.length - 1]
  const gid = `spark-${color.replace('#', '')}`
  return (
    <svg ref={ref} width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".22" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d={area} fill={`url(#${gid})`} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ duration: 0.8, delay: 0.6 }} />
      <motion.path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: inView ? 1 : 0 }}
        transition={{ duration: 1.2, ease: EASE }}
      />
      <motion.circle cx={last[0]} cy={last[1]} r={3.5} fill={color} initial={{ scale: 0 }} animate={{ scale: inView ? 1 : 0 }} transition={{ delay: 1.1 }} />
      <circle cx={last[0]} cy={last[1]} r={3.5} fill={color} className="animate-ping2" style={{ transformOrigin: `${last[0]}px ${last[1]}px` }} />
    </svg>
  )
}
