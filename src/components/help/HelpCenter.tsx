'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpenText, Bot, ChevronRight, Compass, HelpCircle, PlayCircle, Search, Type, X } from 'lucide-react'
import { clsx } from 'clsx'
import { ALL_FEATURES } from '@/lib/features'
import { isProtected } from '@/lib/routes'
import { ToolIcon } from '@/components/tools/icons'
import { TourOverlay } from './TourOverlay'
import { tourFor, type TourStep } from './tours'
import { hasSeenTour, markTourSeen, setToursDisabled, syncSeenFromProfile, toursDisabled } from './tour-state'
import { applyLargeText, getLargeText, setLargeText } from './a11y'

const FAQ: { q: string; a: string }[] = [
  { q: 'Where do I start?', a: 'Go to your Dashboard and press the button under your greeting, it always shows your next step. If you haven’t yet, upload your CV and answer the questionnaire first.' },
  { q: 'I don’t have the qualifications for the job I want', a: 'Use the Credential Bridge tool. It shows how often employers actually require the qualification, how to present your experience as equivalent, and the quickest route if you do need it.' },
  { q: 'How do I download my CV?', a: 'Open the CV Builder, generate your CV, then choose a template and press “Download PDF” or “Word (.docx)”. For a PDF, choose “Save as PDF” in the print window.' },
  { q: 'How do I keep track of jobs I’ve applied for?', a: 'Use the Application Tracker. Add a job, then move it from Saved to Applied to Interviewing as things progress. Set a follow-up date and the bell will remind you.' },
  { q: 'How do I practise for an interview?', a: 'Open Interview Practice, check the role and press Start. Press the microphone to answer out loud, then press “Get feedback”.' },
  { q: 'What is a badge and how do I get one?', a: 'A badge is proof you can do a task. Go to Simulations & Drills, complete a simulation and score 70 or more. You can share the badge link or add it to LinkedIn.' },
  { q: 'Is my information private?', a: 'Yes. Your profile is private unless you choose to share it. We never sell your data, and you can delete everything from Settings.' },
  { q: 'The text is too small', a: 'Turn on “Larger text” below, or in Settings.' },
]

const GLOSSARY: [string, string][] = [
  ['Capability', 'Something you can do well, backed by evidence from your experience.'],
  ['Pathway', 'A job or career direction your abilities already overlap with.'],
  ['Overlap %', 'How much of a role you can already do today. Not a judgement of your worth.'],
  ['ATS', 'Applicant Tracking System, software employers use to sort CVs. Simple layouts and the right keywords help you pass it.'],
  ['STAR story', 'A way to tell an interview story: Situation, Task, Action, Result.'],
  ['Simulation', 'A realistic practice task from your target job, with scored feedback.'],
  ['Sprint', 'A 30-day plan of small daily tasks to build one skill.'],
]

