// Careers whose working personality is closest to a typical person of each 16-type personality.
// Two-way closeness (a role that needs lots of people contact suits an outgoing type better
// than a quiet one, and the other way round), not just "nothing clashes". Pure.
import { CAREERS, type Career } from '@/lib/assessment/careers'
import { careerDemand } from '@/lib/assessment/fit'
import type { TypeCode } from './characters'

const WORDS: Record<'E' | 'O' | 'A' | 'C', [string, string]> = {
  E: ['outgoing', 'happy working quietly'], O: ['full of ideas', 'practical'], A: ['people-focused', 'task-focused'], C: ['organised', 'flexible'],
}

export function careersForType(code: TypeCode, n = 8): { career: Career; score: number; why: string[] }[] {
  const person = { E: code[0] === 'E' ? 78 : 22, O: code[1] === 'N' ? 78 : 22, A: code[2] === 'F' ? 78 : 22, C: code[3] === 'J' ? 78 : 22 }
  const keys = Object.keys(person) as (keyof typeof person)[]
  return CAREERS.map(career => {
    const d = careerDemand(career)
    const gap = keys.reduce((s, k) => s + Math.abs(person[k] - d[k]), 0) / keys.length
    // the traits where the role leans the same way as the type, most strongly first
    const why = keys.filter(k => (person[k] > 50) === (d[k] > 50)).sort((a, b) => Math.abs(d[b] - 50) - Math.abs(d[a] - 50)).slice(0, 2).map(k => WORDS[k][person[k] > 50 ? 0 : 1])
    return { career, score: Math.max(0, Math.min(100, Math.round(100 - gap * 1.6))), why }
  }).sort((a, b) => b.score - a.score).slice(0, n)
}
