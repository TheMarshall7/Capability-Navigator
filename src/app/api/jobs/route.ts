import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { countryCode, isLiveJobsConfigured, searchPostings } from '@/lib/live-jobs'
import { aiJson, contextBlock, getUserContext } from '@/lib/tools/server'

export const maxDuration = 60

interface Fit { id: string; fit: number; matched: string[]; gaps: string[]; verdict: string }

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
    postings: search.postings.map(p => ({ ...p, fit: fitMap.get(p.id) || null })),
  })
}
