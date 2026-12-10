'use client'
import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react'
import type { TourStep } from './tours'

interface Rect { top: number; left: number; width: number; height: number }
const PAD = 8

function visible(el: Element) {
  const r = el.getBoundingClientRect()
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'
}

/**
 * Interactive spotlight tour: dims the page, cuts a glowing hole around the
 * current element, and shows a friendly card with Back / Next / Skip.
 * Steps whose element isn't on the page are skipped automatically.
 */
export function TourOverlay({ steps: rawSteps, onClose }: { steps: TourStep[]; onClose: (completed: boolean) => void }) {
  const [steps] = useState(() => rawSteps.filter(s => !s.target || Array.from(document.querySelectorAll(s.target)).some(visible)))
  const [i, setI] = useState(0)
  const [rect, setRect] = useState<Rect | null>(null)
  const [vw, setVw] = useState(0)
  const [vh, setVh] = useState(0)
  const step = steps[i]

  const measure = useCallback(() => {
    setVw(window.innerWidth)
    setVh(window.innerHeight)
    if (!step?.target) return setRect(null)
    const el = Array.from(document.querySelectorAll(step.target)).find(visible)
    if (!el) return setRect(null)
    const r = el.getBoundingClientRect()
    setRect({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 })
  }, [step])

  useLayoutEffect(() => {
    if (!step?.target) { measure(); return }
    const el = Array.from(document.querySelectorAll(step.target)).find(visible)
    if (el) {
      const r = el.getBoundingClientRect()
      if (r.top < 80 || r.bottom > window.innerHeight - 40) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    measure()
    const t = setTimeout(measure, 450)
    return () => clearTimeout(t)
  }, [step, measure])

  useEffect(() => {
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose(false)
      if (e.key === 'ArrowRight') setI(n => Math.min(n + 1, steps.length - 1))
      if (e.key === 'ArrowLeft') setI(n => Math.max(n - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
      window.removeEventListener('keydown', onKey)
    }
  }, [measure, onClose, steps.length])

  useEffect(() => { if (!steps.length) onClose(true) }, [steps.length, onClose])
  if (!step) return null

  // Card placement: below the target if there's room, else above; centred when no target.
  const cardW = Math.min(360, vw - 32)
  let cardStyle: React.CSSProperties = { left: (vw - cardW) / 2, top: vh / 2 - 120, width: cardW }
  if (rect) {
    const below = rect.top + rect.height + 14
    const fitsBelow = below + 220 < vh
    const left = Math.max(16, Math.min(rect.left + rect.width / 2 - cardW / 2, vw - cardW - 16))
    cardStyle = { left, width: cardW, top: fitsBelow ? below : Math.max(16, rect.top - 14 - 220) }
  }
  const last = i === steps.length - 1

  return createPortal(
    <div className="fixed inset-0 z-[200]" aria-live="polite">
      {/* Click-catcher (closes the tour) */}
      <div className="absolute inset-0" onClick={() => onClose(false)} style={{ background: rect ? 'transparent' : 'rgb(var(--yb-deep)/0.62)' }} />
      {/* Spotlight: a hole made with a giant shadow, so the rest of the page is dimmed */}
      {rect && (
        <motion.div
          className="pointer-events-none absolute rounded-2xl"
          initial={false}
          animate={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          style={{ boxShadow: '0 0 0 9999px rgb(var(--yb-deep)/0.62), 0 0 0 3px rgb(var(--yb-300)), 0 0 0 9px rgb(var(--yb-300)/.25), 0 0 40px rgb(var(--yb-300)/.45)' }}
        >
          <span className="absolute inset-0 rounded-2xl ring-2 ring-yb-300 animate-ping2" />
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          role="dialog"
          aria-label={step.title}
          className="absolute rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-black/5"
          style={cardStyle}
          initial={{ opacity: 0, y: 10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-brand-600">Step {i + 1} of {steps.length}</div>
            <button type="button" aria-label="Close tour" onClick={() => onClose(false)} className="-mr-1 -mt-1 rounded-lg border-none bg-transparent p-1 text-slate hover:bg-canvas cursor-pointer"><X className="h-4 w-4" /></button>
          </div>
          <div className="mt-1 font-display text-[18px] font-bold text-ink">{step.title}</div>
          <p className="mt-1.5 text-[15px] leading-relaxed text-slate">{step.body}</p>
          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex gap-1">
              {steps.map((_, n) => <span key={n} className="h-1.5 rounded-full transition-all" style={{ width: n === i ? 18 : 6, background: n <= i ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-100))' }} />)}
            </div>
            <div className="flex gap-2">
              {i > 0 && <button type="button" onClick={() => setI(i - 1)} className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-2 text-[14px] font-semibold text-ink cursor-pointer"><ArrowLeft className="h-4 w-4" /> Back</button>}
              <button type="button" onClick={() => (last ? onClose(true) : setI(i + 1))} className="inline-flex items-center gap-1 rounded-xl border-none bg-brand-gradient px-4 py-2 text-[14px] font-semibold text-white shadow-[0_6px_16px_-6px_rgb(var(--yb-600)/.7)] cursor-pointer">
                {last ? <><Check className="h-4 w-4" /> Got it</> : <>Next <ArrowRight className="h-4 w-4" /></>}
              </button>
            </div>
          </div>
          {i === 0 && <button type="button" onClick={() => onClose(false)} className="mt-3 w-full border-none bg-transparent text-center text-[12.5px] text-slate underline-offset-2 hover:underline cursor-pointer">Skip the tour</button>}
        </motion.div>
      </AnimatePresence>
    </div>,
    document.body,
  )
}
