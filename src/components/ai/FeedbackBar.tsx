'use client'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ThumbsDown, ThumbsUp } from 'lucide-react'
import { clsx } from 'clsx'
import { useItems } from '@/lib/use-items'

export interface AiFeedback {
  tool: string
  rating: 1 | -1
  reasons?: string[]
  comment?: string
  resultTitle?: string
  promptVersion?: string
}

const REASONS = ['Too generic', 'Wrong about me', 'Made things up', 'Too long', 'Too short', 'Wrong tone', 'Not useful', 'Wrong country']

/**
 * 👍 / 👎 on any AI answer. Saved per user (kind "ai_feedback"); negative
 * feedback is fed back into that user's future prompts by the Brain, and the
 * whole table is what you review to improve prompts.
 */
export function FeedbackBar({ tool, resultTitle, promptVersion }: { tool: string; resultTitle?: string; promptVersion?: string }) {
  const fb = useItems<AiFeedback>('ai_feedback')
  const [rating, setRating] = useState<1 | -1 | null>(null)
  const [reasons, setReasons] = useState<string[]>([])
  const [comment, setComment] = useState('')
  const [done, setDone] = useState(false)

  const submit = async (r: 1 | -1, extra?: { reasons: string[]; comment: string }) => {
    await fb.add({ tool, rating: r, resultTitle, promptVersion, reasons: extra?.reasons, comment: extra?.comment || undefined })
    setDone(true)
  }

  if (done)
    return (
      <div className="mt-6 flex items-center gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-[13.5px] text-slate">
        <Check className="h-4 w-4 text-emerald-600" /> Thanks, {rating === 1 ? 'glad it helped.' : 'Youbility will use this to do better for you next time.'}
      </div>
    )

  return (
    <div className="mt-6 rounded-2xl border border-line bg-white px-4 py-3" data-tour="ai-feedback">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[13.5px] font-medium text-ink">Was this helpful?</span>
        <div className="flex gap-1.5">
          <button type="button" aria-label="Helpful" onClick={() => { setRating(1); submit(1) }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-slate cursor-pointer transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600">
            <ThumbsUp className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Not helpful" onClick={() => setRating(-1)}
            className={clsx('flex h-9 w-9 items-center justify-center rounded-xl border cursor-pointer transition', rating === -1 ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-line bg-white text-slate hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600')}>
            <ThumbsDown className="h-4 w-4" />
          </button>
        </div>
      </div>
      <AnimatePresence>
        {rating === -1 && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <p className="mb-2 mt-3 text-[13px] text-slate">What went wrong? Pick any that apply.</p>
            <div className="flex flex-wrap gap-1.5">
              {REASONS.map(r => {
                const on = reasons.includes(r)
                return (
                  <button key={r} type="button" onClick={() => setReasons(p => (on ? p.filter(x => x !== r) : [...p, r]))}
                    className={clsx('rounded-full border px-3 py-1 text-[12.5px] font-medium cursor-pointer transition', on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink hover:border-brand-300')}>
                    {r}
                  </button>
                )
              })}
            </div>
            <textarea value={comment} onChange={e => setComment(e.target.value)} rows={2} maxLength={500}
              placeholder="Anything else? e.g. “I never managed a team, I supported one”"
              className="mt-3 w-full rounded-xl border border-line bg-white px-3 py-2 text-[13.5px] outline-none focus:border-brand-400" />
            <button type="button" disabled={!reasons.length && !comment.trim()} onClick={() => submit(-1, { reasons, comment: comment.trim() })}
              className="mt-2 rounded-xl border-none bg-brand-600 px-4 py-2 text-[13px] font-semibold text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-50">
              Send feedback
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
