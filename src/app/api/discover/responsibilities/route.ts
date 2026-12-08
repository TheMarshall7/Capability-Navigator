import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { aiJson, contextBlock, getUserContext } from '@/lib/tools/server'

export const maxDuration = 30

/** Rewrites the user's history as plain "what I actually did" statements, free of job titles. */
export async function POST() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  const rl = rateLimit(`resp:${user.id}`, 15, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: 'Too many requests this hour.' }, { status: 429 })
  const ctx = await getUserContext(supabase, user.id)
  if (!ctx.cvText && !ctx.capabilities.length && !ctx.brain) return NextResponse.json({ items: [] })

  const res = await aiJson<string[]>(
    `List what this person ACTUALLY DID at work and in life as 8-12 short plain statements starting with a verb (e.g. "Planned weekly rotas for 22 people"). No job titles, no employer names, no skills jargon. Keep any real numbers they gave; never invent any. Return ONLY JSON {"items": string[]}.`,
    contextBlock(ctx, ['role', 'profile', 'cv']),
    raw => {
      const items = (raw as { items?: unknown })?.items
      return Array.isArray(items) ? items.map(String).filter(s => s.length > 4).slice(0, 12) : null
    },
    { tier: 'fast', temperature: 0.2, maxOutputTokens: 1500, timeoutMs: 20_000, totalTimeoutMs: 27_000, maxAttempts: 2 },
  )
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 502 })
  return NextResponse.json({ items: res.data })
}
