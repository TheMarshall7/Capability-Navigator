'use client'
// Partner offers for a place in the app. Renders nothing until partners are added in
// lib/affiliates.ts. Always labelled, opened as sponsored links, clicks counted anonymously.
import { ExternalLink } from 'lucide-react'
import { offersFor, type OfferContext } from '@/lib/affiliates'
import { trackEvent } from '@/lib/analytics'

export function AffiliateOffers({ placement, className, ...ctx }: OfferContext & { placement: string; className?: string }) {
  const offers = offersFor(ctx)
  if (!offers.length) return null
  return (
    <div className={className}>
      <div className="mb-2 text-[12px] font-bold uppercase tracking-wider text-slate">Helpful from our partners</div>
      <div className="grid gap-2 sm:grid-cols-2">
        {offers.map(o => (
          <a key={o.id} href={o.url} target="_blank" rel="sponsored noopener noreferrer"
            onClick={() => trackEvent('affiliate_click', { offer: o.id, category: o.category, placement, career: ctx.careerId })}
            className="group flex flex-col rounded-2xl border border-line bg-white p-3.5 no-underline transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md">
            <span className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-slate">{o.partner}<span className="rounded-full bg-canvas px-2 py-0.5 text-[10.5px]">Partner</span></span>
            <span className="mt-1 font-semibold text-ink">{o.title}</span>
            <span className="mt-0.5 text-[12.5px] text-slate">{o.blurb}</span>
            {o.deal && <span className="mt-1.5 text-[12.5px] font-semibold text-emerald-700">{o.deal}</span>}
            <span className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600">Take a look <ExternalLink className="h-3.5 w-3.5" /></span>
          </a>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-slate">We may earn a commission if you sign up through these links. It never affects your matches or scores.</p>
    </div>
  )
}
