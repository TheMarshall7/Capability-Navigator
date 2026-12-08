import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { searchPostings, isLiveJobsConfigured } from '@/lib/live-jobs'
import { adzunaCountry, escoSkillsForRole, salaryHistory, skillFrequency, type MarketPulse } from '@/lib/grounding'

/** Market pulse for a role: live demand, pay trend and the skills employers ask for most. */
export async function GET(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  const rl = rateLimit(`market:${user.id}`, 60, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: 'Too many requests, try again shortly.' }, { status: 429 })

  const role = (req.nextUrl.searchParams.get('role') || '').trim().slice(0, 80)
  if (role.length < 2) return NextResponse.json({ error: 'Role required' }, { status: 400 })
  const { data: prefs } = await supabase.from('user_items').select('data').eq('user_id', user.id).eq('kind', 'prefs').limit(1).maybeSingle()
  const country = adzunaCountry((prefs?.data as { country?: string } | null)?.country)

  const [esco, search, history] = await Promise.all([
    escoSkillsForRole(role),
    searchPostings({ what: role, country, perPage: 50 }),
    salaryHistory(role, country),
  ])
  const skills = [...(esco?.essential ?? []), ...(esco?.optional ?? [])]
  const live = !!search && search.postings.length > 0
  const freq = live ? skillFrequency(skills, search!.postings.map(p => `${p.title} ${p.description}`)) : []

  const pulse: MarketPulse = {
    role,
    country,
    live,
    postings: search?.count,
    meanSalary: search?.mean ? Math.round(search.mean) : undefined,
    history: history ?? undefined,
    topSkills: freq.length ? freq.slice(0, 8) : (esco?.essential ?? []).slice(0, 8).map(skill => ({ skill, pct: null })),
    occupation: esco?.occupation,
    note: live
      ? `Live: ${search!.count.toLocaleString()} current postings (Adzuna). Skills matched against the official ESCO list.`
      : isLiveJobsConfigured()
        ? 'No live postings found for this title right now. Showing the official ESCO core skills.'
        : 'Showing the official ESCO core skills. Live demand and pay trends appear once Adzuna keys are added.',
  }
  return NextResponse.json(pulse)
}
