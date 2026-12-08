import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { aiJson } from '@/lib/tools/server'
import { LEARN_SYSTEM, loadBrainRecord, mergeFacts, saveBrain } from '@/lib/brain'
import type { BrainData } from '@/lib/brain-types'

export const maxDuration = 30

/**
 * Learns durable facts from what the user typed (tool inputs, check-ins) and
 * merges them into their Youbility Brain. Called fire-and-forget by the client
 * after a successful AI run, so it never slows the main answer down.
 */
export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ added: [] }, { status: 401 })
  const rl = rateLimit(`brain-learn:${user.id}`, 40, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ added: [] })

  let body: { source?: string; text?: string }
  try { body = await req.json() } catch { return NextResponse.json({ added: [] }, { status: 400 }) }
  const source = String(body.source || 'Youbility').slice(0, 60)
  const text = String(body.text || '').trim().slice(0, 6000)
  if (text.length < 25) return NextResponse.json({ added: [] })

  const record = await loadBrainRecord(supabase, user.id)
  const data: BrainData = record?.data ?? { facts: [] }
  if (data.enabled === false) return NextResponse.json({ added: [], disabled: true })

  const known = data.facts.map(f => `- ${f.text}`).join('\n') || '(none yet)'
  const res = await aiJson<{ text: string; kind: string }[]>(
    LEARN_SYSTEM,
    `KNOWN FACTS:\n${known}\n\nUSER'S OWN WORDS (from ${source}):\n${text}`,
    raw => {
      const facts = (raw as { facts?: unknown })?.facts
      return Array.isArray(facts) ? facts.filter(f => f && typeof f === 'object' && typeof (f as { text?: unknown }).text === 'string') as { text: string; kind: string }[] : null
    },
    { tier: 'fast', temperature: 0.1, thinkingBudget: 0, maxOutputTokens: 800, timeoutMs: 15_000, totalTimeoutMs: 25_000, maxAttempts: 2 },
  )
  if (!res.ok || !res.data.length) return NextResponse.json({ added: [] })

  const { facts, added } = mergeFacts(data.facts, res.data.slice(0, 6), source)
  if (!added.length) return NextResponse.json({ added: [] })
  const ok = await saveBrain(supabase, user.id, record, { ...data, facts })
  return NextResponse.json({ added: ok ? added : [] })
}
