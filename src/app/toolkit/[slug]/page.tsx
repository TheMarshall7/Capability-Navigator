import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react'
import { TOOLKIT_MAP, TOOLKIT_PAGES, startHref } from '@/lib/toolkit-pages'
import { jsonLd, siteUrl } from '@/lib/site'

/** only the real tools exist: anything else is a proper 404 */
export const dynamicParams = false

export function generateStaticParams() {
  return TOOLKIT_PAGES.map(t => ({ slug: t.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = TOOLKIT_MAP[params.slug]
  if (!t) return {}
  const description = `${t.tagline} ${t.help}`.slice(0, 300)
  return {
    metadataBase: new URL(siteUrl()),
    title: `${t.title}: ${t.tagline.replace(/\.$/, '')} | Youbility`.slice(0, 110),
    description,
    alternates: { canonical: `/toolkit/${t.slug}` },
    openGraph: { title: t.title, description: t.tagline, url: `/toolkit/${t.slug}`, siteName: 'Youbility', type: 'website' },
    twitter: { card: 'summary_large_image', title: t.title, description: t.tagline },
  }
}

const STEPS = ['Tell Youbility a little about you, or upload your CV', 'Use the tool: it already knows your profile, pathways and goals', 'Save the result, download it or turn it into your next step']

export default function ToolPage({ params }: { params: { slug: string } }) {
  const t = TOOLKIT_MAP[params.slug]
  if (!t) notFound()
  const related = TOOLKIT_PAGES.filter(x => x.category === t.category && x.slug !== t.slug).slice(0, 3)
  const url = `${siteUrl()}/toolkit/${t.slug}`
  const data = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: `${t.title} by Youbility`, url, description: `${t.tagline} ${t.help}`, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: 'en-GB', publisher: { '@type': 'Organization', name: 'Youbility', url: siteUrl() } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Youbility', item: siteUrl() },
      { '@type': 'ListItem', position: 2, name: 'Career change toolkit', item: `${siteUrl()}/toolkit` },
      { '@type': 'ListItem', position: 3, name: t.title, item: url },
    ] },
  ]
  return (
    <div className="pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />
      <div className="mx-auto max-w-[860px] px-4 pt-8">
        <Link href="/toolkit" className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand-600 no-underline"><ArrowLeft className="h-4 w-4" /> The career change toolkit</Link>
        <div className="mt-4 text-[12px] font-bold uppercase tracking-[0.12em] text-brand-600">{t.categoryLabel}</div>
        <h1 className="mt-1 font-display text-[34px] font-extrabold leading-tight text-ink sm:text-[44px]">{t.title}</h1>
        <p className="mt-2 text-[18px] leading-relaxed text-ink/85">{t.tagline}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={startHref(t)} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-yb-500 to-yb-600 px-6 py-3 text-[15px] font-semibold text-white no-underline shadow-[0_10px_24px_-10px_rgb(var(--yb-600)/.8)]">Try {t.title} <ArrowRight className="h-4 w-4" /></Link>
          <Link href="/assessment/quick" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-6 py-3 text-[15px] font-semibold text-ink no-underline"><Sparkles className="h-4 w-4" /> Or start with the 10-minute test</Link>
        </div>

        <section className="card mt-10 p-6">
          <h2 className="font-display text-[20px] font-bold text-ink">What it does</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/85">{t.help}</p>
        </section>

        <section className="mt-6 grid gap-3 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <div key={s} className="rounded-2xl bg-canvas p-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-[13px] font-bold text-white">{i + 1}</div>
              <p className="mt-2 text-[14px] text-ink">{s}</p>
            </div>
          ))}
        </section>

        <section className="mt-6 rounded-2xl border border-line p-5">
          <h2 className="font-display text-[18px] font-bold text-ink">Why it’s different</h2>
          <ul className="mt-2 space-y-1.5 pl-0 text-[14px] text-ink/85">
            {['Built for career changers, not just people moving up the same ladder', 'Uses what you’ve actually done, not just your job titles', 'Honest: it never invents experience you don’t have'].map(x => (
              <li key={x} className="flex list-none gap-2"><Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-600" />{x}</li>
            ))}
          </ul>
        </section>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-[20px] font-bold text-ink">Related tools</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {related.map(r => (
                <Link key={r.slug} href={`/toolkit/${r.slug}`} className="card block p-4 no-underline transition hover:-translate-y-0.5">
                  <div className="font-semibold text-ink">{r.title}</div>
                  <div className="mt-1 text-[13px] text-slate">{r.tagline}</div>
                </Link>
              ))}
            </div>
          </section>
        )}
        <p className="mt-10 text-[14px] text-slate">Part of <Link href="/toolkit" className="font-semibold text-brand-600">Youbility’s career change toolkit</Link>. See also <Link href="/personalities" className="font-semibold text-brand-600">the 16 personality types</Link>.</p>
      </div>
    </div>
  )
}
