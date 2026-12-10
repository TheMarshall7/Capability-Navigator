'use client'
import { type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { clsx } from 'clsx'

/**
 * Coloured hero band used at the top of app pages: deep navy-to-blue gradient,
 * dot texture, slowly drifting light orbs, and a staggered text entrance.
 */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  aside,
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  aside?: ReactNode
  className?: string
}) {
  const reduce = useReducedMotion()
  const item = (d: number) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const, delay: d },
  })
  return (
    <div
      data-tour="page-header"
      className={clsx(
        'relative mb-8 overflow-clip rounded-3xl bg-ink-gradient px-6 py-7 text-white shadow-[0_24px_60px_-30px_rgb(var(--yb-ink)/.7)] ring-1 ring-white/15 sm:px-8 sm:py-9',
        className,
      )}
    >
      <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:16px_16px]" />
      <motion.div
        aria-hidden="true"
        className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-yb-glow/35 blur-3xl"
        animate={reduce ? undefined : { x: [0, -30, 0], y: [0, 20, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-yb-bright/30 blur-3xl"
        animate={reduce ? undefined : { x: [0, 40, 0], y: [0, -10, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="relative flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0 max-w-[660px]">
          {eyebrow && (
            <motion.div {...item(0)} className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-brand-100 ring-1 ring-white/15">
              {eyebrow}
            </motion.div>
          )}
          <motion.h1 {...item(0.06)} className="font-display text-[28px] font-extrabold leading-[1.12] tracking-[-0.025em] text-white sm:text-[36px] [&_.text-gradient]:[background:linear-gradient(100deg,rgb(var(--yb-300)),#5CC4FF_50%,rgb(var(--yb-300)))] [&_.text-gradient]:[-webkit-background-clip:text] [&_.text-gradient]:[background-clip:text]">
            {title}
          </motion.h1>
          {subtitle && (
            <motion.p {...item(0.12)} className="mt-2.5 text-[15.5px] leading-relaxed text-white/80">
              {subtitle}
            </motion.p>
          )}
        </div>
        {aside && <motion.div {...item(0.18)}>{aside}</motion.div>}
      </div>
    </div>
  )
}
