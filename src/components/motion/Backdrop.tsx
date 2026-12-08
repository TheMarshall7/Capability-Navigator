'use client'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

/** Slow-drifting colour fields behind every page — adds depth and colour without noise. */
export function Backdrop() {
  const reduce = useReducedMotion()
  // Big drifting blobs are only worth their cost on larger screens with a mouse; phones get a still backdrop.
  const [live, setLive] = useState(false)
  useEffect(() => {
    setLive(window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches)
  }, [])
  const blobs = [
    { c: 'rgba(0,97,249,.16)', s: 620, x: ['-10%', '6%', '-10%'], y: ['-12%', '4%', '-12%'], left: '-8%', top: '-10%', d: 26 },
    { c: 'rgba(5,200,254,.16)', s: 560, x: ['0%', '-8%', '0%'], y: ['0%', '10%', '0%'], left: '62%', top: '8%', d: 32 },
    { c: 'rgba(10,155,250,.12)', s: 520, x: ['0%', '10%', '0%'], y: ['0%', '-8%', '0%'], left: '20%', top: '62%', d: 36 },
  ]
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#EAF4FF_0%,#F1F7FF_45%,#E8F2FE_100%)]" />
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{ width: b.s, height: b.s, left: b.left, top: b.top, willChange: live ? 'transform' : undefined, background: `radial-gradient(closest-side, ${b.c}, transparent)` }}
          animate={reduce || !live ? undefined : { x: b.x, y: b.y }}
          transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      <div className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(0,97,249,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(0,97,249,.06)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(180deg,black,transparent_70%)]" />
    </div>
  )
}
