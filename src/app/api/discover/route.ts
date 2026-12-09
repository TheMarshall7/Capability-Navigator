import { NextRequest, NextResponse } from 'next/server'
import { describePay, referencePayFor } from '@/lib/assessment/career-pay'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { aiJson, baseSystem, getUserContext } from '@/lib/tools/server'
import { escoSkillsForRole } from '@/lib/grounding'
import type { DiscoveryCandidate } from '@/lib/discover'

export const maxDuration = 60

const S = { type: 'string' }
const IDEAS_SCHEMA = {
  type: 'object', additionalProperties: false, required: ['ideas'],
  properties: { ideas: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['title', 'surprise', 'why'], properties: { title: S, surprise: { type: 'boolean' }, why: S } } } },
}
const SCORE_SCHEMA = {
  type: 'object', additionalProperties: false, required: ['results'],
  properties: {
    results: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        required: ['index', 'whyYou', 'matched', 'gaps', 'overlap', 'months', 'difficulty', 'firstStep', 'searchTerms', 'dayToDay'],
        properties: {
          index: { type: 'number' }, whyYou: S,
          matched: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['did', 'skill'], properties: { did: S, skill: S } } },
          gaps: { type: 'array', items: S }, overlap: { type: 'number' }, months: S,
          difficulty: { type: 'string', enum: ['Low', 'Medium', 'High'] }, firstStep: S,
          searchTerms: { type: 'array', items: S }, dayToDay: S,
        },
      },
    },
  },
}

/**
 * Unexpected Career Discovery: matches what someone actually DID (not their titles)
 * against real occupations, checks each against the official ESCO skills list,
 * and scores the overlap with evidence.
 */
