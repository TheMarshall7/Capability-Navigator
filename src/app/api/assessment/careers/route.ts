import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { getUserContext } from '@/lib/tools/server'
import { buildCareers } from '@/lib/assessment/engine'
import type { Answers } from '@/lib/assessment/questions'
import type { DimResult } from '@/lib/assessment/scoring'

export const maxDuration = 60

/** Step 2 of the report: 3-5 career recommendations with gaps and a 30/60/90 plan. */
export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  if (!process.env.GEMINI_API_KEY) return NextResponse.json({ error: 'AI is not configured.' }, { status: 503 })
  const rl = rateLimit(`ycda-careers:${user.id}`, 8, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: 'You’ve generated a lot of reports this hour. Try again later.' }, { status: 429 })
  let body: { answers: Answers; dims: DimResult[]; capabilities: string[] }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  if (!Array.isArray(body.dims) || body.dims.length !== 6) return NextResponse.json({ error: 'Profile missing.' }, { status: 400 })
  const ctx = await getUserContext(supabase, user.id)
  const res = await buildCareers(body.answers || {}, body.dims, (body.capabilities || []).slice(0, 15).map(String), ctx)
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 502 })
  return NextResponse.json({ careers: res.careers })
}
