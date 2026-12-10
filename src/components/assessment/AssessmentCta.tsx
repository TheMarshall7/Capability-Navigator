'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useItems } from '@/lib/use-items'
import { QUESTIONS, isAnswered } from '@/lib/assessment/questions'
import type { AssessmentRecord } from '@/lib/assessment/report-types'

/** Dashboard card that starts, resumes or opens the Career Discovery Assessment. */
export function AssessmentCta() {
  const store = useItems<AssessmentRecord>('assessment')
  if (store.mode === 'loading') return null
  const rec = store.items[0]?.data
  const done = !!rec?.completedAt
  const answered = rec ? QUESTIONS.filter(q => isAnswered(q, rec.answers?.[q.id])).length : 0
  const pct = Math.round((answered / QUESTIONS.length) * 100)
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card relative mb-6 overflow-clip p-5 sm:p-6" data-tour="assessment-cta">
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-cyan/15 blur-2xl" />
      <div className="relative flex flex-wrap items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow"><Sparkles className="h-6 w-6" /></span>
        <div className="min-w-0 flex-1">
          <div className="text-[11.5px] font-bold uppercase tracking-wider text-brand-600">Career Discovery Assessment</div>
          <div className="font-display text-[18px] font-bold text-ink">{done ? 'Your Career Discovery report is ready' : rec ? `You’re ${pct}% through, pick up where you left off` : 'Find out what you could become, in 20-30 minutes'}</div>
          <div className="text-[13px] text-slate">{done ? 'Capability map, working style, and 3-5 careers with a 90-day plan.' : 'A guided conversation about what you’ve done and what you want, not a school exam.'}</div>
          {rec && !done && <div className="mt-2 h-1.5 max-w-[260px] overflow-hidden rounded-full bg-line"><motion.div className="h-full bg-brand-gradient" initial={{ width: 0 }} animate={{ width: `${pct}%` }} /></div>}
        </div>
        <Link href={done ? '/assessment/report' : '/assessment'} className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-[14px] font-semibold text-white no-underline hover:bg-brand-700">
          {done ? 'Open report' : rec ? 'Continue' : 'Start'} <ArrowRight className="h-4 w-4" />
        </Link>
        {!rec?.quickAt && !rec?.completedAt && <Link href="/assessment/quick" className="text-[13px] font-semibold text-brand-600 no-underline hover:underline">Or try the 10-minute quick assessment</Link>}
      </div>
    </motion.div>
  )
}
