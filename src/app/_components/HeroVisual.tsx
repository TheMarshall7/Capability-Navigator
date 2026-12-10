'use client'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ArrowUpRight, Sparkles, TrendingUp } from 'lucide-react'
import { AnimatedBar, LiveBadge, ProgressRing, Sparkline } from '@/components/motion'

const PERSONAS = [
  {
    from: 'Secondary Teacher',
    caps: [
      ['Instructional design', 92],
      ['Stakeholder communication', 86],
      ['Data-led iteration', 74],
    ],
    paths: [
      ['Learning Designer', 88],
      ['Customer Success Manager', 79],
      ['Product Manager', 64],
    ],
    trend: [38, 41, 40, 46, 49, 52, 55, 61],
  },
  {
    from: 'Registered Nurse',
    caps: [
      ['Calm under pressure', 94],
      ['Complex advocacy', 88],
      ['Process improvement', 71],
    ],
    paths: [
      ['Clinical Implementation Lead', 86],
      ['HealthTech Customer Success', 81],
      ['Patient Experience Manager', 73],
    ],
    trend: [42, 44, 47, 46, 51, 55, 58, 63],
  },
  {
    from: 'Events Manager',
    caps: [
      ['High-stakes operations', 93],
      ['Vendor negotiation', 84],
      ['Budget ownership', 77],
    ],
    paths: [
      ['Operations Manager', 87],
      ['Programme Manager', 78],
      ['Partnerships Lead', 69],
    ],
    trend: [33, 36, 39, 44, 43, 48, 53, 57],
  },
] as const

export default function HeroVisual() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI(v => (v + 1) % PERSONAS.length), 5200)
    return () => clearInterval(t)
  }, [])
  const p = PERSONAS[i]
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 160, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 160, damping: 18 })
  const chipX = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 120, damping: 16 })
  const chipY = useSpring(useTransform(my, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 16 })

  return (
    <div
      className="relative mx-auto w-full max-w-[460px] [perspective:1100px]"
      onPointerMove={e => {
        if (e.pointerType === 'touch') return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onPointerLeave={() => { mx.set(0); my.set(0) }}
    >
      {/* glow */}
      <div className="absolute -inset-10 -z-10 rounded-[48px] bg-[radial-gradient(closest-side,rgb(var(--yb-600)/.22),transparent)]" />

      <motion.div
        initial={{ opacity: 0, y: 24, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="relative rounded-3xl border border-white/70 bg-white/90 p-5 shadow-[0_30px_80px_-30px_rgb(var(--yb-ink)/.35)] sm:backdrop-blur"
      >
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate">Capability profile</div>
          <LiveBadge label="Analysing" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45 }}
          >
            <div className="mt-3 flex items-center gap-4">
              <ProgressRing value={p.paths[0][1]} size={78} stroke={7} sublabel="best fit" />
              <div className="min-w-0">
                <div className="text-[12px] text-slate">Currently</div>
                <div className="font-display text-[17px] font-bold text-ink truncate">{p.from}</div>
                <div className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600">
                  <ArrowUpRight className="h-3.5 w-3.5" /> next: {p.paths[0][0]}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {p.caps.map(([label, v], k) => (
                <div key={label}>
                  <div className="mb-1 flex justify-between text-[12.5px]">
                    <span className="font-medium text-ink">{label}</span>
                    <span className="tabular-nums text-slate">{v}</span>
                  </div>
                  <AnimatedBar value={v} delay={0.15 * k} height={6} />
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-[1fr_auto] items-end gap-3 rounded-2xl bg-canvas p-3.5">
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate">Pathways found</div>
                {p.paths.slice(1).map(([label, v]) => (
                  <div key={label} className="flex items-center justify-between gap-3 text-[12.5px]">
                    <span className="truncate text-ink">{label}</span>
                    <span className="rounded-full bg-white px-2 py-0.5 font-semibold tabular-nums text-brand-700 ring-1 ring-brand-100">{v}%</span>
                  </div>
                ))}
              </div>
              <div className="text-right">
                <Sparkline points={[...p.trend]} width={96} height={40} />
                <div className="mt-0.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-600">
                  <TrendingUp className="h-3 w-3" /> demand rising
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* floating chips */}
      <motion.div
        className="absolute -left-14 top-[60%] hidden sm:flex items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2 shadow-lift animate-float"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{ x: chipX, y: chipY }}
        transition={{ delay: 0.6 }}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Sparkles className="h-4 w-4" /></span>
        <span className="text-[12px] leading-tight">
          <b className="block text-ink">4 hidden strengths</b>
          <span className="text-slate">your CV never mentioned</span>
        </span>
      </motion.div>
      <motion.div
        className="absolute -right-5 -bottom-6 hidden sm:block rounded-2xl border border-line bg-white px-3 py-2 shadow-lift animate-float [animation-delay:1.5s]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{ x: chipX, y: chipY }}
        transition={{ delay: 0.8 }}
      >
        <div className="text-[11px] text-slate">Roadmap ready</div>
        <div className="font-display text-[15px] font-bold text-ink">90-day plan ✓</div>
      </motion.div>
    </div>
  )
}
