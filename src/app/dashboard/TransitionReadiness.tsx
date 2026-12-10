'use client'
import { TrendingUp } from 'lucide-react'
import { AnimatedBar, CountUp, LiveBadge, ProgressRing } from '@/components/motion'
import Link from 'next/link'
import type { ReadinessComponents } from '@/lib/readiness'

interface TransitionReadinessProps {
  score: number
  components: ReadinessComponents
  delta: number | null
  bottleneckLabel: string
  bottleneckHref: string
}

function ReadinessRing({ value }: { value: number }) {
  const color = value >= 70 ? 'rgb(var(--yb-sky))' : value >= 40 ? 'rgb(var(--yb-500))' : 'rgb(var(--yb-300))'
  return <ProgressRing value={value} size={96} stroke={8} color={color} label={<CountUp value={value} />} sublabel="ready" />
}

function MiniBar({ label, value, delay = 0 }: { label: string; value: number; delay?: number }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs">
        <span className="text-slate">{label}</span>
        <span className="font-semibold tabular-nums text-ink"><CountUp value={value} suffix="%" /></span>
      </div>
      <AnimatedBar value={value} color="rgb(var(--yb-sky))" height={6} delay={delay} />
    </div>
  )
}

export default function TransitionReadiness({
  score,
  components,
  delta,
  bottleneckLabel,
  bottleneckHref,
}: TransitionReadinessProps) {
  return (
    <div className="card h-full p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-sky">Transition readiness</span>
        <LiveBadge label="Updated" />
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-5">
        <ReadinessRing value={score} />
        <div className="min-w-0">
          <div className="font-semibold text-[15px] mb-1">Your readiness score</div>
          <p className="text-xs text-yb-slate leading-relaxed">
            How positioned you are for your top pathway, based on capability match, roadmap progress, and profile depth.
          </p>
          {delta != null && delta !== 0 && (
            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
              <TrendingUp className="h-3 w-3" /> {delta > 0 ? `+${delta}` : delta} since you started
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 mb-4">
        <MiniBar label="Capability match" value={components.capabilityMatch} />
        <MiniBar label="Roadmap progress" value={components.roadmapProgress} delay={0.15} />
        <MiniBar label="Profile depth" value={components.profileDepth} delay={0.3} />
      </div>

      <Link
        href={bottleneckHref}
        className="inline-flex items-center gap-1 rounded-lg bg-sky-light px-3 py-2 text-sm font-semibold text-sky no-underline transition-colors hover:bg-yb-100"
      >
        {bottleneckLabel}
      </Link>
    </div>
  )
}
