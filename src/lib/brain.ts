import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { FACT_KINDS, MAX_FACTS, type BrainData, type BrainFact, type FactKind } from '@/lib/brain-types'
import { assessmentDigest, signalsDigest } from '@/lib/assessment/digest'
import type { SignalsRecord } from '@/lib/assessment/learning'
import type { AssessmentRecord } from '@/lib/assessment/report-types'

/**
 * The Youbility Brain: a running memory of each person, built from
 *  1. facts the AI learned from what they typed into tools (and they can edit), and
 *  2. a live digest of their activity: stories, applications, practice, check-ins.
 * It is injected into every AI prompt so answers get more personal over time.
 */

type Row<T> = { id: string; data: T; created_at: string }

async function items<T>(supabase: SupabaseClient, userId: string, kind: string, limit: number): Promise<Row<T>[]> {
  const { data, error } = await supabase
    .from('user_items')
    .select('id, data, created_at')
    .eq('user_id', userId)
    .eq('kind', kind)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) return []
  return (data ?? []) as Row<T>[]
}

export async function loadBrainRecord(supabase: SupabaseClient, userId: string): Promise<Row<BrainData> | null> {
  return (await items<BrainData>(supabase, userId, 'brain', 1))[0] ?? null
}

export interface BrainDigest {
  /** Text block for prompts ('' when nothing is known or memory is off) */
  block: string
  country?: string
  factCount: number
}

const clip = (s: unknown, n: number) => {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim()
  return t.length > n ? `${t.slice(0, n - 1)}…` : t
}

export async function loadBrainDigest(supabase: SupabaseClient, userId: string): Promise<BrainDigest> {
  const [brainRows, prefs, stories, apps, checkins, practice, feedback, assessment, signalRows] = await Promise.all([
    items<BrainData>(supabase, userId, 'brain', 1),
    items<{ country?: string }>(supabase, userId, 'prefs', 1),
    items<{ title: string; result: string; capability?: string }>(supabase, userId, 'story', 6),
    items<{ title: string; company: string; stage: string; notes?: string }>(supabase, userId, 'application', 40),
    items<{ confidence: number; energy: number; wins?: string; blockers?: string }>(supabase, userId, 'checkin', 2),
    items<{ capability: string; score: number; kind: string }>(supabase, userId, 'practice', 30),
    items<{ rating: number; tool: string; reasons?: string[]; comment?: string }>(supabase, userId, 'ai_feedback', 10),
    items<AssessmentRecord>(supabase, userId, 'assessment', 1),
    items<SignalsRecord>(supabase, userId, 'career-signals', 1),
  ])
  const brain = brainRows[0]?.data
  const country = prefs[0]?.data.country
  // The assessment is part of their profile, not learned memory, so it is used even when memory is off
  const sig = signalsDigest(signalRows[0]?.data.signals ?? [])
  const fromAssessment = [assessmentDigest(assessment[0]?.data), sig && `WHAT THEY'VE DONE WITH CAREERS:\n- ${sig}`].filter(Boolean).join('\n\n')
  if (brain?.enabled === false) return { block: fromAssessment, country, factCount: 0 }

  const parts: string[] = []
  if (fromAssessment) parts.push(fromAssessment)
  const facts = brain?.facts ?? []
  if (facts.length) {
    const sorted = [...facts].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.at.localeCompare(a.at))
    const byKind = new Map<FactKind, string[]>()
    for (const f of sorted.slice(0, 50)) byKind.set(f.kind, [...(byKind.get(f.kind) ?? []), `${f.pinned ? '★ ' : ''}${clip(f.text, 180)}`])
    for (const [kind, list] of Array.from(byKind.entries()))
      parts.push(`${FACT_KINDS[kind]?.label ?? kind}:\n${list.map(t => `- ${t}`).join('\n')}`)
  }

  if (stories.length)
    parts.push(`Saved STAR stories (real, user-approved evidence; prefer these over generic examples):\n${stories.map(s => `- ${clip(s.data.title, 60)}: ${clip(s.data.result, 140)}${s.data.capability ? ` [${s.data.capability}]` : ''}`).join('\n')}`)

  if (apps.length) {
    const counts: Record<string, number> = {}
    for (const a of apps) counts[a.data.stage] = (counts[a.data.stage] ?? 0) + 1
    const recent = apps.slice(0, 5).map(a => `${clip(a.data.title, 50)} at ${clip(a.data.company, 40)} (${a.data.stage})`)
    parts.push(`Job applications: ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', ')}. Recent: ${recent.join('; ')}.`)
  }

  if (practice.length) {
    const by: Record<string, number[]> = {}
    for (const p of practice) (by[p.data.capability] ??= []).push(p.data.score)
    const avg = Object.entries(by).map(([c, s]) => `${c} ${Math.round(s.reduce((a, b) => a + b, 0) / s.length)}/100`)
    parts.push(`Practice scores (average): ${avg.slice(0, 8).join(', ')}.`)
  }

  if (checkins[0]) {
    const c = checkins[0].data
    parts.push(`Latest weekly check-in: confidence ${c.confidence}/5, energy ${c.energy}/5.${c.blockers ? ` Blocker: ${clip(c.blockers, 160)}` : ''}${c.wins ? ` Win: ${clip(c.wins, 120)}` : ''}`)
  }

  if (brain?.useJournal) {
    const journal = await items<{ learned: string; capability?: string }>(supabase, userId, 'journal', 3)
    if (journal.length) parts.push(`Recent learning journal:\n${journal.map(j => `- ${clip(j.data.learned, 160)}`).join('\n')}`)
  }

  const disliked = feedback.filter(f => f.data.rating < 0 && (f.data.reasons?.length || f.data.comment))
  if (disliked.length)
    parts.push(`This person's feedback on earlier AI answers (adjust accordingly):\n${disliked.slice(0, 5).map(f => `- ${f.data.tool}: ${[...(f.data.reasons ?? []), f.data.comment].filter(Boolean).map(x => clip(x, 140)).join('; ')}`).join('\n')}`)

  if (!parts.length) return { block: '', country, factCount: 0 }
  const block = `WHAT YOUBILITY KNOWS ABOUT THIS PERSON (from their history in the app; facts they stated are reliable, use them to personalise, never contradict them, never invent beyond them):\n${parts.join('\n\n')}`
  return { block: block.slice(0, 5500), country, factCount: facts.length }
}

