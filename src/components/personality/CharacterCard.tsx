'use client'
import { useState } from 'react'
import { clsx } from 'clsx'
import { CHARACTERS, GROUPS, type EnneagramDetail, type Expression, type Look, type TypeCode } from '@/lib/personality/characters'
import { CharacterStage } from './CharacterStage'
import { TypeIcon } from './TypeIcon'

/** One character in the gallery. Hover (or tap) to play its personality action. */
export function CharacterCard({ code, look, expression, detail, mine, seed = 0 }: { code: TypeCode; look?: Look; expression?: Expression; detail?: EnneagramDetail | null; mine?: boolean; seed?: number }) {
  const c = CHARACTERS[code]
  const g = GROUPS[c.group]
  const [hover, setHover] = useState(false)
  return (
    <button type="button"
      onPointerEnter={e => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={e => e.pointerType === 'mouse' && setHover(false)}
      onClick={() => setHover(h => !h)}
      onFocus={() => setHover(true)} onBlur={() => setHover(false)}
      aria-label={`${c.name}, ${code}. ${c.tagline}`}
      className="group relative flex flex-col items-center rounded-3xl px-2 pb-5 pt-1 text-center outline-none transition focus-visible:ring-2 focus-visible:ring-brand-400">
      {mine && <span className="absolute right-3 top-2 z-10 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow" style={{ background: g.color }}>You</span>}
      <CharacterStage className="aspect-[4/5] w-full max-w-[240px]" look={look ?? c.look} action={c.action} expression={expression} detail={detail} hovered={hover} seed={seed} />
      <div className="-mt-2 flex items-center gap-2">
        <TypeIcon code={code} size="sm" />
        <span className="font-display text-[20px] font-extrabold" style={{ color: g.color }}>{c.name}</span>
      </div>
      <div className="mt-0.5 text-[12.5px] font-bold tracking-wide text-ink">{code}</div>
      <p className="mt-1.5 max-w-[220px] text-[13px] leading-snug text-slate">{c.tagline}</p>
      <span className={clsx('mt-2 text-[11.5px] font-semibold transition-opacity', hover ? 'opacity-100' : 'opacity-0 group-hover:opacity-60')} style={{ color: g.deep }}>{c.actionLabel}</span>
    </button>
  )
}
