// Lookup helpers for sourced reference pay (data in career-pay-data.ts).
// Safe to import from client and server code. Never produces a figure that is not
// in the published ONS table.

import { CAREERS } from './careers'
import { CAREER_SOC, PAY_SOURCE, PROXY_TITLES, SOC_PAY, type RefPay } from './career-pay-data'

export { PAY_SOURCE }
export type { RefPay }

export interface CareerRefPay extends RefPay {
  /** the career title the lookup matched */
  careerTitle: string
  /** true for newer or hybrid roles with no official pay of their own: nearest official occupation, rough guide only */
  proxy: boolean
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()

/** normalised title or alternative title -> canonical career title */
const INDEX: Map<string, string> = (() => {
  const m = new Map<string, string>()
  for (const c of CAREERS) {
    m.set(norm(c.title), c.title)
    for (const a of c.alt) m.set(norm(a), c.title)
  }
  return m
})()
const KEYS = Array.from(INDEX.keys()).sort((a, b) => b.length - a.length)

function resolveTitle(input: string): string | null {
  const q = norm(input)
  if (!q) return null
  const exact = INDEX.get(q)
  if (exact) return exact
  // "Senior Data Analyst", "Data Analyst (contract)": the longest known title inside the text.
  for (const k of KEYS) if (k.length >= 6 && (` ${q} `).includes(` ${k} `)) return INDEX.get(k)!
  return null
}

/** The library career for a free-text job title ("Senior Data Analyst" → Data Analyst), or null. */
export function careerForTitle(input: string) {
  const title = resolveTitle(input)
  return title ? CAREERS.find(c => c.title === title) ?? null : null
}

/** Reference pay for a career or free-text job title, or null when there is no sourced match. */
export function referencePayFor(titleOrCareer: string): CareerRefPay | null {
  const title = resolveTitle(titleOrCareer)
  if (!title) return null
  const soc = CAREER_SOC[title]
  const pay = soc ? SOC_PAY[soc] : undefined
  return pay ? { ...pay, careerTitle: title, proxy: PROXY_TITLES.has(title) } : null
}

const gbp = (n: number) => `£${(Math.round(n / 500) * 500).toLocaleString('en-GB')}`

/** True when ONS has few employees in the group, so the figure is rough (and self-employed people are not counted). */
export function isThin(p: RefPay): boolean {
  return p.jobsThousand == null || p.jobsThousand < 10
}

/** "£38,000 typical, middle half of earners £31,500 to £46,000", with honest caveats when the figure is rough. */
export function describePay(p: RefPay & { proxy?: boolean }): string {
  const range = p.p25 && p.p75 ? `, middle half of earners ${gbp(p.p25)} to ${gbp(p.p75)}` : ''
  const notes = [
    p.proxy ? 'rough guide: nearest official occupation to a newer role, so real pay can differ a lot' : '',
    isThin(p) ? 'small sample; self-employed earnings are not included' : '',
  ].filter(Boolean)
  return `${gbp(p.median)} typical${range}${notes.length ? ` (${notes.join('; ')})` : ''}`
}

/** One plain line for display, always naming where the number came from. */
export function payCaption(p: RefPay & { proxy?: boolean }): string {
  return `${describePay(p)} a year. Based on the UK occupation “${p.occupation.replace(/\s+n\.e\.c\.?$/i, '')}” (${PAY_SOURCE.name.split(',')[0]}, ${PAY_SOURCE.edition}, full-time).`
}

/**
 * Text for AI prompts: published figures for the roles in `titles`, with an instruction
 * to use them rather than invent numbers. Returns '' when nothing matches or the user is
 * outside the UK (the figures are UK pay).
 */
export function referencePayBlock(titles: Array<string | undefined | null>, country?: string): string {
  if (country && country !== 'UK') return ''
  const seen = new Set<string>()
  const lines: string[] = []
  for (const t of titles) {
    if (!t) continue
    const p = referencePay(t)
    if (!p || seen.has(p.soc)) continue
    seen.add(p.soc)
    lines.push(`- ${t}: ${describePay(p)} a year (UK occupation “${p.occupation}”)`)
  }
  if (!lines.length) return ''
  return `Published UK pay (${PAY_SOURCE.name}, ${PAY_SOURCE.edition}, ${PAY_SOURCE.basis}). Use these exact figures when you talk about typical pay, say they are typical for the occupation and not a promise for one job, and never invent other figures:\n${lines.join('\n')}`
}

function referencePay(t: string) { return referencePayFor(t) }
