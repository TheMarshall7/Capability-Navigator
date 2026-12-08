import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { generateReport, reportStatus } from '@/lib/match/engine'

export const maxDuration = 60

/** Current explained match report, and whether the user's info has changed since. */
export async function GET() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  return NextResponse.json(await reportStatus(supabase, user.id))
}

/** Re-score and re-rank every pathway with evidence. */
export async function POST() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  if (!process.env.GEMINI_API_KEY) return NextResponse.json({ error: 'AI is not configured.' }, { status: 503 })
  const rl = rateLimit(`match:${user.id}`, 12, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: 'You’ve refreshed your matches a lot this hour. Try again later.' }, { status: 429 })
  const res = await generateReport(supabase, user.id)
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 502 })
  return NextResponse.json({ report: res.report, stale: false })
}
