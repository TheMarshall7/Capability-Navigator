import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import type { DiscoveryCandidate } from '@/lib/discover'

/** Adds a discovered career to the user's pathways (then the match engine explains it). */
export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  let c: DiscoveryCandidate
  try { c = (await req.json()).candidate } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  if (!c?.title) return NextResponse.json({ error: 'Invalid career.' }, { status: 400 })

  const { data: dup } = await supabase.from('career_pathways').select('id').eq('user_id', user.id).ilike('title', c.title).maybeSingle()
  if (dup) return NextResponse.json({ id: dup.id, existed: true })

  const s = (v: unknown, n = 400) => String(v ?? '').slice(0, n)
  const list = (v: unknown) => (Array.isArray(v) ? v.map(x => s(x, 200)).slice(0, 8) : [])
  const { data, error } = await supabase.from('career_pathways').insert({
    user_id: user.id,
    title: s(c.title, 120),
    match_reason: s(c.whyYou, 600),
    capability_overlap: Math.max(0, Math.min(100, Math.round(Number(c.overlap) || 0))),
    missing_skills_json: list(c.gaps),
    difficulty: ['Low', 'Medium', 'High'].includes(c.difficulty) ? c.difficulty : 'Medium',
    estimated_transition_time: s(c.months, 60),
    first_step: s(c.firstStep, 400),
    roadmap_json: {
      targetCareer: s(c.title, 120),
      existingStrengths: (c.matched ?? []).map(m => `${s(m.did, 160)} → ${s(m.skill, 120)}`).slice(0, 6),
      skillGaps: list(c.gaps),
      jobSearchTerms: list(c.searchTerms),
      firstThreeActions: c.firstStep ? [s(c.firstStep)] : [],
    },
  }).select('id').single()
  if (error) return NextResponse.json({ error: 'Could not add this pathway.' }, { status: 500 })
  return NextResponse.json({ id: data.id })
}
