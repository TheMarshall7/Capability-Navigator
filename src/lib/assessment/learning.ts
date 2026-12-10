// How Youbility's matching learns. Pure functions: safe on client and server.
//
// 1. Signals: what each person does with a career (opens it, saves it, says "not for me",
//    applies, gets an interview or offer, makes the move and is happy or not). Stored per
//    person in user_items (kind "career-signals").
// 2. Personal learning: their own signals move careers up or down for them straight away.
//    A "not for me" removes that career and lowers similar ones, in the way their reason
//    says (too much selling lowers sales-led roles; too long to retrain lowers long routes).
// 3. Shared learning: a scheduled job (api/cron/learn) pools everyone's signals and fits the
//    six match weights to what actually led to applications, offers and happy moves, then
//    pools Big Five answers into Youbility's own averages. Both are shrunk towards the
//    starting values until there is plenty of data, so a few odd results can't swing them.

import type { Career } from './careers'
import { MATCH_FACTORS, MATCH_WEIGHTS, type MatchFactor } from './scoring'
import type { Trait } from './personality'

// ── Signals ─────────────────────────────────────────────────────────────────

export type SignalKind = 'view' | 'save' | 'dismiss' | 'apply' | 'interview' | 'offer' | 'hired' | 'happy' | 'unhappy'
export type DismissReason = 'selling' | 'pay' | 'retrain' | 'work' | 'environment' | 'people' | 'other'

export const DISMISS_REASONS: { id: DismissReason; label: string }[] = [
  { id: 'work', label: 'Not interested in the work' },
  { id: 'pay', label: 'Pay is too low' },
  { id: 'retrain', label: 'Too long to retrain' },
  { id: 'selling', label: 'Too much selling or targets' },
  { id: 'people', label: 'Too much (or too little) contact with people' },
  { id: 'environment', label: 'Wrong kind of workplace' },
  { id: 'other', label: 'Something else' },
]

export interface CareerSignal {
  careerId: string
  title: string
  kind: SignalKind
  reason?: DismissReason
  at: string
}
export interface SignalsRecord { signals: CareerSignal[] }

/** How strongly each action says "this suits me" (+) or "it doesn't" (−). Views are only interest, not fit. */
export const SIGNAL_VALUE: Record<SignalKind, number> = {
  view: 0, save: 1, apply: 1.5, interview: 2, offer: 2.5, hired: 3, happy: 3, unhappy: -2, dismiss: -1.5,
}

/** The latest signal of each kind per career, newest first, capped so the record stays small. */
export function addSignal(rec: SignalsRecord | undefined, s: CareerSignal): SignalsRecord {
  const rest = (rec?.signals ?? []).filter(x => !(x.careerId === s.careerId && x.kind === s.kind))
  // saving a career undoes an earlier "not for me", and the other way round
  const cleared = s.kind === 'save' ? rest.filter(x => !(x.careerId === s.careerId && x.kind === 'dismiss'))
    : s.kind === 'dismiss' ? rest.filter(x => !(x.careerId === s.careerId && x.kind === 'save')) : rest
  return { signals: [s, ...cleared].slice(0, 400) }
}

export const dismissedIds = (signals: CareerSignal[]) => new Set(signals.filter(s => s.kind === 'dismiss').map(s => s.careerId))

// ── Personal learning ───────────────────────────────────────────────────────

const LONG = (c: Career) => c.months[0]
const sellingLed = (c: Career) => c.industry === 'Sales' || (c.interests[0] === 'lead' && /sales|marketing|business/i.test(c.industry))

export interface Adjustment { delta: number; why: string[] }

/**
 * Points to add to (or take from) a career's match for this person, from their own signals.
 * Capped at ±15 so their earlier answers still count. The career they acted on itself is
 * handled by the caller (hidden when dismissed).
 */
