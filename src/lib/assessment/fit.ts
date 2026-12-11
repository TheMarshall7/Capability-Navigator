// Person-to-career fit beyond skills: interests (Holland), personality and motivation.
// Deterministic and explainable: every number comes from the person's answers and the
// career's profile in careers*.ts, never from the AI. Pure: safe on client and server.
//
// How each part works
// - Interest congruence: Holland hexagon (R-I-A-S-E-C). Same letter = full match, next
//   to it = 0.6, two steps = 0.25, opposite = 0. Each of the career's letters takes its
//   best match among the person's top three (1st counts most).
// - Personality fit: each career gets an expected profile on five traits, derived from
//   what it needs (capabilities, working style, interests). The person's profile blends
//   the Big Five and the 16-type personality. Too little of a trait the role leans on costs
//   more than too much; outgoing/structured mismatches cost in both directions.
// - Motivation fit: their ranked values, what they want more and less of, and (lightly)
//   their Enneagram motivation, each mapped to features of the career.

import type { Career } from './careers'
import { HOLLAND, type Interest } from './questions'
import { B5_NORMS, ENNEAGRAM_TYPES, typeConfidence, type PersonalityResults } from './personality'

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
const P5_NAMES: Record<P5, string> = { E: 'outgoing', O: 'open to ideas', C: 'organised', A: 'people-focused', S: 'steady under pressure' }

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

/** The person on the same five traits, 0-100 with 50 = typical. Null when there is no personality data. */
export function personProfile(p: PersonalityResults | null | undefined): Partial<Record<P5, number>> | null {
  if (!p) return null
  // weighted by how much each test was answered: the Big Five counts 1, the type 0.3-1.5
  const out: Partial<Record<P5, [number, number][]>> = {}
  const add = (k: P5, v: number, w = 1) => (out[k] ??= []).push([v, w])
  for (const t of p.bigFive ?? []) {
    const rel = 50 + ((t.mean - B5_NORMS[t.trait]) / 2) * 50 // ±2 scale points ≈ full range
    if (t.trait === 'E') add('E', rel)
    if (t.trait === 'O') add('O', rel)
    if (t.trait === 'C') add('C', rel)
    if (t.trait === 'A') add('A', rel)
    if (t.trait === 'N') add('S', 100 - rel)
  }
  if (p.type) {
    const w = typeConfidence(p.type)
    add('E', p.type.percents.EI.E, w)
    add('O', p.type.percents.NS.N, w)
    add('A', p.type.percents.FT.F, w)
    add('C', p.type.percents.JP.J, w)
  }
  const keys = Object.keys(out) as P5[]
  if (!keys.length) return null
  return Object.fromEntries(keys.map(k => [k, clamp(out[k]!.reduce((x, [v, w]) => x + v * w, 0) / out[k]!.reduce((x, [, w]) => x + w, 0))]))
}

const TWO_WAY: P5[] = ['E', 'C'] // too much of these can also be a poor fit

/** 0-100 personality fit, plus the traits that fit best and the biggest stretch. */
export function personalityFit(person: Partial<Record<P5, number>> | null, c: Career): { score: number; good: string[]; stretch: string[] } | null {
  if (!person) return null
  const demand = careerDemand(c)
  let num = 0, den = 0
  const scored: { k: P5; fit: number; weight: number }[] = []
  for (const k of Object.keys(person) as P5[]) {
    const have = person[k]!, need = demand[k]
    const gap = need - have
    const fit = gap > 0 ? 100 - gap * 1.6 : 100 - (TWO_WAY.includes(k) ? -gap * 0.8 : -gap * 0.2)
    const weight = Math.abs(need - 50) + 15 // traits the role leans on hard matter most
    num += clamp(fit) * weight; den += weight
    scored.push({ k, fit: clamp(fit), weight })
  }
  const byImpact = scored.sort((a, b) => b.weight - a.weight)
  return {
    score: clamp(num / den),
    // only name a trait as a good fit when the person actually has it (not just when both are low)
    good: byImpact.filter(s => s.fit >= 85 && (person[s.k] ?? 0) >= 55).slice(0, 2).map(s => P5_NAMES[s.k]),
    stretch: byImpact.filter(s => s.fit < 60).slice(0, 2).map(s => P5_NAMES[s.k]),
  }
}

// ── Motivation: values, more/less, Enneagram ───────────────────────────────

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
/** Enneagram motivations as career features, 0..1. Light weight: little research behind it. */
const ENNEAGRAM_OFFER: Record<number, (c: Career) => number> = {
  1: c => c.needs.ex / 100,
  2: c => (c.interests.includes('help') ? 0.9 : 0.3),
  3: c => unit(c.needs.le / 100 * 0.5 + (c.interests.includes('lead') ? 0.5 : 0.1)),
  4: c => Math.max(c.needs.cr / 100, c.interests.includes('create') ? 0.9 : 0),
  5: c => unit(c.needs.an / 100 * 0.6 + (1 - c.style.team) / 2 * 0.4),
  6: c => unit((1 - c.style.change) / 2 * 0.6 + (c.regulated ? 0.4 : 0.15)),
  7: c => unit((1 + c.style.change) / 4 + (1 + c.style.flexible) / 4),
  8: c => c.needs.le / 100,
  9: c => unit((1 + c.style.team) / 2 * 0.5 + (c.interests.includes('lead') ? 0.1 : 0.5)),
}

export interface MotivationInput { values: string[]; more: string[]; less: string[]; enneagram?: number | null; /** 0-1: how much the Enneagram result is trusted */ enneagramWeight?: number }

/** 0-100 motivation fit with a short reason, or null when nothing is known. */
export function motivationFit(m: MotivationInput, c: Career): { score: number; good: string[]; poor: string[] } | null {
  const parts: { w: number; v: number; label: string }[] = []
  m.values.slice(0, 3).forEach((v, i) => { const f = VALUE_OFFER[v]; if (f) parts.push({ w: [1, 0.75, 0.55][i], v: unit(f(c)), label: v.toLowerCase() }) })
  m.more.forEach(v => { const f = MORE_OFFER[v]; if (f) parts.push({ w: 0.45, v: unit(f(c)), label: `more ${v.toLowerCase()}` }) })
  m.less.forEach(v => { const f = LESS_HAS[v]; if (f) parts.push({ w: 0.5, v: 1 - unit(f(c)), label: `less ${v.toLowerCase()}` }) })
  if (m.enneagram && ENNEAGRAM_OFFER[m.enneagram]) parts.push({ w: 0.3 * (m.enneagramWeight ?? 1), v: unit(ENNEAGRAM_OFFER[m.enneagram](c)), label: `what drives a Type ${m.enneagram} (${ENNEAGRAM_TYPES[m.enneagram].core})` })
  if (!parts.length) return null
  const raw = parts.reduce((s, p) => s + p.w * p.v, 0) / parts.reduce((s, p) => s + p.w, 0)
  const sorted = [...parts].sort((a, b) => b.w * b.v - a.w * a.v)
  return {
    score: clamp(15 + raw * 85), // nothing on offer still isn't zero: values can be met outside work
    good: sorted.filter(p => p.v >= 0.7).slice(0, 2).map(p => p.label),
    poor: sorted.filter(p => p.v < 0.35).sort((a, b) => b.w - a.w).slice(0, 2).map(p => p.label),
  }
}
