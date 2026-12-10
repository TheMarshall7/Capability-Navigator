'use client'
import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { AiWorking } from '@/components/motion/AiWorking'

const PHASES = [
  {
    title: 'Writing your CV',
    detail: 'Reframing your experience for your target pathway',
  },
  {
    title: 'Cover letter & reframing',
    detail: 'Drafting your pivot letter and before/after examples',
  },
  {
    title: 'ATS checklist',
    detail: 'Running optimisation checks and keyword mapping',
  },
] as const

export const CV_BUILDER_TOTAL_PHASES = PHASES.length

export function CvBuilderGenerationProgress({ phase }: { phase: number }) {
  const [barValue, setBarValue] = useState(0)
  const clampedPhase = Math.min(Math.max(phase, 1), CV_BUILDER_TOTAL_PHASES)
  const info = PHASES[clampedPhase - 1]

  useEffect(() => {
    const phaseStart = ((clampedPhase - 1) / CV_BUILDER_TOTAL_PHASES) * 100
    const phaseEnd = (clampedPhase / CV_BUILDER_TOTAL_PHASES) * 100 - 3
    setBarValue(phaseStart)

    const interval = setInterval(() => {
      setBarValue(prev => {
        if (prev >= phaseEnd) return prev
        return Math.min(phaseEnd, prev + 0.8)
      })
    }, 500)

    return () => clearInterval(interval)
  }, [clampedPhase])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-yb-ink/50 backdrop-blur-sm px-6">
      <Card className="w-full max-w-md !py-8 !px-8 text-center !shadow-2xl">
        <div className="mb-5"><AiWorking size={140} /></div>
        <div className="mb-4 flex justify-center gap-1.5">
          {Array.from({ length: CV_BUILDER_TOTAL_PHASES }, (_, i) => (
            <span key={i} className="h-1.5 rounded-full transition-all duration-500" style={{ width: i + 1 === clampedPhase ? 28 : 10, background: i + 1 <= clampedPhase ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-100))' }} />
          ))}
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-yb-600 mb-2">
          Phase {clampedPhase} of {CV_BUILDER_TOTAL_PHASES}
        </p>
        <h2 className="text-xl mb-2" style={{ fontFamily: 'var(--font-display)' }}>
          {info.title}
        </h2>
        <p className="text-sm text-yb-slate leading-relaxed mb-6">
          {info.detail}
        </p>
        <ProgressBar value={barValue} max={100} color="rgb(var(--yb-600))" />
        <p className="text-xs text-yb-slate mt-3">
          Each step can take up to a minute, please keep this tab open.
        </p>
      </Card>
    </div>
  )
}
