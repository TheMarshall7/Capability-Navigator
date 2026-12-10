'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { clsx } from 'clsx'
import { CHARACTERS, GROUPS, type EnneagramDetail, type Expression, type Look, type TypeCode } from '@/lib/personality/characters'
import { CharacterStage } from './CharacterStage'
import { TypeIcon } from './TypeIcon'

/** One character in the gallery. Hover to play its action; click or tap to open its page. */
export function CharacterCard({ code, look, expression, detail, mine, seed = 0 }: { code: TypeCode; look?: Look; expression?: Expression; detail?: EnneagramDetail | null; mine?: boolean; seed?: number }) {
  const c = CHARACTERS[code]
  const g = GROUPS[c.group]
  const [hover, setHover] = useState(false)
  return (
    <Link href={`/personalities/${code.toLowerCase()}`}
      onPointerEnter={e => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={e => e.pointerType === 'mouse' && setHover(false)}
      onFocus={() => setHover(true)} onBlur={() => setHover(false)}
      aria-label={`${c.name}, ${code}. ${c.tagline} Read more.`}
      className="group relative flex flex-col items-center rounded-3xl px-2 pb-5 pt-1 text-center no-underline outline-none transition hover:bg-white/50 focus-visible:ring-2 focus-visible:ring-brand-400">
      {mine && <span className="absolute right-3 top-2 z-10 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow" style={{ background: g.color }}>You</span>}
      <CharacterStage className="aspect-[4/5] w-full max-w-[240px]" look={look ?? c.look} action={c.action} expression={expression} detail={detail} hovered={hover} seed={seed} />
      <div className="-mt-2 flex items-center gap-2">
        <TypeIcon code={code} size="sm" />
        <span className="font-display text-[20px] font-extrabold" style={{ color: g.color }}>{c.name}</span>
      </div>
      <div className="mt-0.5 text-[12.5px] font-bold tracking-wide text-ink">{code}</div>
      <p className="mt-1.5 max-w-[220px] text-[13px] leading-snug text-slate">{c.tagline}</p>
      <span className={clsx('mt-2 inline-flex items-center gap-1 text-[12px] font-semibold transition-opacity', hover ? 'opacity-100' : 'opacity-70 sm:opacity-0 sm:group-hover:opacity-100')} style={{ color: g.deep }}>Explore the {c.name} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" /></span>
    </Link>
  )
}
