'use client'
import { celebrate } from '@/components/motion/celebrate'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-browser'
import { motion } from 'framer-motion'
import { AlertTriangle, Check, Loader2, RefreshCw } from 'lucide-react'
import { AiWorking } from '@/components/motion/AiWorking'
import { LiveDot } from '@/components/motion'
import { Btn } from '@/components/ui/Btn'

const STEPS = [
  'Analysing your CV',
  'Identifying transferable skills',
  'Mapping hidden capabilities',
  'Exploring career pathways',
  'Creating transition roadmap',
  'Finalising your profile',
]

export default function GeneratingPage() {
  const [stepIdx, setStepIdx] = useState(0)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // Animate steps while generating
    const stepInterval = setInterval(() => {
      setStepIdx(i => Math.min(i + 1, STEPS.length - 1))
    }, 1200)

    const generate = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { router.push('/auth'); return }

        // Fetch CV text
        const { data: cvData } = await supabase
          .from('cv_uploads')
          .select('extracted_text')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        // Fetch questionnaire answers
        const { data: answersData } = await supabase
          .from('questionnaire_answers')
          .select('question_key, answer_value')
          .eq('user_id', user.id)

        const questionnaireAnswers: Record<string, any> = {}
        answersData?.forEach(row => {
          try { questionnaireAnswers[row.question_key] = JSON.parse(row.answer_value) }
          catch { questionnaireAnswers[row.question_key] = row.answer_value }
        })

        const res = await fetch('/api/generate-profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cvText: cvData?.extracted_text || '',
            questionnaireAnswers,
          }),
        })

        if (res.status === 429) {
          const { error } = await res.json()
          throw new Error(error)
        }
        if (!res.ok) throw new Error('Generation failed. Please try again.')

        clearInterval(stepInterval)
        setStepIdx(STEPS.length - 1)
        celebrate(null, 36)
        setTimeout(() => router.push('/profile'), 900)
      } catch (err: any) {
        clearInterval(stepInterval)
        setError(err.message || 'Something went wrong. Please try again.')
      }
    }

    generate()
    return () => clearInterval(stepInterval)
  }, [])

  if (error) return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500"><AlertTriangle className="h-7 w-7" /></div>
      <h2 className="font-display text-2xl font-bold mb-3">Something went wrong</h2>
      <p className="text-slate mb-6 max-w-sm leading-relaxed">{error}</p>
      <Btn onClick={() => window.location.reload()}><RefreshCw className="h-4 w-4" /> Try again</Btn>
    </div>
  )

  const pct = Math.round(((stepIdx + 1) / STEPS.length) * 100)

  return (
    <div className="min-h-[78vh] flex flex-col items-center justify-center px-6 py-10 text-center">
      <AiWorking size={170} />

      <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-brand-700 shadow-card ring-1 ring-brand-100">
        <LiveDot color="rgb(var(--yb-600))" /> Analysing · {pct}%
      </div>
      <h2 className="mt-4 font-display text-[28px] font-extrabold tracking-tight sm:text-[34px]">
        Building your capability profile
      </h2>
      <p className="mt-2 text-slate mb-8 max-w-[400px] leading-relaxed">
        This usually takes about 30 seconds. We&apos;re looking beyond your CV to find what you&apos;re genuinely capable of.
      </p>

      <div className="card w-full max-w-sm p-2 text-left">
        {STEPS.map((s, i) => {
          const done = i < stepIdx
          const on = i === stepIdx
          return (
            <motion.div
              key={s}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5"
              animate={{ opacity: i <= stepIdx ? 1 : 0.35, backgroundColor: on ? 'rgb(var(--yb-50))' : 'rgba(0,0,0,0)' }}
              transition={{ duration: 0.4 }}
            >
              <span className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${done ? 'bg-emerald-500 text-white' : on ? 'bg-brand-600 text-white' : 'bg-canvas ring-1 ring-line'}`}>
                {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : on ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              </span>
              <span className={`text-sm ${on ? 'font-semibold text-ink' : done ? 'text-ink' : 'text-slate'}`}>{s}</span>
            </motion.div>
          )
        })}
      </div>
      <p className="mt-6 max-w-[360px] text-[13px] text-slate">💡 Tip: your hobbies and side projects often reveal the strongest hidden capabilities.</p>
    </div>
  )
}
