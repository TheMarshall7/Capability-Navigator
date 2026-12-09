import 'server-only'
import { isLiveJobsConfigured } from '@/lib/live-jobs'
import type { MarketPulse } from '@/lib/grounding-types'
export type { MarketPulse }

/**
 * Grounding: real reference data injected into prompts so the AI reasons from
 * facts, not guesses. Every function fails soft (returns null) and is cached.
 */

const FETCH_TIMEOUT = 5000

async function getJson<T>(url: string, revalidate: number): Promise<T | null> {
  const controller = new AbortController()
  const t = setTimeout(() => controller.abort(), FETCH_TIMEOUT)
  try {
    const res = await fetch(url, { signal: controller.signal, next: { revalidate } })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

// ── ESCO: the EU's official skills & occupations taxonomy (free, no key) ─────
// https://esco.ec.europa.eu/en/use-esco/use-esco-services-api

export interface EscoProfile {
  occupation: string
  essential: string[]
  optional: string[]
  regulated?: string
}

const WEEK = 60 * 60 * 24 * 7

export async function escoSkillsForRole(role: string): Promise<EscoProfile | null> {
  const q = role.trim().slice(0, 80)
  if (q.length < 3) return null
  const search = await getJson<{ _embedded?: { results?: { title: string; uri: string; searchHit?: string }[] } }>(
    `https://ec.europa.eu/esco/api/search?${new URLSearchParams({ text: q, type: 'occupation', language: 'en', limit: '6', full: 'false' })}`,
    WEEK,
  )
  const hit = bestOccupation(q, search?._embedded?.results ?? [])
  if (!hit) return null
  const occ = await getJson<{
    title?: string
    regulatedProfessionNote?: { title?: string }[] | unknown
    _links?: { hasEssentialSkill?: { title: string }[]; hasOptionalSkill?: { title: string }[] }
  }>(`https://ec.europa.eu/esco/api/resource/occupation?${new URLSearchParams({ uri: hit.uri, language: 'en' })}`, WEEK)
  if (!occ?._links) return null
  return {
    occupation: occ.title || hit.title,
    essential: (occ._links.hasEssentialSkill ?? []).map(s => s.title).slice(0, 25),
    optional: (occ._links.hasOptionalSkill ?? []).map(s => s.title).slice(0, 15),
  }
}

const STOP = new Set(['and', 'the', 'for', 'with', 'senior', 'junior', 'lead', 'head', 'assistant', 'independent'])
const stems = (t: string) => t.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 2 && !STOP.has(w)).map(w => w.slice(0, 5))

/** ESCO's free-text search ranks by description; re-rank by how well the occupation NAME matches. */
function bestOccupation<T extends { title: string; searchHit?: string }>(query: string, results: T[]): T | undefined {
  const q = new Set(stems(query))
  let best: T | undefined
  let bestScore = -1
  results.forEach((r, i) => {
    const names = [r.title, r.searchHit && r.searchHit.length < 60 ? r.searchHit : ''].join(' ')
    const score = stems(names).filter(w => q.has(w)).length - i * 0.01
    if (score > bestScore) { best = r; bestScore = score }
  })
  // Accept only a real name overlap. Otherwise ESCO's top description hit can be an unrelated
  // occupation (e.g. a digital-product role matched to dairy processing) and poison the skills list.
  return bestScore >= 0.9 ? best : undefined
}

export function escoForPrompt(p: EscoProfile, asked: string): string {
  return `OFFICIAL SKILLS REFERENCE (ESCO, the EU skills taxonomy; closest occupation to "${asked}" is "${p.occupation}"):
Essential skills: ${p.essential.join('; ') || 'none listed'}
Optional skills: ${p.optional.join('; ') || 'none listed'}
Use this to anchor skill names and gaps in recognised terms. If the closest occupation is clearly a poor match for what the user means, say so and rely on your own knowledge instead.`
}

// ── Adzuna salary distribution ───────────────────────────────────────────────

export async function salaryHistogram(what: string, country: string): Promise<string | null> {
  if (!isLiveJobsConfigured() || !what.trim()) return null
  const params = new URLSearchParams({ app_id: process.env.ADZUNA_APP_ID!, app_key: process.env.ADZUNA_APP_KEY!, what: what.slice(0, 80), 'content-type': 'application/json' })
  const json = await getJson<{ histogram?: Record<string, number> }>(`https://api.adzuna.com/v1/api/jobs/${country}/histogram?${params}`, 60 * 60 * 12)
  const h = json?.histogram
  if (!h || !Object.keys(h).length) return null
  const total = Object.values(h).reduce((a, b) => a + b, 0)
  if (!total) return null
  const bands = Object.entries(h)
    .map(([k, v]) => [Number(k), v] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([k, v]) => `${k.toLocaleString()}+: ${Math.round((v / total) * 100)}%`)
  return `LIVE SALARY DISTRIBUTION (Adzuna, ${country.toUpperCase()}, ${total.toLocaleString()} postings with pay): ${bands.join(', ')}.`
}

// ── Locale: spelling, currency and job-search conventions per country ────────

const LOCALES: Record<string, string> = {
  UK: 'Use UK English and £. Say "CV", "maths", "organise". Reference UK routes (apprenticeships, NVQs, RPL/APEL, Access to Work, National Careers Service).',
  Ireland: 'Use Irish/UK English and €. Say "CV". Reference Irish routes (QQI levels, Springboard+, Intreo, Skillnet).',
  US: 'Use US English and $. Say "résumé", "organize". Reference US routes (community college, certificates, apprenticeship.gov, American Job Centers). Never mention UK bodies.',
  Canada: 'Use Canadian English and CAD $. Say "résumé". Reference Canadian routes (college certificates, Red Seal, provincial employment services).',
  Australia: 'Use Australian English and AUD $. Say "résumé" or "CV". Reference Australian routes (TAFE, RPL, VET, Workforce Australia).',
  'New Zealand': 'Use NZ English and NZD $. Say "CV". Reference NZ routes (polytechnic/Te Pūkenga, micro-credentials, Work and Income).',
}

export function localeLine(country?: string | null): string {
  if (country && LOCALES[country]) return LOCALES[country]
  return 'Use UK English unless the user\'s location suggests otherwise, and match currency and terminology to their location.'
}

/** Adzuna country code from the user's saved country (Adzuna has no IE index). */
export function adzunaCountry(country?: string | null): string {
  return ({ UK: 'gb', Ireland: 'gb', US: 'us', Canada: 'ca', Australia: 'au', 'New Zealand': 'nz' } as Record<string, string>)[country || ''] || 'gb'
}

// ── Market pulse (#22): demand, pay trend and most-requested skills ─────────


export async function salaryHistory(what: string, country: string): Promise<{ month: string; salary: number }[] | null> {
  if (!isLiveJobsConfigured()) return null
  const params = new URLSearchParams({ app_id: process.env.ADZUNA_APP_ID!, app_key: process.env.ADZUNA_APP_KEY!, what: what.slice(0, 80), months: '12', 'content-type': 'application/json' })
  const json = await getJson<{ month?: Record<string, number> }>(`https://api.adzuna.com/v1/api/jobs/${country}/history?${params}`, 60 * 60 * 24)
  if (!json?.month) return null
  return Object.entries(json.month).sort(([a], [b]) => a.localeCompare(b)).map(([month, salary]) => ({ month, salary: Math.round(salary) }))
}

/** Count how often each ESCO skill (or its key words) appears in live posting text. */
export function skillFrequency(skills: string[], descriptions: string[]): { skill: string; pct: number }[] {
  if (!descriptions.length) return []
  const docs = descriptions.map(d => d.toLowerCase())
  const stop = new Set(['and', 'the', 'for', 'with', 'use', 'of', 'to', 'in', 'on', 'a', 'an', 'apply', 'perform', 'manage', 'ensure'])
  return skills
    .map(skill => {
      const words = skill.toLowerCase().split(/[^a-z0-9+#]+/).filter(w => w.length > 3 && !stop.has(w))
      if (!words.length) return { skill, pct: 0 }
      const hits = docs.filter(d => words.filter(w => d.includes(w)).length >= Math.min(2, words.length)).length
      return { skill, pct: Math.round((hits / docs.length) * 100) }
    })
    .filter(x => x.pct > 0)
    .sort((a, b) => b.pct - a.pct)
}
