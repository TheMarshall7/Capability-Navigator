'use client'
// All 16 Youbility characters, grouped like the reference sheet. Hover one to see its action.
import Link from 'next/link'
import { ArrowRight, Wand2 } from 'lucide-react'
import { Btn } from '@/components/ui/Btn'
import { Reveal } from '@/components/motion'
import { CharacterCard } from '@/components/personality/CharacterCard'
import { GROUPS, GROUP_ORDER, CHARACTERS } from '@/lib/personality/characters'
import { useMyCharacter } from '@/lib/personality/use-my-character'

export default function PersonalitiesPage() {
  const me = useMyCharacter()
  return (
    <div className="pb-16">
      <div className="page-shell-wide pb-2">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow">Personality characters</div>
              <h1 className="mt-1 font-display text-[30px] font-extrabold tracking-tight sm:text-[38px]">Meet the 16 Youbility characters</h1>
              <p className="mt-1 max-w-[620px] text-[15px] text-slate">Each four-letter type has its own character. Hover over one (or tap it) to see how it likes to work.</p>
            </div>
            {me.def
              ? <Link href="/character"><Btn><Wand2 className="h-4 w-4" /> Customise your {me.def.name}</Btn></Link>
              : <Link href="/assessment"><Btn>Find your type <ArrowRight className="h-4 w-4" /></Btn></Link>}
          </div>
        </Reveal>
      </div>

      {GROUP_ORDER.map(gid => {
        const g = GROUPS[gid]
        return (
          <section key={gid} className="relative mt-4 overflow-hidden pb-2 pt-8" style={{ background: `linear-gradient(180deg, ${g.soft}, ${g.soft}00)` }}>
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-2 select-none text-center font-display text-[64px] font-extrabold leading-none tracking-tight text-white/80 sm:text-[120px]">{g.name}</div>
            <div className="page-shell-wide relative">
              <div className="mb-2 text-center text-[12.5px] font-bold uppercase tracking-[0.14em]" style={{ color: g.deep }}>{g.traits}</div>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                {g.types.map((code, i) => {
                  const mine = me.type === code
                  return <CharacterCard key={code} code={code} seed={i}
                    look={mine ? me.look : CHARACTERS[code].look}
                    expression={mine ? me.expression : undefined}
                    detail={mine ? me.detail : undefined} mine={mine} />
                })}
              </div>
            </div>
          </section>
        )
      })}
      <p className="page-shell-wide mt-6 text-center text-[11.5px] text-slate">No type is better than another.</p>
    </div>
  )
}
