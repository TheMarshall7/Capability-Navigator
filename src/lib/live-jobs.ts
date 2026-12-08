import 'server-only'

/**
 * Live job-market data via the Adzuna API (https://developer.adzuna.com).
 * Set ADZUNA_APP_ID and ADZUNA_APP_KEY to enable. Everything degrades
 * gracefully to `null` when the keys are missing or the call fails.
 */

const COUNTRY_CODES: Record<string, string> = {
  uk: 'gb', 'united kingdom': 'gb', gb: 'gb', england: 'gb', scotland: 'gb', wales: 'gb',
  us: 'us', usa: 'us', 'united states': 'us',
  canada: 'ca', ca: 'ca',
  australia: 'au', au: 'au',
  'new zealand': 'nz', nz: 'nz',
  ireland: 'gb', // Adzuna has no IE index; GB is the closest market
}

export function isLiveJobsConfigured() {
  return !!(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY)
}

export function countryCode(input?: string | null): string {
  if (!input) return 'gb'
  const s = input.toLowerCase()
  for (const [k, v] of Object.entries(COUNTRY_CODES)) if (s.includes(k)) return v
  return 'gb'
}

export interface Posting {
  id: string
  title: string
  company: string
  location: string
  description: string
  url: string
  salaryMin?: number
  salaryMax?: number
  created: string
  contractTime?: string
}

export interface PostingSearch {
  count: number
  mean?: number
  postings: Posting[]
  country: string
}

export async function searchPostings(opts: {
  what: string
  where?: string
  country?: string
  page?: number
  perPage?: number
}): Promise<PostingSearch | null> {
  if (!isLiveJobsConfigured()) return null
  const cc = opts.country || 'gb'
  const params = new URLSearchParams({
    app_id: process.env.ADZUNA_APP_ID!,
    app_key: process.env.ADZUNA_APP_KEY!,
    what: opts.what,
    results_per_page: String(opts.perPage ?? 20),
    'content-type': 'application/json',
  })
  if (opts.where) params.set('where', opts.where)
  try {
    const res = await fetch(`https://api.adzuna.com/v1/api/jobs/${cc}/search/${opts.page ?? 1}?${params}`, {
      next: { revalidate: 60 * 60 * 6 },
    })
    if (!res.ok) return null
    const json = (await res.json()) as {
      count?: number
      mean?: number
      results?: {
        id: string
        title: string
        description: string
        redirect_url: string
        created: string
        salary_min?: number
        salary_max?: number
        contract_time?: string
        company?: { display_name?: string }
        location?: { display_name?: string }
      }[]
    }
    return {
      count: json.count ?? 0,
      mean: json.mean,
      country: cc,
      postings: (json.results ?? []).map(r => ({
        id: String(r.id),
        title: stripTags(r.title),
        company: r.company?.display_name || 'Company not listed',
        location: r.location?.display_name || '',
        description: stripTags(r.description),
        url: r.redirect_url,
        salaryMin: r.salary_min,
        salaryMax: r.salary_max,
        created: r.created,
        contractTime: r.contract_time,
      })),
    }
  } catch {
    return null
  }
}

function stripTags(s: string) {
  return (s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
}

/** Compact text block describing live postings for an AI prompt. */
export function postingsForPrompt(search: PostingSearch, max = 25): string {
  const lines = search.postings.slice(0, max).map((p, i) => `#${i + 1} ${p.title} — ${p.description.slice(0, 320)}`)
  return `LIVE POSTING DATA (Adzuna, ${search.country.toUpperCase()}): ${search.count} matching live postings; sample of ${lines.length} descriptions (truncated by the source):\n${lines.join('\n')}`
}

export function salaryForPrompt(search: PostingSearch): string {
  const withPay = search.postings.filter(p => p.salaryMin || p.salaryMax)
  const lows = withPay.map(p => p.salaryMin || p.salaryMax!).sort((a, b) => a - b)
  const highs = withPay.map(p => p.salaryMax || p.salaryMin!).sort((a, b) => a - b)
  const pct = (arr: number[], q: number) => (arr.length ? Math.round(arr[Math.floor((arr.length - 1) * q)]) : null)
  return `LIVE SALARY DATA (Adzuna, ${search.country.toUpperCase()}): ${search.count} live postings; advertised mean ${search.mean ? Math.round(search.mean) : 'n/a'}; from ${withPay.length} postings with pay: lower quartile ${pct(lows, 0.25)}, median ${pct(lows, 0.5)}–${pct(highs, 0.5)}, upper quartile ${pct(highs, 0.75)}.`
}
