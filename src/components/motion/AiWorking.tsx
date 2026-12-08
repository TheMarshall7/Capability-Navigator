'use client'
import { motion, useReducedMotion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

/**
 * Motion graphic for "AI is working" moments: a document being written line by line,
 * with pulsing rings and orbiting sparks. Pure SVG/CSS — light and theme-safe.
 */
export function AiWorking({ size = 160 }: { size?: number }) {
  const reduce = useReducedMotion()
  const lines = [0.82, 0.64, 0.9, 0.55, 0.74]
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }} aria-hidden="true">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="absolute inset-0 rounded-full border border-brand-300"
          initial={{ scale: 0.6, opacity: 0.6 }}
          animate={reduce ? undefined : { scale: 1.15, opacity: 0 }}
          transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: 'easeOut' }}
        />
      ))}
      <motion.div
        className="absolute inset-0"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
      >
        <span className="absolute left-1/2 top-1 -translate-x-1/2 text-brand-500"><Sparkles className="h-4 w-4" /></span>
        <span className="absolute bottom-3 left-3 h-2 w-2 rounded-full bg-sky" />
        <span className="absolute right-2 top-1/2 h-1.5 w-1.5 rounded-full bg-brand-400" />
      </motion.div>
      <div className="absolute left-1/2 top-1/2 w-[54%] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-3 shadow-lift ring-1 ring-brand-100">
        <div className="mb-2 h-2 w-1/2 rounded-full bg-brand-500" />
        {lines.map((w, i) => (
          <motion.div
            key={i}
            className="mb-1.5 h-1.5 rounded-full bg-brand-100"
            initial={{ width: 0 }}
            animate={{ width: [`0%`, `${w * 100}%`, `${w * 100}%`, '0%'] }}
            transition={reduce ? { duration: 0 } : { duration: 3.2, times: [0, 0.35, 0.85, 1], repeat: Infinity, delay: i * 0.25 }}
          />
        ))}
      </div>
    </div>
  )
}
