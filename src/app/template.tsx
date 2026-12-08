'use client'
import { motion, useReducedMotion } from 'framer-motion'

/** Re-mounts on every navigation: gives each page a quick, light fade (opacity only so phones stay smooth). */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
