'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle, ArrowRight, BarChart3, Brain, Briefcase, Check, CheckCircle2, ChevronDown, Circle, Clock, Compass, Download, Eye, Heart, Info, Lightbulb,
  Map, Plus, RefreshCw, Route, Search, ShieldCheck, Sparkles, Target, Workflow,
} from 'lucide-react'
import { clsx } from 'clsx'
import { Btn } from '@/components/ui/Btn'
import { AiWorking } from '@/components/motion/AiWorking'
import { AnimatedBar, CountUp, ProgressRing, Reveal, Stagger, StaggerItem } from '@/components/motion'
import { celebrate } from '@/components/motion/celebrate'
import { useItems } from '@/lib/use-items'
import { learnFromText } from '@/lib/brain-client'
import { printDocument, safeFilename } from '@/lib/export/print'
import { resultToHtml } from '@/lib/export/result-html'
import type { AssessmentRecord, CareerRec, ProfileResults } from '@/lib/assessment/report-types'
import { Report } from '@/components/assessment/Report'
import { liveResults } from '@/lib/assessment/live'
import { exampleText } from '@/lib/assessment/scoring'
import { QUESTIONS } from '@/lib/assessment/questions'
import { useSignals } from '@/lib/assessment/signals-client'
import { useModel } from '@/lib/assessment/model-client'
import { trackEvent } from '@/lib/analytics'
import { ShareCard } from '@/components/share/ShareCard'
import { fourLetterCode, personality } from '@/lib/assessment/personality'

const STAGES = ['Reading your CV and examples', 'Rating the evidence for each capability', 'Building your working-style profile', 'Matching you against nearly 600 careers', 'Explaining each match and planning your next 90 days']

