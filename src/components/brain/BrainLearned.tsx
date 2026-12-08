'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Brain } from 'lucide-react'
import type { BrainFact } from '@/lib/brain-types'

/** Small animated note: "Youbility remembered 3 new things about you". */
export function BrainLearned({ facts }: { facts: BrainFact[] }) {
  if (!facts.length) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="mt-4 overflow-hidden rounded-2xl border border-brand-100 bg-brand-50/70 p-4"
    >
      <div className="flex items-start gap-3">
        <motion.span
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.6, repeat: 2 }}
        >
          <Brain className="h-[18px] w-[18px]" />
        </motion.span>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-ink">
            Youbility remembered {facts.length} new {facts.length === 1 ? 'thing' : 'things'} about you
          </div>
          <ul className="mt-1.5 space-y-0.5 pl-0 text-[13px] text-slate">
            {facts.slice(0, 4).map(f => <li key={f.id} className="list-none">• {f.text}</li>)}
          </ul>
          <Link href="/brain" className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-brand-700 no-underline hover:underline">
            Review or edit what it knows <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
