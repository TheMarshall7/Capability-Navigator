'use client'
// Settings: the personality types Youbility uses (enter or change them), and the switch for
// anonymous usage data.
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Btn } from '@/components/ui/Btn'
import { KnowYourType } from '@/components/personality/KnowYourType'
import { useAnswerStore } from '@/lib/assessment/answer-store'
import { fourLetterCode, personality } from '@/lib/assessment/personality'
import { analyticsEnabled, setAnalyticsEnabled } from '@/lib/analytics'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

export function TypesAndDataCard() {
  const store = useAnswerStore()
  const [open, setOpen] = useState(false)
  const [share, setShare] = useState(true)
  useEffect(() => setShare(analyticsEnabled()), [])
  const p = personality(store.answers)
  const code = fourLetterCode(p)
  return (
    <>
      <Card className="mb-5">
        <div className="font-semibold">Your personality types</div>
        <p className="mt-1 text-xs text-yb-slate">Used for your coach and your matches. Enter types you already know, or let the assessment measure them.</p>
        <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
          <span className="rounded-full bg-canvas px-3 py-1 ring-1 ring-line">16-type personality: <b>{code ?? 'not set'}</b></span>
          <span className="rounded-full bg-canvas px-3 py-1 ring-1 ring-line">People Style: <b>{p?.disc?.code ?? 'not set'}</b></span>
          <span className="rounded-full bg-canvas px-3 py-1 ring-1 ring-line">Enneagram: <b>{p?.enneagram ? `Type ${p.enneagram.type}` : 'not set'}</b></span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Btn size="sm" onClick={() => setOpen(true)}>{code ? 'Change my types' : 'Know your type? Enter it'}</Btn>
          <Link href="/assessment/quick"><Btn size="sm" variant="outline">Take the quick assessment</Btn></Link>
          {PERSONALITY_TYPES_ENABLED && code && <Link href={`/personalities/${code.toLowerCase()}`}><Btn size="sm" variant="ghost">Read about {code}</Btn></Link>}
        </div>
      </Card>
      <Card className="mb-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="font-semibold">Help improve Youbility with anonymous usage data</div>
            <p className="mt-1 text-xs leading-relaxed text-yb-slate">We record what people do (for example which careers get saved or which tools are used), never who they do it: no name, email, account id or anything you type. It is pooled with everyone else’s to improve matching and to publish anonymous insights about career change. Switch it off any time.</p>
          </div>
          <button type="button" role="switch" aria-checked={share} onClick={() => { setAnalyticsEnabled(!share); setShare(!share) }}
            className={`relative h-7 w-12 flex-shrink-0 rounded-full transition-colors ${share ? 'bg-brand-600' : 'bg-slate-300'}`}>
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${share ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
      </Card>
      <KnowYourType open={open} onClose={() => setOpen(false)} />
    </>
  )
}