// ── Learning: merge newly stated facts into memory ───────────────────────────

const words = (t: string) => new Set(t.toLowerCase().replace(/[^a-z0-9£$%\s]/g, ' ').split(/\s+/).filter(w => w.length > 2))
function similar(a: string, b: string) {
  const A = words(a), B = words(b)
  if (!A.size || !B.size) return false
  let inter = 0
  A.forEach(w => { if (B.has(w)) inter++ })
  return inter / Math.min(A.size, B.size) >= 0.75
}

const KINDS = Object.keys(FACT_KINDS) as FactKind[]
const uid = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`)

export function mergeFacts(existing: BrainFact[], incoming: { text: string; kind: string }[], source: string): { facts: BrainFact[]; added: BrainFact[] } {
  const added: BrainFact[] = []
  const all = [...existing]
  for (const f of incoming) {
    const text = clip(f.text, 220)
    if (text.length < 8) continue
    if (all.some(e => similar(e.text, text))) continue
    const fact: BrainFact = { id: uid(), text, kind: KINDS.includes(f.kind as FactKind) ? (f.kind as FactKind) : 'context', source, at: new Date().toISOString() }
    all.push(fact)
    added.push(fact)
  }
  // Keep pinned facts, then the newest
  if (all.length > MAX_FACTS) {
    const pinned = all.filter(f => f.pinned)
    const rest = all.filter(f => !f.pinned).sort((a, b) => b.at.localeCompare(a.at)).slice(0, Math.max(0, MAX_FACTS - pinned.length))
    return { facts: [...pinned, ...rest], added }
  }
  return { facts: all, added }
}

export async function saveBrain(supabase: SupabaseClient, userId: string, record: Row<BrainData> | null, data: BrainData) {
  const payload = { ...data, updatedAt: new Date().toISOString() }
  if (record) {
    const { error } = await supabase.from('user_items').update({ data: payload, updated_at: payload.updatedAt }).eq('id', record.id).eq('user_id', userId)
    return !error
  }
  const { error } = await supabase.from('user_items').insert({ user_id: userId, kind: 'brain', data: payload })
  return !error
}

export const LEARN_SYSTEM = `You maintain a career-coaching app's memory of one person.
From the USER'S OWN WORDS below, extract durable facts about them that would help personalise future career advice.
Rules:
- Only facts the user explicitly stated about themselves. Never include advice, suggestions or anything the AI produced.
- Skip anything already in KNOWN FACTS (even if worded differently) and anything trivial or one-off.
- Each fact is one short third-person sentence, max 20 words, keeping exact numbers they gave (e.g. "Managed a team of 12 carers for 4 years").
- Never record health conditions, religion, ethnicity, sexuality, politics or other protected characteristics.
- kind is one of: achievement, skill, goal, value, preference, constraint, context.
- Return ONLY JSON: {"facts":[{"text":string,"kind":string}]} with at most 6 facts, or {"facts":[]} if nothing new.`
