// Person-to-career fit beyond skills: interests (Holland) and motivation.
// Deterministic and explainable: every number comes from the person's answers and the
// career's profile in careers*.ts, never from the AI. Pure: safe on client and server.
//
// How each part works
// - Interest congruence: Holland hexagon (R-I-A-S-E-C). Same letter = full match, next
//   to it = 0.6, two steps = 0.25, opposite = 0. Each of the career's letters takes its
//   best match among the person's top three (1st counts most).
// - Motivation fit: their ranked values and what they want more and less of, each mapped
//   to features of the career.
//
// Personality tests (Big Five, four-letter type, Enneagram) are NOT used here or anywhere
// else in matching. The career "demand" profile below is kept only for the archived
// personality pages.

import type { Career } from './careers'
import { HOLLAND, type Interest } from './questions'

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))
const unit = (n: number) => Math.max(0, Math.min(1, n))

// ── Interests ───────────────────────────────────────────────────────────────

const HEX = ['R', 'I', 'A', 'S', 'E', 'C']
const SIMILARITY = [1, 0.6, 0.25, 0]
function letterSim(a: string, b: string): number {
  const d = Math.abs(HEX.indexOf(a) - HEX.indexOf(b))
  return SIMILARITY[Math.min(d, 6 - d)]
}

/** 0-100: how well the career's Holland letters sit with the person's top three. */
export function hollandCongruence(personCode: string, careerInterests: Interest[]): number {
  const person = personCode.split('').slice(0, 3)
  const career = careerInterests.slice(0, 3).map(i => HOLLAND[i].letter as string)
  if (!person.length || !career.length) return 50
  const pw = [1, 0.85, 0.7]
  const cw = [1, 0.6, 0.4]
  let num = 0, den = 0
  career.forEach((c, j) => {
    const best = Math.max(...person.map((p, i) => letterSim(p, c) * pw[i]))
    num += best * cw[j]; den += cw[j]
  })
  return clamp((num / den) * 100)
}

// ── Personality ─────────────────────────────────────────────────────────────

type P5 = 'E' | 'O' | 'C' | 'A' | 'S' // S = steadiness under pressure (low emotional sensitivity)

/** What the career leans on, 0-100 per trait, from its existing profile. */
/** A career's expected working personality, 0-100 per trait (E, O, C, A, S). */
export function careerDemand(c: Career): Record<P5, number> {
  const own = ownDemand(c)
  const ws = c.onet?.workStyles
  if (!ws || ws.length !== 5) return own
  // blend with O*NET's work-style ratings for the matched occupation (real job data)
  const keys: P5[] = ['E', 'O', 'C', 'A', 'S']
  return Object.fromEntries(keys.map((k, i) => [k, clamp(own[k] * 0.5 + ws[i] * 0.5)])) as Record<P5, number>
}

function ownDemand(c: Career): Record<P5, number> {
  const axis = (v: number) => 50 + 50 * v // -1..1 → 0..100
  const has = (i: Interest) => (c.ownInterests ?? c.interests).includes(i)
  return {
    E: clamp(c.needs.so * 0.45 + axis(c.style.team) * 0.35 + (has('lead') ? 75 : 45) * 0.2),
    O: clamp(c.needs.cr * 0.5 + axis(c.style.abstract) * 0.35 + (has('create') || has('analyse') ? 70 : 45) * 0.15),
    C: clamp(c.needs.ex * 0.55 + axis(-c.style.flexible) * 0.3 + (has('organise') ? 75 : 50) * 0.15),
    A: clamp(c.needs.so * 0.4 + (has('help') ? 80 : has('lead') ? 45 : 55) * 0.6),
    S: clamp(c.needs.ad * 0.5 + axis(c.style.change) * 0.5),
  }
}

// ── Motivation: values and what they want more and less of ───────────────────────────────

const remoteScore = (c: Career) => (c.remote === 'high' ? 1 : c.remote === 'some' ? 0.6 : 0.25)

