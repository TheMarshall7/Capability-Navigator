'use client'
// Wraps the 3D character: loads three.js only in the browser, only mounts the WebGL canvas
// while the card is on screen (so a page of 16 characters stays light), and shows a still
// pose when the person has asked for reduced motion.
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { clsx } from 'clsx'
import type { Character3DProps } from './Character3D'

const Character3D = dynamic(() => import('./Character3D'), { ssr: false, loading: () => <Placeholder /> })

function Placeholder() {
  return <div className="flex h-full w-full items-end justify-center pb-[6%]"><div className="h-[8%] w-[38%] rounded-[50%] bg-black/[0.06]" /></div>
}

export function CharacterStage({ className, ...p }: Omit<Character3DProps, 'still'> & { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([en]) => setVisible(en.isIntersecting), { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={clsx('relative', className)}>
      {visible ? <Character3D {...p} still={!!reduce} className="!absolute inset-0" /> : <Placeholder />}
    </div>
  )
}
