import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import { TOOLKIT_PAGES } from '@/lib/toolkit-pages'
import { HUB_CATEGORIES } from '@/lib/features'
import { jsonLd, siteUrl } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: 'The career change toolkit: CV, interview, salary and transferable skills tools | Youbility',
  description: `${TOOLKIT_PAGES.length} AI tools for changing careers: turn your experience into evidence, find out if you really need that qualification, rewrite your CV and LinkedIn, practise interviews, negotiate salary and plan the move.`,
  alternates: { canonical: '/toolkit' },
  openGraph: { title: 'The career change toolkit', description: 'AI tools for every step of a career change.', url: '/toolkit', siteName: 'Youbility', type: 'website' },
  keywords: ['career change tools', 'transferable skills', 'career change CV', 'interview practice', 'salary negotiation', 'career change UK', 'career change without a degree'],
}

const GROUPS = [...HUB_CATEGORIES.map(c => ({ id: c.id as string, label: c.label, blurb: c.blurb })), { id: 'core', label: 'The essentials', blurb: 'Profile, pathways, CV and coaching' }]

export default function ToolkitPage() {
  const data = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Youbility career change toolkit',
    itemListElement: TOOLKIT_PAGES.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.title, url: `${siteUrl()}/toolkit/${t.slug}` })),
  }
  return (
    <div className="pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />
      <section className="bg-brand-gradient px-4 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-[920px] text-center">
          <div className="text-[12px] font-bold uppercase tracking-[0.14em] text-white/80">The career change toolkit</div>
          <h1 className="mt-2 font-display text-[34px] font-extrabold leading-tight sm:text-[48px]">Everything you need to change careers</h1>
          <p className="mx-auto mt-3 max-w-[620px] text-[16px] text-white/85">{TOOLKIT_PAGES.length} tools that turn what you’ve already done into evidence for what you want to do next: from transferable skills and CVs to interviews, salary and the money side of the move.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/assessment/quick" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-[15px] font-semibold text-brand-700 no-underline"><Sparkles className="h-4 w-4" /> Start with the 10-minute test</Link>
            <Link href="/auth" className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-[15px] font-semibold text-white no-underline">Create your free profile <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-[1080px] px-4">
        {GROUPS.map(g => {
          const items = TOOLKIT_PAGES.filter(t => t.category === g.id)
          if (!items.length) return null
          return (
            <section key={g.id} className="mt-12">
              <h2 className="font-display text-[24px] font-bold text-ink">{g.label}</h2>
              <p className="mt-1 text-[14px] text-slate">{g.blurb}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map(t => (
                  <Link key={t.slug} href={`/toolkit/${t.slug}`} className="card group block p-4 no-underline transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="font-semibold text-ink">{t.title}</div>
                    <div className="mt-1 text-[13.5px] leading-relaxed text-slate">{t.tagline}</div>
                    <div className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-brand-600">Learn more <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" /></div>
                  </Link>
                ))}
              </div>
            </section>
          )
        })}
        <p className="mt-12 text-center text-[14px] text-slate">Not sure where to start? <Link href="/personalities" className="font-semibold text-brand-600">Meet the 16 personality types</Link> or <Link href="/assessment/quick" className="font-semibold text-brand-600">take the 10-minute test</Link>.</p>
      </div>
    </div>
  )
}