/** How much the career offers each value, 0..1. */
const VALUE_OFFER: Record<string, (c: Career) => number> = {
  'Creativity': c => Math.max(c.needs.cr / 100, c.interests.includes('create') ? 0.9 : 0),
  'Financial security': c => (c.regulated ? 0.8 : 0.5) + (c.style.change < 0 ? 0.1 : 0),
  'Independence': c => unit((1 - c.style.team) / 2 * 0.6 + remoteScore(c) * 0.4),
  'Recognition': c => unit(c.needs.le / 100 * 0.6 + (c.interests.includes('lead') ? 0.4 : 0.1)),
  'Making a difference': c => (c.interests[0] === 'help' ? 1 : c.interests.includes('help') ? 0.75 : 0.3),
  'Stability': c => unit((1 - c.style.change) / 2 * 0.7 + (c.regulated ? 0.3 : 0.15)),
  'Learning and growth': c => unit(c.needs.ad / 100 * 0.6 + (1 + c.style.abstract) / 2 * 0.4),
  'Work-life balance': c => unit(remoteScore(c) * 0.7 + (1 - c.style.change) / 2 * 0.3),
  'Variety': c => unit((1 + c.style.change) / 4 + (1 + c.style.flexible) / 4),
  'Leading others': c => unit(c.needs.le / 100),
}
const MORE_OFFER: Record<string, (c: Career) => number> = {
  'Contact with people': c => c.needs.so / 100,
  'Creative work': c => c.needs.cr / 100,
  'Problem solving': c => c.needs.an / 100,
  'Responsibility': c => c.needs.le / 100,
  'Flexibility': c => unit((1 + c.style.flexible) / 2 * 0.6 + remoteScore(c) * 0.4),
  'Learning': c => c.needs.ad / 100,
  'Being active or outdoors': c => (c.interests.includes('build') && c.remote === 'low' ? 0.9 : c.remote === 'low' ? 0.5 : 0.15),
  'Purpose': c => (c.interests.includes('help') ? 0.9 : 0.35),
  'Quiet focus time': c => unit((1 - c.style.team) / 2),
}
/** How much of each unwanted thing the career has, 0..1. */
const LESS_HAS: Record<string, (c: Career) => number> = {
  'Repetitive tasks': c => unit((1 - c.style.change) / 2 * 0.5 + (1 - c.style.flexible) / 2 * 0.5),
  'Sales targets': c => (c.industry === 'Sales' ? 1 : c.interests[0] === 'lead' ? 0.6 : 0.1),
  'Conflict': c => unit(c.needs.le / 100 * 0.5 + (c.interests.includes('lead') ? 0.3 : 0)),
  'Screen time': c => (c.remote === 'high' ? 0.9 : c.remote === 'some' ? 0.6 : 0.2),
  'Physical strain': c => (c.interests[0] === 'build' && c.remote === 'low' ? 0.85 : 0.15),
  'Customer complaints': c => (/customer|retail|hospitality/i.test(c.industry) ? 0.85 : c.interests[0] === 'help' ? 0.35 : 0.15),
}
export interface MotivationInput { values: string[]; more: string[]; less: string[]; /** unused: personality is never part of matching */ enneagram?: null; enneagramWeight?: number }

/** 0-100 motivation fit with a short reason, or null when nothing is known. */
export function motivationFit(m: MotivationInput, c: Career): { score: number; good: string[]; poor: string[] } | null {
  const parts: { w: number; v: number; label: string }[] = []
  m.values.slice(0, 3).forEach((v, i) => { const f = VALUE_OFFER[v]; if (f) parts.push({ w: [1, 0.75, 0.55][i], v: unit(f(c)), label: v.toLowerCase() }) })
  m.more.forEach(v => { const f = MORE_OFFER[v]; if (f) parts.push({ w: 0.45, v: unit(f(c)), label: `more ${v.toLowerCase()}` }) })
  m.less.forEach(v => { const f = LESS_HAS[v]; if (f) parts.push({ w: 0.5, v: 1 - unit(f(c)), label: `less ${v.toLowerCase()}` }) })
  if (!parts.length) return null
  const raw = parts.reduce((s, p) => s + p.w * p.v, 0) / parts.reduce((s, p) => s + p.w, 0)
  const sorted = [...parts].sort((a, b) => b.w * b.v - a.w * a.v)
  return {
    score: clamp(15 + raw * 85), // nothing on offer still isn't zero: values can be met outside work
    good: sorted.filter(p => p.v >= 0.7).slice(0, 2).map(p => p.label),
    poor: sorted.filter(p => p.v < 0.35).sort((a, b) => b.w - a.w).slice(0, 2).map(p => p.label),
  }
}
