'use client'
import Link from 'next/link'
import { ArrowRight, Bot, CheckCircle2, HeartPulse, Sparkles } from 'lucide-react'
import { useItems } from '@/lib/use-items'
import { useNudges } from '@/lib/use-nudges'
import type { CheckIn } from '@/lib/records'

/** Coach's plan for this week (from the latest check-in) plus live nudges. */
export default function ThisWeek() {
  const { items, loading } = useItems<CheckIn>('checkin')
  const nudges = useNudges()
  if (loading) return null
  const latest = items[0]
  const fresh = latest && Date.now() - new Date(latest.created_at).getTime() < 7 * 864e5

  return (
    <div className="mb-5 grid gap-4 md:grid-cols-2" data-tour="this-week">
      <div className="card p-5">
        <div className="mb-3 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient text-white"><Bot className="h-4 w-4" /></span><span className="font-display text-[15px] font-bold">Your coach’s plan this week</span></div>
        {fresh && latest.data.coach ? (
          <>
            <p className="text-[13.5px] leading-relaxed text-slate">{latest.data.coach.message}</p>
            <div className="mt-3 space-y-1.5">{latest.data.coach.actions.map(a => <div key={a} className="flex gap-2 text-[13.5px]"><CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-500" />{a}</div>)}</div>
          </>
        ) : (
          <>
            <p className="text-[13.5px] text-slate">Do a 2-minute check-in and your coach will send back encouragement and three small actions for the week.</p>
            <Link href="/checkin" className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3.5 py-2 text-[13.5px] font-semibold text-brand-700 no-underline hover:bg-brand-100"><HeartPulse className="h-4 w-4" /> Check in now <ArrowRight className="h-3.5 w-3.5" /></Link>
          </>
        )}
      </div>
      <div className="card p-5">
        <div className="mb-3 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky text-white"><Sparkles className="h-4 w-4" /></span><span className="font-display text-[15px] font-bold">Suggested next</span></div>
        {nudges.length ? (
          <div className="space-y-1.5">
            {nudges.slice(0, 4).map(n => (
              <Link key={n.id} href={n.href} className="group flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13.5px] text-ink no-underline hover:bg-canvas">
                {n.text}<ArrowRight className="h-3.5 w-3.5 text-slate transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        ) : <p className="text-[13.5px] text-slate">You’re all caught up, great work. Explore the <Link href="/tools" className="font-semibold text-brand-600">Toolkit</Link> for your next step.</p>}
      </div>
    </div>
  )
}