export default function AssessmentReportPage() {
  const store = useItems<AssessmentRecord>('assessment')
  const rec = store.items[0]
  const [stage, setStage] = useState(-1)
  const [error, setError] = useState('')
  const running = useRef(false)

  const generate = useCallback(async (force = false) => {
    if (!rec || running.current) return
    running.current = true
    setError('')
    try {
      let profile = force ? undefined : rec.data.profile
      setStage(0)
      const tick = setInterval(() => setStage(s => (s < 2 ? s + 1 : s)), 6000)
      if (!profile) {
        const r = await fetch('/api/assessment/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers: rec.data.answers }) })
        const j = await r.json()
        clearInterval(tick)
        if (!r.ok) throw new Error(j.error || 'Could not build your profile.')
        profile = j.profile as ProfileResults
        await store.update(rec.id, { profile })
        // Let the memory learn values, constraints and achievements from the assessment
        const a = rec.data.answers
        learnFromText('Career Discovery Assessment', [a.d_proud && `Proudest achievement: ${exampleText(a.d_proud)}`, a.d_outside && `Outside work: ${Array.isArray(a.d_outside) ? a.d_outside.map(id => QUESTIONS.find(q => q.id === 'd_outside')?.options?.find(o => o.id === id)?.label ?? id).join(', ') : a.d_outside}`, Array.isArray(a.c_values) && `Top values: ${a.c_values.join(', ')}`, Array.isArray(a.c_less) && `Wants less of: ${a.c_less.join(', ')}`, a.e_paycut && `Pay cut: ${a.e_paycut}`, a.e_salary && `Target salary: ${a.e_salary}`].filter(Boolean).join('\n'))
      } else clearInterval(tick)
      setStage(3)
      const tick2 = setInterval(() => setStage(s => (s < 4 ? s + 1 : s)), 9000)
      const r2 = await fetch('/api/assessment/careers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers: rec.data.answers, dims: profile.dims, capabilities: profile.capabilities.map(c => c.name) }) })
      const j2 = await r2.json()
      clearInterval(tick2)
      if (!r2.ok) throw new Error(j2.error || 'Could not match careers.')
      await store.update(rec.id, { profile, careers: j2.careers, careersAt: new Date().toISOString() })
      setStage(-1)
      celebrate(null, 40)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
      setStage(-1)
    } finally {
      running.current = false
    }
  }, [rec, store])

  useEffect(() => {
    if (rec?.data.completedAt && (!rec.data.profile || !rec.data.careers) && !running.current && !error) generate()
  }, [rec, generate, error])

  if (store.mode === 'loading') return <div className="page-shell-medium"><div className="h-64 animate-pulse rounded-3xl bg-canvas" /></div>
  if (!rec?.data.completedAt) {
    return (
      <div className="page-shell-medium">
        <div className="card p-8 text-center">
          <Compass className="mx-auto h-10 w-10 text-brand-600" />
          <h1 className="mt-3 font-display text-[24px] font-extrabold">Your report appears after the assessment</h1>
          <p className="mt-2 text-slate">It takes 30 to 40 minutes and saves as you go.</p>
          <Link href="/assessment"><Btn className="mt-5">{rec ? 'Continue the assessment' : 'Start the assessment'} <ArrowRight className="h-4 w-4" /></Btn></Link>
        </div>
      </div>
    )
  }

  const p = rec.data.profile
  const careers = rec.data.careers

  if (!p || !careers) {
    return (
      <div className="page-shell-medium">
        <div className="card py-10 text-center">
          {error ? (
            <>
              <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
              <p className="mx-auto mt-3 max-w-[460px] text-[15px] text-ink">{error}</p>
              <Btn className="mt-5" onClick={() => generate()}><RefreshCw className="h-4 w-4" /> Try again</Btn>
            </>
          ) : (
            <>
              <AiWorking size={140} />
              <p className="mt-5 font-display text-[19px] font-bold">Building your Career Discovery report…</p>
              <div className="mx-auto mt-5 max-w-[420px] space-y-2 text-left">
                {STAGES.map((s, i) => (
                  <motion.div key={s} initial={{ opacity: 0, x: -6 }} animate={{ opacity: i <= Math.max(0, stage) ? 1 : 0.35, x: 0 }} transition={{ delay: i * 0.08 }} className="flex items-center gap-2.5 text-[14px]">
                    {i < stage ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : i === stage ? <RefreshCw className="h-4 w-4 animate-spin text-brand-600" /> : <Circle className="h-4 w-4 text-slate-300" />}
                    <span className={i <= stage ? 'text-ink' : 'text-slate'}>{s}</span>
                  </motion.div>
                ))}
              </div>
              <p className="mt-5 text-[12.5px] text-slate">About a minute. You can leave this page; it keeps your answers.</p>
            </>
          )}
        </div>
      </div>
    )
  }

  return <LiveReport p={p} careers={careers} answers={rec.data.answers} at={rec.data.careersAt || p.generatedAt} updatedAt={rec.data.updatedAt} onRegenerate={() => generate(true)} />
}


/** The saved report, recalculated from the latest answers (daily questions, quick assessment). */
function LiveReport({ p, careers, answers, at, updatedAt, onRegenerate }: { p: ProfileResults; careers: CareerRec[]; answers: AssessmentRecord['answers']; at: string; updatedAt?: string; onRegenerate: () => void }) {
  const model = useModel() // learned weights and averages, once loaded
  const { signals, undo } = useSignals()
  const live = useMemo(() => liveResults(p, careers, answers, signals), [p, careers, answers, signals, model]) // eslint-disable-line react-hooks/exhaustive-deps
  const newer = !!updatedAt && updatedAt > at
  useEffect(() => { trackEvent('report_view', { careers: careers.length }) }, [careers.length])
  return (
    <>
      {newer && live.moved > 0 && (
        <div className="page-shell-medium !pb-0">
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 rounded-2xl border border-brand-100 bg-brand-50/60 px-4 py-2.5 text-[13px] text-brand-800">
            <Sparkles className="h-4 w-4 flex-shrink-0" /> Updated with your latest answers: {live.moved} career score{live.moved === 1 ? '' : 's'} and your personality results have been recalculated.
          </motion.div>
        </div>
      )}
      {live.hidden.length > 0 && (
        <div className="page-shell-medium !pb-0">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white px-4 py-2.5 text-[13px] text-slate">
            Hidden because you said they’re not for you:
            {live.hidden.map(c => (
              <button key={c.id} type="button" onClick={() => undo('dismiss', c.id)} className="cursor-pointer rounded-full bg-canvas px-2.5 py-0.5 text-[12.5px] font-semibold text-ink ring-1 ring-line hover:ring-brand-300" title="Show it again">{c.title} · undo</button>
            ))}
          </div>
        </div>
      )}
      <div className="page-shell-medium !pb-0"><ShareCard type={fourLetterCode(personality(answers))} careers={live.careers.map(c => c.title)} from="report" /></div>
      <Report p={live.p} careers={live.careers} at={at} onRegenerate={onRegenerate} />
    </>
  )
}
