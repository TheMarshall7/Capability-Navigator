'use client'
// The person's character on their profile header. Plays its action on hover; links to the customiser.
import { useState } from 'react'
import Link from 'next/link'
import { Wand2 } from 'lucide-react'
import { GROUPS } from '@/lib/personality/characters'
import { useMyCharacter } from '@/lib/personality/use-my-character'
import { CharacterStage } from './CharacterStage'
import { TypePill } from './TypeIcon'

export function ProfileCharacter() {
  const me = useMyCharacter()
  const [hover, setHover] = useState(false)
  if (me.loading) return <div className="h-[230px] w-[190px]" />
  if (!me.def || !me.look) {
    return (
      <Link href="/assessment" className="flex h-[200px] w-[190px] flex-col items-center justify-center rounded-2xl bg-white/[0.08] p-4 text-center text-[12.5px] text-white/80 no-underline ring-1 ring-white/15 hover:bg-white/[0.12]">
        <Wand2 className="mb-2 h-5 w-5 text-brand-200" />Take the assessment to unlock your personality character
      </Link>
    )
  }
  const g = GROUPS[me.def.group]
  return (
    <div className="relative w-[190px]" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} onClick={() => setHover(h => !h)}>
      <div className="absolute inset-x-3 bottom-8 top-6 rounded-full opacity-40 blur-2xl" style={{ background: g.color }} />
      <CharacterStage className="aspect-[4/5] w-full" look={me.look} action={me.def.action} expression={me.expression} detail={me.detail} hovered={hover} baseYaw={0.25} />
      <div className="-mt-3 flex items-center justify-center gap-2">
        <TypePill code={me.def.code} />
        <span className="font-display text-[14px] font-bold text-white">{me.def.name}</span>
      </div>
      <Link href="/character" className="mt-1.5 flex items-center justify-center gap-1 text-[12px] font-semibold text-brand-200 no-underline hover:text-white"><Wand2 className="h-3.5 w-3.5" /> Customise</Link>
    </div>
  )
}
