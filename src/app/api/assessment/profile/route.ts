import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { getUserContext } from '@/lib/tools/server'
import { buildProfile } from '@/lib/assessment/engine'
import { loadModel } from '@/lib/assessment/model-server'
import type { Answers } from '@/lib/assessment/questions'

export const maxDuration = 60

/** Step 1 of the report: capability, working-style and motivation profile. */
export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  if (!process.env.GEMINI_API_KEY) return NextResponse.json({ error: 'AI is not configured.' }, { status: 503 })
  const rl = rateLimit(`ycda-profile:${user.id}`, 8, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: 'You’ve generated a lot of reports this hour. Try again later.' }, { status: 429 })
  let answers: Answers
  try { answers = ((await req.json()) as { answers: Answers }).answers || {} } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  const [ctx] = await Promise.all([getUserContext(supabase, user.id), loadModel(supabase)])
  const res = await buildProfile(answers, ctx)
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 502 })
  return NextResponse.json({ profile: res.profile })
}