export function personalAdjust(signals: CareerSignal[], careersById: Map<string, Career>, c: Career): Adjustment {
  let delta = 0
  const why: string[] = []
  for (const s of signals) {
    if (s.careerId === c.id) continue
    const other = careersById.get(s.careerId)
    if (!other) continue
    const value = SIGNAL_VALUE[s.kind]
    if (!value) continue
    const sameIndustry = other.industry === c.industry
    const samePrimary = other.interests[0] === c.interests[0]
    if (s.kind === 'dismiss') {
      const r = s.reason
      if (r === 'selling' && sellingLed(c)) { delta -= 8; why.push('you said selling roles aren’t for you') }
      else if (r === 'retrain' && LONG(c) >= LONG(other)) { delta -= 4; why.push(`you said ${other.title} takes too long to retrain for`) }
      else if (r === 'work' && samePrimary) { delta -= 4; why.push(`similar work to ${other.title}, which you said isn’t for you`) }
      else if (r === 'people' && Math.abs(c.needs.so - other.needs.so) < 12) { delta -= 3; why.push(`similar people contact to ${other.title}`) }
      else if (r === 'environment' && sameIndustry && c.remote === other.remote) { delta -= 4; why.push(`a similar workplace to ${other.title}`) }
      else if (sameIndustry && samePrimary) { delta -= 3; why.push(`close to ${other.title}, which you said isn’t for you`) }
    } else if (value > 0 && (sameIndustry || samePrimary)) {
      const step = Math.min(4, value * 1.5) * (sameIndustry && samePrimary ? 1 : 0.5)
      delta += step
      if (step >= 2) why.push(`like ${other.title}, which you ${s.kind === 'save' ? 'saved' : s.kind === 'apply' ? 'applied for' : 'are progressing with'}`)
    }
  }
  delta = Math.max(-15, Math.min(15, Math.round(delta)))
  return { delta, why: Array.from(new Set(why)).slice(0, 2) }
}

// ── Shared learning: match weights ──────────────────────────────────────────

export interface Sample { factors: Record<MatchFactor, number>; value: number }

/**
 * Fit the six weights to real outcomes. Each sample is a career someone acted on, with its
 * factor scores for them and how well it went (SIGNAL_VALUE). A small logistic regression
 * (positive outcomes vs dismissals and unhappy moves), with weights kept positive, each
 * between 5% and 40%, and shrunk towards the starting weights by n / (n + 300).
 */
export function learnWeights(samples: Sample[]): { weights: Record<MatchFactor, number>; n: number; trust: number } | null {
  const data = samples.filter(s => s.value !== 0)
  const pos = data.filter(s => s.value > 0).length, neg = data.length - pos
  if (data.length < 40 || pos < 10 || neg < 10) return null
  const prior = Object.fromEntries(MATCH_FACTORS.map(f => [f, MATCH_WEIGHTS[f].weight])) as Record<MatchFactor, number>
  const w = { ...prior }
  let b = 0
  const x = (s: Sample, f: MatchFactor) => ((s.factors[f] ?? 50) - 50) / 50
  for (let epoch = 0; epoch < 400; epoch++) {
    const grad = Object.fromEntries(MATCH_FACTORS.map(f => [f, 0])) as Record<MatchFactor, number>
    let gb = 0
    for (const s of data) {
      const y = s.value > 0 ? 1 : 0
      const strength = Math.min(3, Math.abs(s.value))
      const z = b + MATCH_FACTORS.reduce((t, f) => t + w[f] * 6 * x(s, f), 0)
      const p = 1 / (1 + Math.exp(-z))
      const e = (p - y) * strength
      for (const f of MATCH_FACTORS) grad[f] += e * 6 * x(s, f)
      gb += e
    }
    for (const f of MATCH_FACTORS) w[f] = Math.max(0.01, w[f] - (0.05 * grad[f]) / data.length - 0.002 * (w[f] - prior[f]))
    b -= (0.05 * gb) / data.length
  }
  const total = MATCH_FACTORS.reduce((t, f) => t + w[f], 0)
  const trust = data.length / (data.length + 300)
  const out = Object.fromEntries(MATCH_FACTORS.map(f => [f, Math.max(0.05, Math.min(0.4, prior[f] * (1 - trust) + (w[f] / total) * trust))])) as Record<MatchFactor, number>
  const sum = MATCH_FACTORS.reduce((t, f) => t + out[f], 0)
  for (const f of MATCH_FACTORS) out[f] = Math.round((out[f] / sum) * 1000) / 1000
  return { weights: out, n: data.length, trust: Math.round(trust * 100) / 100 }
}

// ── Shared learning: Youbility's own Big Five averages ──────────────────────

/** Average item score per trait across people, shrunk towards the published averages until 500+ people. */
export function learnNorms(perPerson: Partial<Record<Trait, number>>[], published: Record<Trait, number>): { norms: Record<Trait, number>; n: number } | null {
  if (perPerson.length < 100) return null
  const out = { ...published }
  for (const t of Object.keys(published) as Trait[]) {
    const vals = perPerson.map(p => p[t]).filter((v): v is number => typeof v === 'number')
    if (vals.length < 100) continue
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length
    const trust = vals.length / (vals.length + 500)
    out[t] = Math.round((published[t] * (1 - trust) + mean * trust) * 100) / 100
  }
  return { norms: out, n: perPerson.length }
}

// ── The shared model ────────────────────────────────────────────────────────

export interface ModelState {
  weights?: Record<MatchFactor, number>
  norms?: Record<Trait, number>
  samples?: number
  people?: number
  trust?: number
  updatedAt?: string
}
