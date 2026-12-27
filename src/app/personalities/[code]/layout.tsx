import type { Metadata } from 'next'
import { CHARACTERS, ALL_TYPES, GROUPS, isTypeCode, type TypeCode } from '@/lib/personality/characters'
import { TYPE_PROFILES } from '@/lib/personality/type-profiles'
import { careersForType } from '@/lib/personality/type-careers'
import { jsonLd, siteUrl } from '@/lib/site'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

/** only the 16 real types exist: anything else is a proper 404 */
export const dynamicParams = false

export function generateStaticParams() {
  return PERSONALITY_TYPES_ENABLED ? ALL_TYPES.map(t => ({ code: t.toLowerCase() })) : [] // archived: no pages are built
}

export function generateMetadata({ params }: { params: { code: string } }): Metadata {
  const code = params.code.toUpperCase()
  if (!PERSONALITY_TYPES_ENABLED || !isTypeCode(code)) return {}
  const c = CHARACTERS[code], p = TYPE_PROFILES[code]
  const top = careersForType(code, 3).map(x => x.career.title).join(', ')
  const title = `${code} personality: the ${c.name} at work, strengths and careers | Youbility`
  const description = `What it means to be an ${code} (the ${c.name}): ${p.core.toLowerCase()}. Strengths, blind spots, how you work best and careers that suit you, like ${top}.`.slice(0, 300)
  return {
    metadataBase: new URL(siteUrl()),
    title, description,
    alternates: { canonical: `/personalities/${params.code.toLowerCase()}` },
    openGraph: { title: `${code}: the ${c.name}`, description, url: `/personalities/${params.code.toLowerCase()}`, siteName: 'Youbility', type: 'article' },
    twitter: { card: 'summary_large_image', title: `${code}: the ${c.name}`, description },
    keywords: [`${code}`, `${code} personality`, `${code} careers`, `${code} strengths`, `${code} at work`, `best jobs for ${code}`, `the ${c.name} personality`],
  }
}

export default function Layout({ children, params }: { children: React.ReactNode; params: { code: string } }) {
  const code = params.code.toUpperCase()
  if (!PERSONALITY_TYPES_ENABLED || !isTypeCode(code)) return children
  const t = code as TypeCode
  const c = CHARACTERS[t], p = TYPE_PROFILES[t], g = GROUPS[c.group]
  const url = `${siteUrl()}/personalities/${params.code.toLowerCase()}`
  const data = [
    {
      '@context': 'https://schema.org', '@type': 'Article',
      headline: `${t}: the ${c.name}. Strengths, blind spots and careers`,
      description: p.summary, url, inLanguage: 'en-GB',
      about: { '@type': 'Thing', name: `${t} personality type (${g.name})` },
      publisher: { '@type': 'Organization', name: 'Youbility', url: siteUrl() },
      articleSection: ['Strengths', 'Watch for', 'At work', 'Growing', 'Careers'],
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Youbility', item: siteUrl() },
        { '@type': 'ListItem', position: 2, name: '16 personality types', item: `${siteUrl()}/personalities` },
        { '@type': 'ListItem', position: 3, name: `${t} ${c.name}`, item: url },
      ],
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: `What are the strengths of an ${t}?`, acceptedAnswer: { '@type': 'Answer', text: p.strengths.map(s => `${s.title}: ${s.body}`).join(' ') } },
        { '@type': 'Question', name: `What careers suit an ${t}?`, acceptedAnswer: { '@type': 'Answer', text: `Careers that suit how ${c.name}s like to work include ${careersForType(t, 6).map(x => x.career.title).join(', ')}. Your interests, skills and values matter more than your type, so take the assessment for your own matches.` } },
        { '@type': 'Question', name: `How does an ${t} work best?`, acceptedAnswer: { '@type': 'Answer', text: p.atWork } },
      ],
    },
  ]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />
      {children}
    </>
  )
}
