import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { countryCode, isLiveJobsConfigured, searchPostings } from '@/lib/live-jobs'
import { aiJson, contextBlock, getUserContext, type UserContext } from '@/lib/tools/server'
import { describePay, referencePayFor } from '@/lib/assessment/career-pay'

export const maxDuration = 60

interface Fit { id: string; fit: number; matched: string[]; gaps: string[]; verdict: string; estimated?: boolean }

const STOP = new Set('with that this from your have been will work working team role able good great ability experience skills strong including across within their about which these those they them into more also well such other than when where what who how are and the for you our can has any all not but out use used using make made help'.split(' '))

/** No-AI fallback: how many of the person's own skill words appear in the advert. Clearly labelled as an estimate. */
function keywordFit(ctx: UserContext, p: { title: string; description: string }): Fit | null {
  const own = new Map<string, string>()
  for (const c of ctx.capabilities) for (const w of `${c.title} ${c.explanation || ''}`.toLowerCase().match(/[a-z][a-z-]{3,}/g) || []) if (!STOP.has(w)) own.set(w, c.title)
  for (const w of (ctx.cvText || '').toLowerCase().match(/[a-z][a-z-]{4,}/g) || []) if (!STOP.has(w) && !own.has(w)) own.set(w, w)
  if (own.size < 5) return null
  const ad = new Set(`${p.title} ${p.description}`.toLowerCase().match(/[a-z][a-z-]{3,}/g) || [])
  const hits = Array.from(own.keys()).filter(w => ad.has(w))
  const labels = Array.from(new Set(hits.map(w => own.get(w)!))).slice(0, 4)
  const fit = Math.max(10, Math.min(80, 15 + hits.length * 9))
  return { id: '', fit, matched: labels, gaps: [], verdict: `Estimated from keywords only (${hits.length} of your skill words appear in this advert). The full AI check wasn’t available.`, estimated: true }
}

export async function GET(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  const rl = rateLimit(`jobs:${user.id}`, 30, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: 'Too many searches this hour, try again shortly.' }, { status: 429 })

  const what = (req.nextUrl.searchParams.get('what') || '').trim()
  const where = (req.nextUrl.searchParams.get('where') || '').trim()
  const country = countryCode(req.nextUrl.searchParams.get('country'))
  const page = Number(req.nextUrl.searchParams.get('page') || 1)
  if (!what) return NextResponse.json({ error: 'Enter a role to search for.' }, { status: 400 })

  if (!isLiveJobsConfigured()) return NextResponse.json({ configured: false, postings: [] })

  const search = await searchPostings({ what, where: where || undefined, country, page, perPage: 15 })
  if (!search) return NextResponse.json({ configured: true, error: 'Job search is unavailable right now.', postings: [] }, { status: 502 })

  // Personal fit for each posting (one AI call for the batch)
  const ctx = await getUserContext(supabase, user.id)
  let fits: Fit[] = []
  if (search.postings.length && (ctx.capabilities.length || ctx.cvText)) {
    const res = await aiJson<Fit[]>(
      `You score how well a career-changer fits job postings. Be honest and encouraging. Return ONLY JSON: {"fits":[{"id":string,"fit":number 0-100,"matched":string[] (max 4 short skills they have),"gaps":string[] (max 3 short),"verdict":string (max 14 words)}]}. One entry per posting id.`,
      `CANDIDATE:\n${contextBlock(ctx, ['profile', 'role', 'cv']).slice(0, 5000)}\n\nPOSTINGS:\n${search.postings.map(p => `id=${p.id} | ${p.title} | ${p.description.slice(0, 380)}`).join('\n')}`,
      raw => {
        const arr = (raw as { fits?: Fit[] })?.fits
        return Array.isArray(arr) ? arr : null
      },
      { temperature: 0.3, maxOutputTokens: 4000 },
    )
    if (res.ok) fits = res.data
  }
  const fitMap = new Map(fits.map(f => [String(f.id), f]))

  return NextResponse.json({
    configured: true,
    count: search.count,
    mean: search.mean,
    country: search.country,
    postings: search.postings.map(p => {
      const rp = !ctx.country || ctx.country === 'UK' ? referencePayFor(p.title) : null
      const kf = fitMap.get(p.id) ? null : keywordFit(ctx, p)
      return {
        ...p,
        fit: fitMap.get(p.id) || (kf ? { ...kf, id: p.id } : null),
        typicalPay: rp ? describePay(rp) : undefined,
      }
    }),
  })
}
