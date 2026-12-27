'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useMyCharacter } from '@/lib/personality/use-my-character'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'
import { Bell, Brain, Compass, Globe2, Smile, Type } from 'lucide-react'
import { Toggle } from '@/components/ui/Toggle'
import { COUNTRIES } from '@/lib/brain-types'
import { useItems } from '@/lib/use-items'
import { resetAllTours } from '@/components/help/tour-state'
import { setLargeText, getLargeText } from '@/components/help/a11y'

type Prefs = { emailNudges?: boolean; country?: string; theme?: string; showCharacter?: boolean }

export function PreferencesCard() {
  const me = useMyCharacter()
  const prefs = useItems<Prefs>('prefs')
  const [large, setLarge] = useState(false)
  const [tourReset, setTourReset] = useState(false)
  useEffect(() => setLarge(getLargeText()), [])
  const emailOn = prefs.items[0]?.data.emailNudges !== false

  const setPref = async (patch: Partial<Prefs>) => {
    if (prefs.items[0]) await prefs.update(prefs.items[0].id, { ...prefs.items[0].data, ...patch })
    else await prefs.add({ emailNudges: true, ...patch })
  }
  const setEmail = (v: boolean) => setPref({ emailNudges: v })
  const country = prefs.items[0]?.data.country || ''
  const showCharacter = prefs.items[0]?.data.showCharacter === true

  return (
    <div className="card mb-5 p-6" data-tour="preferences">
      <div className="mb-4 font-semibold">Reminders, help & accessibility</div>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Bell className="h-5 w-5 text-brand-600" />
          <div className="min-w-[180px] flex-1"><div className="text-[14px] font-medium">Weekly email check-in reminder</div><div className="text-[12.5px] text-slate">A gentle nudge if you haven’t checked in for a week.</div></div>
          <Toggle on={emailOn} onChange={setEmail} label="Weekly email reminder" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Globe2 className="h-5 w-5 text-brand-600" />
          <div className="min-w-[180px] flex-1"><div className="text-[14px] font-medium">Where you’re job hunting</div><div className="text-[12.5px] text-slate">Sets spelling, currency, salary data and local training routes in every AI answer.</div></div>
          <select aria-label="Country" value={country} onChange={e => setPref({ country: e.target.value || undefined })} className="rounded-xl border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink">
            <option value="">Not set</option>
            {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {PERSONALITY_TYPES_ENABLED && <div className="flex flex-wrap items-center gap-3">
          <Smile className="h-5 w-5 text-brand-600" />
          <div className="min-w-[180px] flex-1"><div className="text-[14px] font-medium">Show my character on my home screen</div><div className="text-[12.5px] text-slate">Your personality character greets you on your dashboard and daily welcome. <Link href="/character" className="font-semibold text-brand-600 no-underline hover:underline">Customise it</Link></div></div>
          <Toggle on={showCharacter} onChange={v => setPref({ showCharacter: v })} label="Show my character on my home screen" />
        </div>}
        {PERSONALITY_TYPES_ENABLED && showCharacter && !me.loading && !me.def && <p className="-mt-2 ml-8 rounded-xl bg-amber-50 px-3 py-2 text-[12.5px] text-amber-800">You don’t have a character yet: it comes from your 16-type personality. Enter it under “Your personality types” below, or <Link href="/assessment/quick" className="font-semibold text-amber-900">take the 10-minute quick assessment</Link>.</p>}
        <div className="flex flex-wrap items-center gap-3">
          <Brain className="h-5 w-5 text-brand-600" />
          <div className="min-w-[180px] flex-1"><div className="text-[14px] font-medium">Your AI memory</div><div className="text-[12.5px] text-slate">See, edit or switch off what Youbility remembers about you.</div></div>
          <Link href="/brain" className="rounded-xl border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink no-underline hover:border-brand-300">Open</Link>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Type className="h-5 w-5 text-brand-600" />
          <div className="min-w-[180px] flex-1"><div className="text-[14px] font-medium">Larger text</div><div className="text-[12.5px] text-slate">Makes everything in the app easier to read.</div></div>
          <Toggle on={large} onChange={v => { setLarge(v); setLargeText(v) }} label="Larger text" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Compass className="h-5 w-5 text-brand-600" />
          <div className="min-w-[180px] flex-1"><div className="text-[14px] font-medium">Show the guided tours again</div><div className="text-[12.5px] text-slate">Each page will walk you through itself next time you visit.</div></div>
          <button type="button" onClick={() => { resetAllTours(); setTourReset(true) }} className="rounded-xl border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink cursor-pointer hover:border-brand-300">{tourReset ? 'Done ✓' : 'Reset tours'}</button>
        </div>
      </div>
    </div>
  )
}
