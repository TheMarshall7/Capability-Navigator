'use client'
import { useEffect } from 'react'

/**
 * One delegated listener set that makes the whole site feel tactile:
 *  - `.card`           → cursor-following spotlight (CSS vars --mx/--my) + gentle 3D tilt on `.card-hover`
 *  - `[data-magnetic]` → buttons drift toward the cursor
 *  - buttons           → click ripple
 * Skipped entirely for touch devices and reduced-motion users.
 */
export function InteractionLayer() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(pointer: fine)').matches
    if (reduce) return

    let tilted: HTMLElement | null = null
    let magnet: HTMLElement | null = null

    const resetTilt = () => {
      if (tilted) tilted.style.transform = ''
      tilted = null
    }
    const resetMagnet = () => {
      if (magnet) magnet.style.transform = ''
      magnet = null
    }

    const onMove = (e: PointerEvent) => {
      if (!fine) return
      const t = e.target as HTMLElement | null
      if (!t?.closest) return

      const card = t.closest<HTMLElement>('.card')
      if (card) {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${e.clientX - r.left}px`)
        card.style.setProperty('--my', `${e.clientY - r.top}px`)
        if (card.classList.contains('card-hover') && r.width < 560) {
          if (tilted && tilted !== card) resetTilt()
          tilted = card
          const px = (e.clientX - r.left) / r.width - 0.5
          const py = (e.clientY - r.top) / r.height - 0.5
          card.style.transform = `perspective(900px) rotateX(${(-py * 3.5).toFixed(2)}deg) rotateY(${(px * 4.5).toFixed(2)}deg) translateY(-3px)`
        } else if (tilted) resetTilt()
      } else if (tilted) resetTilt()

      const m = t.closest<HTMLElement>('[data-magnetic], .btn-magnetic')
      if (m) {
        if (magnet && magnet !== m) resetMagnet()
        magnet = m
        const r = m.getBoundingClientRect()
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.28
        m.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`
      } else if (magnet) resetMagnet()
    }

    const onDown = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest?.<HTMLElement>('button, [data-ripple]')
      if (!btn || (btn as HTMLButtonElement).disabled) return
      const r = btn.getBoundingClientRect()
      const size = Math.max(r.width, r.height) * 2
      const s = document.createElement('span')
      s.className = 'yb-ripple'
      s.style.width = s.style.height = `${size}px`
      s.style.left = `${e.clientX - r.left - size / 2}px`
      s.style.top = `${e.clientY - r.top - size / 2}px`
      const cs = getComputedStyle(btn)
      if (cs.position === 'static') btn.style.position = 'relative'
      if (cs.overflow !== 'hidden') btn.style.overflow = 'hidden'
      btn.appendChild(s)
      setTimeout(() => s.remove(), 650)
    }

    const onLeave = () => {
      resetTilt()
      resetMagnet()
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return null
}
