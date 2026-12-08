'use client'
import { useEffect, useState } from 'react'
import { Bell, Compass, Type } from 'lucide-react'
import { clsx } from 'clsx'
import { useItems } from '@/lib/use-items'
import { resetAllTours } from '@/components/help/tour-state'
import { setLargeText, getLargeText } from '@/components/help/a11y'

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={clsx('relative h-7 w-12 flex-shrink-0 rounded-full border-none cursor-pointer transition-colors', on ? 'bg-brand-600' : 'bg-[#CBD5E5]')}>
      <span className={clsx('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', on ? 'left-6' : 'left-1')} />
    </button>
  )
}

export function PreferencesCard() {
  const prefs = useItems<{ emailNudges: boolean }>('prefs')
  const [large, setLarge] = useState(false)
  const [tourReset, setTourReset] = useState(false)
  useEffect(() => setLarge(getLargeText()), [])
  const emailOn = prefs.items[0]?.data.emailNudges !== false

  const setEmail = async (v: boolean) => {
    if (prefs.items[0]) await prefs.update(prefs.items[0].id, { emailNudges: v })
    else await prefs.add({ emailNudges: v })
  }

  return (
    <div className="card mb-5 p-6" data-tour="preferences">
      <div className="mb-4 font-semibold">Reminders, help & accessibility</div>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Bell className="h-5 w-5 text-brand-600" />
          <div className="flex-1"><div className="text-[14px] font-medium">Weekly email check-in reminder</div><div className="text-[12.5px] text-slate">A gentle nudge if you haven’t checked in for a week.</div></div>
          <Toggle on={emailOn} onChange={setEmail} label="Weekly email reminder" />
        </div>
        <div className="flex items-center gap-3">
          <Type className="h-5 w-5 text-brand-600" />
          <div className="flex-1"><div className="text-[14px] font-medium">Larger text</div><div className="text-[12.5px] text-slate">Makes everything in the app easier to read.</div></div>
          <Toggle on={large} onChange={v => { setLarge(v); setLargeText(v) }} label="Larger text" />
        </div>
        <div className="flex items-center gap-3">
          <Compass className="h-5 w-5 text-brand-600" />
          <div className="flex-1"><div className="text-[14px] font-medium">Show the guided tours again</div><div className="text-[12.5px] text-slate">Each page will walk you through itself next time you visit.</div></div>
          <button type="button" onClick={() => { resetAllTours(); setTourReset(true) }} className="rounded-xl border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink cursor-pointer hover:border-brand-300">{tourReset ? 'Done ✓' : 'Reset tours'}</button>
        </div>
      </div>
    </div>
  )
}
