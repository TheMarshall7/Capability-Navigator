'use client'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { Check, HelpCircle, MousePointer2, Sparkles, X } from 'lucide-react'
import { clsx } from 'clsx'
import { hasSeenTour, markTourSeen, syncSeenFromProfile } from '@/components/help/tour-state'

export interface GuideStep {
  icon: ReactNode
  title: string
  text: string
}

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Animated "how this page works" walkthrough.
 * A mini illustration on the left plays through each step (a cursor glides to it,
 * it lights up, then ticks off) while the copy on the right follows along.
 * Dismissible; collapses to a small "Show me how" pill.
 */
export function PageGuide({
  id,
  title,
  encouragement,
  steps,
  className,
}: {
  id: string
  title: string
  encouragement?: string
  steps: GuideStep[]
  className?: string
}) {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  // Open by itself only the first time this person sees the page; after that it stays
  // as a small "Show me how" pill. Seen pages are saved to their profile.
  useEffect(() => {
    let alive = true
    syncSeenFromProfile().then(() => {
      if (!alive) return
      const key = `guide:${id}`
      if (!hasSeenTour(key)) {
        setOpen(true)
        markTourSeen(key)
      }
      setReady(true)
    })
    return () => { alive = false }
  }, [id])

  useEffect(() => {
    if (!open || paused || reduce) return
    const t = setInterval(() => setActive(a => (a + 1) % steps.length), 2800)
    return () => clearInterval(t)
  }, [open, paused, reduce, steps.length])

  const dismiss = () => setOpen(false)
  const reopen = () => {
    setActive(0)
    setOpen(true)
  }

  if (!ready) return <div className={clsx('min-h-[1px]', className)} />

  return (
    <div className={className}>
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.div
            key="guide"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE }}
            data-tour="page-guide"
            className="relative overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-card"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="grid sm:grid-cols-[220px_1fr]">
              {/* Illustration */}
              <div className="relative bg-ink-gradient p-5 min-h-[170px] overflow-hidden">
                <div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.6) 1px, transparent 1px)', backgroundSize: '14px 14px' }} />
                <div className="relative flex flex-col gap-2.5">
                  {steps.map((s, i) => {
                    const done = i < active
                    const on = i === active
                    return (
                      <motion.div
                        key={i}
                        className="relative flex items-center gap-2.5 rounded-xl px-2.5 py-2"
                        animate={{
                          backgroundColor: on ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.05)',
                          scale: on ? 1.03 : 1,
                        }}
                        transition={{ duration: 0.4, ease: EASE }}
                      >
                        <motion.span
                          className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg text-white [&>svg]:h-3.5 [&>svg]:w-3.5"
                          animate={{ backgroundColor: done ? '#22C55E' : on ? 'rgb(var(--yb-500))' : 'rgba(255,255,255,0.12)' }}
                        >
                          {done ? <Check strokeWidth={3} /> : s.icon}
                        </motion.span>
                        <span className="flex-1 space-y-1">
                          <motion.span
                            className="block h-1.5 rounded-full bg-white/70"
                            animate={{ width: on ? '85%' : '60%', opacity: on ? 0.9 : 0.35 }}
                          />
                          <span className="block h-1.5 w-2/5 rounded-full bg-white/25" />
                        </span>
                        {on && !reduce && (
                          <motion.span
                            layoutId={`cursor-${id}`}
                            className="absolute -right-1 top-1/2 text-white drop-shadow"
                            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                          >
                            <motion.span
                              className="block"
                              animate={{ scale: [1, 0.82, 1] }}
                              transition={{ duration: 0.5, delay: 0.5 }}
                            >
                              <MousePointer2 className="h-4 w-4 fill-white" />
                            </motion.span>
                          </motion.span>
                        )}
                      </motion.div>
                    )
                  })}
                </div>
              </div>

              {/* Copy */}
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="eyebrow"><Sparkles className="h-3.5 w-3.5" /> How this page works</span>
                    <h3 className="mt-1.5 font-display text-[17px] font-bold text-ink">{title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Hide guide"
                    className="-mr-1 -mt-1 rounded-lg p-1.5 text-slate hover:bg-canvas hover:text-ink border-none bg-transparent cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="relative mt-3 min-h-[64px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={active}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.3, ease: EASE }}
                    >
                      <div className="text-[14px] font-semibold text-ink">
                        <span className="text-brand-600">Step {active + 1}.</span> {steps[active].title}
                      </div>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-slate">{steps[active].text}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    {steps.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Show step ${i + 1}`}
                        onClick={() => setActive(i)}
                        className="h-1.5 rounded-full border-none cursor-pointer p-0 transition-all duration-300"
                        style={{ width: i === active ? 22 : 8, background: i === active ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-line))' }}
                      />
                    ))}
                  </div>
                  {encouragement && <span className="text-[12.5px] font-medium text-sky">{encouragement}</span>}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="pill"
            type="button"
            onClick={reopen}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] font-medium text-slate shadow-card hover:text-brand-700 hover:border-brand-200 cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" /> Show me how this page works
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
