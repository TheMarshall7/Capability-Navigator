'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, Bell, PartyPopper, Sparkles } from 'lucide-react'
import { useNudges } from '@/lib/use-nudges'

export function NudgeBell() {
  const nudges = useNudges()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={`Reminders (${nudges.length})`} onClick={() => setOpen(o => !o)} className="relative flex h-9 w-9 items-center justify-center rounded-lg border-none bg-transparent text-slate hover:bg-brand-50 hover:text-brand-700 cursor-pointer" data-tour="nudges">
        <motion.span animate={nudges.length ? { rotate: [0, -14, 12, -8, 0] } : {}} transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 6 }}><Bell className="h-[18px] w-[18px]" /></motion.span>
        {nudges.length > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{nudges.length}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} className="absolute right-0 top-11 z-50 w-[320px] overflow-hidden rounded-2xl border border-line bg-white shadow-2xl">
            <div className="border-b border-line bg-brand-50/60 px-4 py-3 font-display text-[14px] font-bold">Your coach suggests</div>
            {nudges.length === 0 ? (
              <div className="p-5 text-center text-[13.5px] text-slate"><PartyPopper className="mx-auto mb-2 h-6 w-6 text-brand-500" />You’re all caught up. Nice work!</div>
            ) : (
              <div className="max-h-[360px] overflow-y-auto p-2">
                {nudges.map(n => (
                  <Link key={n.id} href={n.href} onClick={() => setOpen(false)} className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] text-ink no-underline hover:bg-canvas">
                    {n.tone === 'warn' ? <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" /> : <Sparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-500" />}
                    {n.text}
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