export function HelpCenter() {
  const pathname = usePathname() || '/'
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<'page' | 'search' | 'words'>('page')
  const [q, setQ] = useState('')
  const [tour, setTour] = useState<{ id: string; steps: TourStep[] } | null>(null)
  const [large, setLarge] = useState(false)
  const [pulse, setPulse] = useState(false)
  const authed = isProtected(pathname)

  useEffect(() => { const v = getLargeText(); setLarge(v); applyLargeText(v) }, [])

  // First visit to a page: no pop-up, just a gentle pulse on the Help button.
  // What a person has seen is saved to their profile so it never comes back.
  useEffect(() => {
    setTour(null)
    setPulse(false)
    if (!authed) return
    const t = tourFor(pathname)
    if (!t) return
    let alive = true
    syncSeenFromProfile().then(() => {
      if (alive && !toursDisabled() && !hasSeenTour(t.id)) setPulse(true)
    })
    return () => { alive = false }
  }, [pathname, authed])

  // Opening Help counts as having seen this page's hint.
  useEffect(() => {
    if (!open) return
    const t = tourFor(pathname)
    if (t) markTourSeen(t.id)
    setPulse(false)
  }, [open, pathname])

  const feature = useMemo(() => ALL_FEATURES.find(f => pathname === f.href || (f.href !== '/dashboard' && pathname.startsWith(f.href + '/'))) || ALL_FEATURES.find(f => pathname.startsWith(f.href)), [pathname])
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return { faq: FAQ.slice(0, 4), features: [] as typeof ALL_FEATURES }
    return {
      faq: FAQ.filter(f => `${f.q} ${f.a}`.toLowerCase().includes(s)),
      features: ALL_FEATURES.filter(f => `${f.title} ${f.tagline} ${f.help}`.toLowerCase().includes(s)).slice(0, 8),
    }
  }, [q])

  const startTour = () => {
    const t = tourFor(pathname)
    if (!t) return
    setOpen(false)
    setTimeout(() => setTour(t), 250)
  }

  if (pathname === '/auth') return null

  return (
    <>
      <motion.button
        type="button"
        data-tour="help-button"
        aria-label="Help"
        onClick={() => { setOpen(o => !o); setPulse(false) }}
        className="fixed bottom-4 right-4 z-[90] flex h-12 items-center gap-2 rounded-full border-none bg-brand-gradient px-3.5 sm:bottom-5 sm:right-5 sm:h-14 sm:pl-4 sm:pr-5 text-[15px] font-semibold text-white shadow-[0_14px_30px_-10px_rgb(var(--yb-600)/.8)] cursor-pointer"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
      >
        {pulse && <span className="absolute inset-0 rounded-full bg-brand-500 animate-ping2" />}
        <span className="relative flex items-center gap-2">{open ? <X className="h-5 w-5" /> : <HelpCircle className="h-5 w-5" />}<span className="hidden sm:inline">Help</span></span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Help centre"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="fixed bottom-24 right-4 z-[95] flex max-h-[min(640px,calc(100vh-120px))] w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5"
          >
            <div className="relative bg-ink-gradient px-5 pb-4 pt-5 text-white">
              <div className="font-display text-[19px] font-extrabold">How can we help?</div>
              <p className="mt-0.5 text-[13.5px] text-white/80">Plain-English answers, a guided tour, or your coach.</p>
              <div className="mt-3 flex gap-1 rounded-xl bg-white/15 p-1">
                {([['page', 'This page', Compass], ['search', 'Search', Search], ['words', 'Words', BookOpenText]] as const).map(([id, l, I]) => (
                  <button key={id} type="button" onClick={() => setTab(id)} className={clsx('flex flex-1 items-center justify-center gap-1.5 rounded-lg border-none py-1.5 text-[13px] font-semibold cursor-pointer', tab === id ? 'bg-white text-brand-700' : 'bg-transparent text-white')}>
                    <I className="h-3.5 w-3.5" />{l}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {tab === 'page' && (
                <div className="space-y-3">
                  {feature && (
                    <div className="rounded-2xl bg-canvas p-4">
                      <div className="flex items-center gap-2 font-display text-[15px] font-bold text-ink"><ToolIcon name={feature.icon} className="h-4 w-4 text-brand-600" /> {feature.title}</div>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-slate">{feature.help}</p>
                    </div>
                  )}
                  {authed && (
                    <button type="button" onClick={startTour} className="flex w-full items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4 text-left cursor-pointer hover:bg-brand-100">
                      <PlayCircle className="h-8 w-8 flex-shrink-0 text-brand-600" />
                      <span><b className="block text-[15px] text-ink">Show me around this page</b><span className="text-[13px] text-slate">A step-by-step tour, about 30 seconds</span></span>
                    </button>
                  )}
                  <Link href="/coach" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-2xl border border-line p-4 no-underline hover:border-brand-200">
                    <Bot className="h-8 w-8 flex-shrink-0 text-sky" />
                    <span className="flex-1"><b className="block text-[15px] text-ink">Ask your coach</b><span className="text-[13px] text-slate">Type any question in your own words</span></span>
                    <ChevronRight className="h-4 w-4 text-slate" />
                  </Link>
                  <div className="rounded-2xl border border-line p-4">
                    <div className="mb-2 text-[13px] font-bold uppercase tracking-wider text-slate">Common questions</div>
                    {FAQ.slice(0, 4).map(f => (
                      <details key={f.q} className="border-b border-line py-2 last:border-0">
                        <summary className="cursor-pointer text-[14px] font-semibold text-ink">{f.q}</summary>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate">{f.a}</p>
                      </details>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'search' && (
                <div>
                  <div className="relative mb-3">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
                    <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="e.g. download CV, salary, interview" className="w-full rounded-xl border border-line py-3 pl-9 pr-3 text-[15px] outline-none focus:border-brand-500" />
                  </div>
                  {results.features.length > 0 && (
                    <div className="mb-3 space-y-1">
                      {results.features.map(f => (
                        <Link key={f.href} href={f.href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 no-underline hover:bg-canvas">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><ToolIcon name={f.icon} className="h-4 w-4" /></span>
                          <span className="min-w-0 flex-1"><b className="block text-[14px] text-ink">{f.title}</b><span className="block truncate text-[12.5px] text-slate">{f.tagline}</span></span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {results.faq.map(f => (
                    <details key={f.q} className="border-b border-line py-2.5">
                      <summary className="cursor-pointer text-[14px] font-semibold text-ink">{f.q}</summary>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate">{f.a}</p>
                    </details>
                  ))}
                  {q && !results.faq.length && !results.features.length && <p className="py-4 text-center text-[14px] text-slate">No match. Try another word, or <Link href="/coach" onClick={() => setOpen(false)} className="font-semibold text-brand-600">ask your coach</Link>.</p>}
                </div>
              )}

              {tab === 'words' && (
                <div className="space-y-2">
                  <p className="mb-2 text-[13.5px] text-slate">Words you’ll see in Youbility, explained simply.</p>
                  {GLOSSARY.map(([w, d]) => <div key={w} className="rounded-xl bg-canvas p-3"><b className="text-[14px] text-ink">{w}</b><p className="m-0 mt-0.5 text-[13.5px] text-slate">{d}</p></div>)}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3">
              <button type="button" onClick={() => { const v = !large; setLarge(v); setLargeText(v) }} className={clsx('inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] font-semibold cursor-pointer', large ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line bg-white text-ink')}>
                <Type className="h-4 w-4" /> Larger text {large ? 'on' : 'off'}
              </button>
              {authed && <button type="button" onClick={() => { setToursDisabled(!toursDisabled()); setOpen(false) }} className="border-none bg-transparent text-[12px] text-slate underline-offset-2 hover:underline cursor-pointer">{toursDisabled() ? 'Turn first visit hints on' : 'Stop first visit hints'}</button>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {tour && (
        <TourOverlay
          steps={tour.steps}
          onClose={() => { markTourSeen(tour.id); setTour(null); setPulse(false) }}
        />
      )}
    </>
  )
}
