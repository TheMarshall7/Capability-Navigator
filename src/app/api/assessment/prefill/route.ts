import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { aiJson, contextBlock, getUserContext } from '@/lib/tools/server'
import { CV_PREFILL_IDS, QUESTIONS, type Answers } from '@/lib/assessment/questions'

export const maxDuration = 30

/**
 * Answers the background questions from the person's CV, so the assessment doesn't ask
 * "where did you work?" when we already know. Only returns answers the CV actually supports;
 * anything it can't tell stays unanswered and is still asked.
 */
export async function POST() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  const rl = rateLimit(`prefill:${user.id}`, 10, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: 'Too many requests this hour.' }, { status: 429 })
  const ctx = await getUserContext(supabase, user.id)
  if (!ctx.cvText) return NextResponse.json({ answers: {}, filled: [] })

  const single = (id: string) => QUESTIONS.find(q => q.id === id)!.options!.map(o => `"${o.id}" (${o.label})`).join(', ')
  const system = `You read a CV and fill in a career assessment for its owner. Use ONLY what the CV states or clearly implies; never invent facts or numbers. Use null for anything the CV doesn't support.
Return ONLY JSON with these keys:
- "d_titles": string, every job title held, comma separated
- "d_resp": string[], 6-10 short plain statements of what they actually did, each starting with a verb, no job titles or employer names, keep real numbers
- "d_years": one of ${single('d_years')}, total years of work
- "d_edu": one of ${single('d_edu')}, highest education
- "d_quals": string, certificates, licences or training (comma separated), or null
- "d_tools": string, software, tools or equipment they use (comma separated), or null
- "d_people": one of ${single('d_people')}, largest number of people they managed or coordinated; null if the CV doesn't say
- "d_proud": string, their single most impressive achievement in one sentence, keeping any numbers, or null
- "e_country": one of ${single('e_country')}, the country they live or work in now; null if unclear`

  const parse = (raw: unknown): Answers | null => {
    if (!raw || typeof raw !== 'object') return null
    const r = raw as Record<string, unknown>
    const out: Answers = {}
    for (const id of CV_PREFILL_IDS) {
      const q = QUESTIONS.find(x => x.id === id)!
      const v = r[id]
      if (v == null) continue
      if (q.type === 'single') { if (typeof v === 'string' && q.options!.some(o => o.id === v)) out[id] = v }
      else if (q.type === 'list') { if (Array.isArray(v)) { const items = v.map(String).map(s => s.trim()).filter(s => s.length > 4).slice(0, 12); if (items.length) out[id] = items } }
      else if (typeof v === 'string' && v.trim().length > 1) out[id] = v.trim().slice(0, 600)
    }
    return out
  }
  const prompt = contextBlock(ctx, ['role', 'cv'])
  let res = await aiJson<Answers>(system, prompt, parse, { tier: 'fast', temperature: 0.1, maxOutputTokens: 2000, timeoutMs: 12_000, totalTimeoutMs: 13_000, maxAttempts: 1 })
  // the fast model is sometimes overloaded: try the standard one before giving up
  if (!res.ok && !res.noKey) res = await aiJson<Answers>(system, prompt, parse, { temperature: 0.1, maxOutputTokens: 2000, timeoutMs: 14_000, totalTimeoutMs: 15_000, maxAttempts: 1 })

  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 502 })
  return NextResponse.json({ answers: res.data, filled: Object.keys(res.data) })
}