export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  if (!process.env.GEMINI_API_KEY) return NextResponse.json({ error: 'AI is not configured.' }, { status: 503 })
  const rl = rateLimit(`discover:${user.id}`, 10, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: 'You’ve run a lot of discoveries this hour. Try again later.' }, { status: 429 })

  let body: { responsibilities?: string[]; interests?: string; avoid?: string }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  const did = (body.responsibilities ?? []).map(s => String(s).trim()).filter(Boolean).slice(0, 15)
  if (did.length < 2) return NextResponse.json({ error: 'Add at least two things you did.' }, { status: 400 })

  const ctx = await getUserContext(supabase, user.id)
  const { data: existing } = await supabase.from('career_pathways').select('title').eq('user_id', user.id)
  const exclude = [ctx.role, ...(existing ?? []).map(p => p.title)].filter(Boolean)

  // 1. Ideas, by responsibilities only
  const ideas = await aiJson<{ title: string; surprise: boolean; why: string }[]>(
    `${baseSystem(ctx.country)}\n\nYou are a career discovery engine. Ignore job titles completely: match only on the RESPONSIBILITIES below. Suggest 8 real, hireable occupations (standard job titles employers advertise) this person could realistically move into. At least 4 must be "surprise": careers they would probably never think to search for, from different industries. If WHAT WE KNOW includes a Holland interest code, favour careers that share its top letters and avoid careers built around their lowest types; never use Myers-Briggs or Enneagram types to pick careers. Do not suggest any of the EXCLUDED titles or near-duplicates. Return ONLY JSON {"ideas":[{"title","surprise","why"}]} where why is one sentence linking specific responsibilities to the role.`,
    `RESPONSIBILITIES (what they actually did):\n${did.map(d => `- ${d}`).join('\n')}\n\nINTERESTED IN: ${String(body.interests || 'not specified').slice(0, 300)}\nAVOID: ${String(body.avoid || 'nothing specified').slice(0, 300)}\nEXCLUDED (already known): ${exclude.join('; ') || 'none'}\nWHAT WE KNOW:\n${ctx.brain.slice(0, 1500) || 'nothing yet'}`,
    raw => {
      const list = (raw as { ideas?: unknown })?.ideas
      return Array.isArray(list) ? (list as { title: string; surprise: boolean; why: string }[]).filter(i => i?.title).slice(0, 8) : null
    },
    { tier: 'fast', responseSchema: IDEAS_SCHEMA, temperature: 0.8, maxOutputTokens: 2000, timeoutMs: 18_000, totalTimeoutMs: 22_000, maxAttempts: 2 },
  )
  if (!ideas.ok) return NextResponse.json({ error: ideas.error }, { status: 502 })

  // 2. Ground each in the official skills list
  const escos = await Promise.all(ideas.data.map(i => escoSkillsForRole(i.title).catch(() => null)))

  // 3. Score each against its real skills, with evidence
  const list = ideas.data.map((i, n) => `#${n} ${i.title}${i.surprise ? ' (surprise)' : ''}\n   Why suggested: ${i.why}${escos[n]?.essential.length ? `\n   OFFICIAL SKILLS (ESCO "${escos[n]!.occupation}"): ${escos[n]!.essential.slice(0, 15).join('; ')}` : ''}`).join('\n')
  const scored = await aiJson<Record<string, unknown>[]>(
    `${baseSystem(ctx.country)}\n\nScore each career against what this person actually did. overlap = % of the role's core skills (use the OFFICIAL SKILLS when given) their responsibilities already demonstrate; be calibrated (most land 30-75). matched = 2-4 pairs of {did: one of their responsibilities, skill: the role skill it proves}. gaps = 2-4 skills to build. months = realistic range like "3-6 months". firstStep = one concrete action for this week. searchTerms = 3 job-board search terms. dayToDay = one sentence on what the job is actually like. whyYou = one sentence, specific. Return ONLY JSON {"results":[...]} using each career's # as index.`,
    `CAREERS:\n${list}\n\nRESPONSIBILITIES:\n${did.map(d => `- ${d}`).join('\n')}`,
    raw => {
      const r = (raw as { results?: unknown })?.results
      return Array.isArray(r) ? (r as Record<string, unknown>[]) : null
    },
    { tier: 'fast', responseSchema: SCORE_SCHEMA, temperature: 0.3, maxOutputTokens: 6000, timeoutMs: 25_000, totalTimeoutMs: 30_000, maxAttempts: 2 },
  )
  if (!scored.ok) return NextResponse.json({ error: scored.error }, { status: 502 })

  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const arr = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : [])
  const candidates: DiscoveryCandidate[] = []
  for (const r of scored.data) {
    const n = Number(r.index)
    const idea = ideas.data[n]
    if (!idea || candidates.some(c => c.title === idea.title)) continue
    candidates.push({
      title: idea.title,
      occupation: escos[n]?.occupation,
      surprise: !!idea.surprise,
      whyYou: str(r.whyYou) || idea.why,
      matched: (Array.isArray(r.matched) ? r.matched : []).map(m => ({ did: str((m as Record<string, unknown>).did), skill: str((m as Record<string, unknown>).skill) })).filter(m => m.did && m.skill).slice(0, 4),
      gaps: arr(r.gaps).slice(0, 5),
      overlap: Math.max(0, Math.min(100, Math.round(Number(r.overlap) || 0))),
      months: str(r.months),
      typicalPay: (!ctx.country || ctx.country === 'UK') ? (() => { const rp = referencePayFor(idea.title); return rp ? describePay(rp) : undefined })() : undefined,
      difficulty: (['Low', 'Medium', 'High'].includes(str(r.difficulty)) ? str(r.difficulty) : 'Medium') as DiscoveryCandidate['difficulty'],
      firstStep: str(r.firstStep),
      searchTerms: arr(r.searchTerms).slice(0, 4),
      dayToDay: str(r.dayToDay),
    })
  }
  candidates.sort((a, b) => Number(b.surprise) - Number(a.surprise) || b.overlap - a.overlap)
  return NextResponse.json({ candidates, sources: escos.some(Boolean) ? ['Your responsibilities', 'Official skills lists (ESCO)'] : ['Your responsibilities'] })
}
