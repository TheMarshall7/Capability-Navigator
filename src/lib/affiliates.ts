// Partner (affiliate) offers: things people may genuinely need for a career change, such as
// courses, certificates, CV and interview help or tools. Add a partner by filling in an entry
// below with its tracking link and setting `active: true`. Offers only appear where they
// match what the person is working towards, are always labelled as partner links, and never
// change anyone's matches or scores. Clicks are counted anonymously (affiliate_click).

export type OfferCategory = 'course' | 'certificate' | 'cv' | 'interview' | 'coaching' | 'tool' | 'jobs' | 'finance'

export interface AffiliateOffer {
  id: string
  partner: string
  title: string
  blurb: string
  /** the partner's tracking link */
  url: string
  category: OfferCategory
  /** show for these careers (career ids, e.g. 'data-analyst') or industries (e.g. 'Technology'); empty = any */
  careers?: string[]
  /** show when one of these words appears in the skill or gap being worked on, e.g. 'excel' */
  keywords?: string[]
  /** ISO country codes, e.g. ['GB']; empty = everywhere */
  countries?: string[]
  /** e.g. 'Free trial' or '20% off for Youbility users' */
  deal?: string
  active: boolean
}

export const AFFILIATES: AffiliateOffer[] = [
  // Examples of the shape, switched off until the real links are ready:
  { id: 'example-data-course', partner: 'Example Learning', title: 'Data Analytics Professional Certificate', blurb: 'Self-paced course covering spreadsheets, SQL and dashboards.', url: '', category: 'certificate', careers: ['data-analyst', 'Technology'], keywords: ['sql', 'excel', 'data', 'power bi', 'tableau'], active: false },
  { id: 'example-cv-review', partner: 'Example CV Co', title: 'Professional CV review', blurb: 'A human expert reviews your career-change CV.', url: '', category: 'cv', active: false },
]

export interface OfferContext {
  careerId?: string
  industry?: string
  /** skills, gaps or the role being worked on */
  text?: string
  categories?: OfferCategory[]
  country?: string
}

/** The best matching active offers for a place in the app (at most n). */
export function offersFor(ctx: OfferContext, n = 2): AffiliateOffer[] {
  const text = (ctx.text ?? '').toLowerCase()
  return AFFILIATES.filter(o => o.active && o.url)
    .filter(o => !ctx.categories?.length || ctx.categories.includes(o.category))
    .filter(o => !o.countries?.length || !ctx.country || o.countries.includes(ctx.country))
    .map(o => {
      let score = 0
      if (o.careers?.length) {
        if (ctx.careerId && o.careers.includes(ctx.careerId)) score += 3
        else if (ctx.industry && o.careers.includes(ctx.industry)) score += 2
        else return { o, score: -1 }
      }
      if (o.keywords?.length) {
        const hit = o.keywords.some(k => text.includes(k))
        if (hit) score += 2
        else if (!o.careers?.length) return { o, score: -1 }
      }
      return { o, score: score + 0.5 }
    })
    .filter(x => x.score >= 0).sort((a, b) => b.score - a.score).slice(0, n).map(x => x.o)
}
