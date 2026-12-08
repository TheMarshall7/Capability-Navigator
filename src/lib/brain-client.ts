'use client'
import type { BrainFact } from '@/lib/brain-types'
import type { ToolField } from '@/lib/tools/types'

/** Ask the Brain to learn from what the user typed. Never throws. */
export async function learnFromText(source: string, text: string): Promise<BrainFact[]> {
  if (text.trim().length < 25) return []
  try {
    const res = await fetch('/api/brain/learn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source, text }),
    })
    if (!res.ok) return []
    const json = (await res.json()) as { added?: BrainFact[] }
    return json.added ?? []
  } catch {
    return []
  }
}

/** The user's own words from a tool form, labelled, for the Brain to learn from. */
export function inputsToText(fields: ToolField[], inputs: Record<string, unknown>): string {
  return fields
    .map(f => {
      const v = inputs[f.name]
      if (v == null || v === '') return null
      if (f.type === 'ratedList' && Array.isArray(v))
        return `${f.label}: ${(v as { label: string; score: number }[]).map(r => `${r.label} (${r.score > 0 ? 'energising' : r.score < 0 ? 'draining' : 'neutral'})`).join(', ')}`
      if (Array.isArray(v)) return v.length ? `${f.label}: ${v.join(', ')}` : null
      return `${f.label}: ${String(v)}`
    })
    .filter(Boolean)
    .join('\n')
}
