import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { TOOL_MAP } from '@/lib/tools/registry'
import { aiJson, buildToolPrompts, demoResult, getUserContext, sanitizeResult } from '@/lib/tools/server'
import { countryCode, postingsForPrompt, salaryForPrompt, searchPostings } from '@/lib/live-jobs'

export const maxDuration = 60

// 40 tool runs per user per hour
const LIMIT = 40
const WINDOW = 60 * 60 * 1000

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const tool = TOOL_MAP[params.slug]
  if (!tool) return NextResponse.json({ error: 'Unknown tool' }, { status: 404 })

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in to use this tool.' }, { status: 401 })

  const rl = rateLimit(`tool:${user.id}`, LIMIT, WINDOW)
  if (!rl.allowed) {
    return NextResponse.json({ error: `You’ve used a lot of tools this hour. Try again in ${Math.ceil(rl.retryAfter / 60)} minutes.` }, { status: 429 })
  }

  let inputs: Record<string, unknown> = {}
  try {
    inputs = ((await req.json()) as { inputs?: Record<string, unknown> }).inputs || {}
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }
  for (const f of tool.fields) {
    const v = inputs[f.name]
    const empty = v == null || v === '' || (Array.isArray(v) && v.length === 0)
    if (f.required && empty) return NextResponse.json({ error: `Please fill in “${f.label}”.` }, { status: 400 })
  }

  const ctx = await getUserContext(supabase, user.id)

  // Optional live market data
  let live: string | undefined
  const sources: string[] = []
  const what = String(inputs.target || inputs.role || '').trim()
  if (tool.live && what) {
    const country = countryCode(String(inputs.country || inputs.location || ''))
    const where = tool.live === 'salary' ? String(inputs.location || '').split(',')[0] : undefined
    const search = await searchPostings({ what, where, country, perPage: 50 })
    if (search && search.postings.length) {
      live = tool.live === 'postings' ? postingsForPrompt(search) : salaryForPrompt(search)
      sources.push(`${search.count.toLocaleString()} live job postings (Adzuna, ${search.country.toUpperCase()})`)
    }
  }

  const { system, user: userPrompt } = buildToolPrompts(tool, inputs, ctx, live)
  const res = await aiJson(system, userPrompt, sanitizeResult)
  if (!res.ok) {
    if (res.noKey) return NextResponse.json({ result: demoResult(tool) })
    return NextResponse.json({ error: res.error }, { status: 502 })
  }
  return NextResponse.json({ result: { ...res.data, sources: sources.length ? sources : undefined } })
}
