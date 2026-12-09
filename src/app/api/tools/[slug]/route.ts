import { NextRequest, NextResponse } from 'next/server'
import { referencePayBlock } from '@/lib/assessment/career-pay'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { TOOL_MAP } from '@/lib/tools/registry'
import { buildToolPrompts, demoResult, getUserContext, runTool } from '@/lib/tools/server'
import { countryCode, postingsForPrompt, salaryForPrompt, searchPostings } from '@/lib/live-jobs'
import { adzunaCountry, escoForPrompt, escoSkillsForRole, salaryHistogram } from '@/lib/grounding'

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

  // Grounding: live market data + official skills taxonomy, fetched in parallel
  const sources: string[] = []
  const what = String(inputs.target || inputs.next || inputs.role || '').trim()
  const placeHint = String(inputs.country || inputs.location || '')
  const country = placeHint ? countryCode(placeHint) : adzunaCountry(ctx.country)

  const [market, histogram, esco] = await Promise.all([
    tool.live && what
      ? searchPostings({ what, where: tool.live === 'salary' ? String(inputs.location || '').split(',')[0] || undefined : undefined, country, perPage: 50 })
      : Promise.resolve(null),
    tool.live === 'salary' && what ? salaryHistogram(what, country) : Promise.resolve(null),
    tool.skills && what ? escoSkillsForRole(what) : Promise.resolve(null),
  ])

  const liveParts: string[] = []
  if (market && market.postings.length) {
    liveParts.push(tool.live === 'postings' ? postingsForPrompt(market) : salaryForPrompt(market))
    sources.push(`${market.count.toLocaleString()} live job postings (Adzuna, ${market.country.toUpperCase()})`)
  }
  if (histogram) liveParts.push(histogram)
  if (esco && esco.essential.length) {
    liveParts.push(escoForPrompt(esco, what))
    sources.push(`Official skills for “${esco.occupation}” (ESCO)`)
  }
  // Published UK pay statistics for the roles named in the inputs (never AI-generated)
  const roleTexts = [what, ctx.role, ...Object.values(inputs).filter((v): v is string => typeof v === 'string' && v.length < 60)]
  const refPay = referencePayBlock(roleTexts, ctx.country || undefined)
  if (refPay) {
    liveParts.push(refPay)
    sources.push('UK pay statistics for the matching occupations (ONS, 2025)')
  }
  if (ctx.brain) sources.push('Your Youbility memory')

  const { system, user: userPrompt } = buildToolPrompts(tool, inputs, ctx, liveParts.join('\n\n') || undefined)
  // The prompt holds everything the user (or their record) told us: used to catch invented figures
  const res = await runTool(tool, system, userPrompt, userPrompt)
  if (!res.ok) {
    if (res.noKey) return NextResponse.json({ result: demoResult(tool) })
    return NextResponse.json({ error: res.error }, { status: 502 })
  }
  return NextResponse.json({ result: { ...res.data, sources: sources.length ? sources : undefined } })
}
