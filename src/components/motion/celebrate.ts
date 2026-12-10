'use client'

const COLORS = ['rgb(var(--yb-600))', 'rgb(var(--yb-500))', 'rgb(var(--yb-300))', 'rgb(var(--yb-sky))', 'rgb(var(--yb-cyan))', 'rgb(var(--yb-sky))', '#22C55E', '#F59E0B']

/** Small confetti burst from a point (or an element's centre). DOM-only, cleans itself up. */
export function celebrate(origin?: { x: number; y: number } | Element | null, count = 28) {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  let x = window.innerWidth / 2
  let y = window.innerHeight / 3
  if (origin instanceof Element) {
    const r = origin.getBoundingClientRect()
    x = r.left + r.width / 2
    y = r.top + r.height / 2
  } else if (origin) {
    x = origin.x
    y = origin.y
  }
  const layer = document.createElement('div')
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden'
  document.body.appendChild(layer)
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span')
    const angle = Math.random() * Math.PI * 2
    const dist = 60 + Math.random() * 110
    const size = 5 + Math.random() * 6
    p.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size * (Math.random() > 0.5 ? 1 : 0.45)}px;background:${COLORS[i % COLORS.length]};border-radius:${Math.random() > 0.5 ? '50%' : '2px'};will-change:transform,opacity`
    layer.appendChild(p)
    p.animate(
      [
        { transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist - 30}px)) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * dist * 1.15}px), calc(-50% + ${Math.sin(angle) * dist + 60}px)) rotate(${Math.random() * 540}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' },
    )
  }
  setTimeout(() => layer.remove(), 1600)
}
