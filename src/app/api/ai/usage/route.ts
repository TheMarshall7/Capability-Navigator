import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { getAiUsage } from '@/lib/ai-usage'

export const dynamic = 'force-dynamic'

/** Read-only AI call counts (no prompts or content), for the settings page. */
export async function GET() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
  return NextResponse.json(getAiUsage())
}
