// Deterministic scoring for the Career Discovery Assessment. The AI never sets a
// score on its own: it only rates the EVIDENCE in written examples and the CV,
// and these rules combine that with self-reported answers.

import { DIMENSIONS, HOLLAND, LIKES_ITEMS, LIKES_SCALE, QUESTIONS, hollandCode, type Answers, type Dim, type Effect, type ExampleAnswer, type Interest, type StyleAxis } from './questions'
import { CAREERS, type Career } from './careers'
import { B5_NORMS, bigFive, enneagramConfidence, personality, typeConfidence, type PersonalityResults } from './personality'
import { hollandCongruence, motivationFit, personProfile, personalityFit, type MotivationInput } from './fit'

const DIM_KEYS = Object.keys(DIMENSIONS) as Dim[]
const INTEREST_KEYS: Interest[] = ['help', 'build', 'analyse', 'create', 'organise', 'lead']
const AXES: StyleAxis[] = ['team', 'flexible', 'abstract', 'change']

type Acc = { sum: number; w: number; sources: string[] }
const acc = (): Acc => ({ sum: 0, w: 0, sources: [] })
const push = (a: Acc, v: number, w: number, src: string) => { a.sum += v * w; a.w += w; if (!a.sources.includes(src)) a.sources.push(src) }

export interface SelfProfile {
  dims: Record<Dim, { score: number | null; sources: string[] }>
  interests: Record<Interest, number>
  style: Record<StyleAxis, number>
  tags: string[]
  /** measured or entered personality (Big Five, 16-type personality, Enneagram) */
  personality: PersonalityResults | null
  /** whether they answered any interest questions (otherwise the Interest Code means little) */
  hasInterests: boolean
  motivation: MotivationInput
}

/** Self-reported profile from multiple-choice, scale and frequency answers. */
export function selfProfile(answers: Answers): SelfProfile {
  const d = Object.fromEntries(DIM_KEYS.map(k => [k, acc()])) as Record<Dim, Acc>
  const it = Object.fromEntries(INTEREST_KEYS.map(k => [k, acc()])) as Record<Interest, Acc>
  const st = Object.fromEntries(AXES.map(k => [k, acc()])) as Record<StyleAxis, Acc>
  const tags: string[] = []

  const apply = (e: Effect | undefined, mult: number, src: string, scaleVal?: number) => {
    if (!e) return
    for (const [k, v] of Object.entries(e.dims ?? {})) {
      if (scaleVal != null) push(d[k as Dim], scaleVal, v as number, src)
      else push(d[k as Dim], v as number, 1, src)
    }
    for (const [k, v] of Object.entries(e.interests ?? {})) {
      if (scaleVal != null) push(it[k as Interest], scaleVal, v as number, src)
      else push(it[k as Interest], (v as number) <= 1 ? 100 * mult : (v as number) * mult, 1, src)
    }
    for (const [k, v] of Object.entries(e.style ?? {})) {
      if (scaleVal != null) push(st[k as StyleAxis], ((scaleVal - 50) / 50) * (v as number), 1, src)
      else push(st[k as StyleAxis], v as number, 1, src)
    }
    if (e.tags) tags.push(...e.tags)
  }

  for (const q of QUESTIONS) {
    const a = answers[q.id]
    if (a == null || a === '') continue
    const src = q.prompt
    if (q.type === 'single' && typeof a === 'string') apply(q.options?.find(o => o.id === a)?.effect, 1, src)
    else if ((q.type === 'multi' || q.type === 'chips') && Array.isArray(a)) a.forEach(id => apply(q.options?.find(o => o.id === id)?.effect, 1, src))
    else if (q.type === 'rank' && Array.isArray(a)) a.forEach((id, i) => apply(q.options?.find(o => o.id === id)?.effect, [1, 0.75, 0.55][i] ?? 0.4, src))
    else if (q.type === 'scale' && typeof a === 'number') apply(q.feeds, 1, src, (a - 1) * 25)
    else if (q.type === 'frequency' && typeof a === 'number') apply(q.feeds, 1, src, 20 + a * 20)
    else if (q.type === 'likes' && typeof a === 'object' && !Array.isArray(a)) {
      // The interest check is the most direct interest measure, so each item weighs 1.5
      for (const item of LIKES_ITEMS) {
        const v = LIKES_SCALE.find(x => x.id === (a as ExampleAnswer)[item.id])?.value
        if (v != null) push(it[item.interest], v, 1.5, src)
      }
    }
  }

  // Measured Big Five traits also shape working style (each counts double a single answer):
  // extraversion → collaborative, conscientiousness → structured, openness → conceptual
  const b5 = bigFive(answers)
  if (b5) {
    const rel = (t: 'E' | 'C' | 'O') => Math.max(-1, Math.min(1, (b5.find(x => x.trait === t)!.mean - B5_NORMS[t]) / 1.5))
    push(st.team, rel('E'), 2, 'Personality: extraversion')
    push(st.flexible, -rel('C'), 2, 'Personality: conscientiousness')
    push(st.abstract, rel('O'), 2, 'Personality: openness to ideas')
  }

  // The four-letter pairs test shapes the same axes (E → collaborative, P → flexible, N → conceptual)
  const pers = personality(answers)
  const type = pers?.type
  if (type) {
    // counts for more the more pairs were answered (an early 16-pair result counts least)
    const w = 2 * typeConfidence(type)
    push(st.team, (type.percents.EI.E - 50) / 50, w, 'Personality: 16-type personality')
    push(st.flexible, (type.percents.JP.P - 50) / 50, w, 'Personality: 16-type personality')
    push(st.abstract, (type.percents.NS.N - 50) / 50, w, 'Personality: 16-type personality')
  }

  // Interests that were never chosen sit low but not at zero
  const interests = Object.fromEntries(INTEREST_KEYS.map(k => [k, it[k].w ? Math.round(it[k].sum / it[k].w) : 30])) as Record<Interest, number>
  return {
    dims: Object.fromEntries(DIM_KEYS.map(k => [k, { score: d[k].w ? Math.round(d[k].sum / d[k].w) : null, sources: d[k].sources }])) as SelfProfile['dims'],
    interests,
    style: Object.fromEntries(AXES.map(k => [k, st[k].w ? Math.max(-1, Math.min(1, st[k].sum / st[k].w)) : 0])) as Record<StyleAxis, number>,
    tags,
    personality: pers,
    hasInterests: Object.values(it).some(x => x.w > 0),
    motivation: {
      values: Array.isArray(answers.c_values) ? (answers.c_values as string[]) : [],
      more: Array.isArray(answers.c_more) ? (answers.c_more as string[]) : [],
      less: Array.isArray(answers.c_less) ? (answers.c_less as string[]) : [],
      enneagram: pers?.enneagram?.type ?? null,
      enneagramWeight: enneagramConfidence(pers?.enneagram),
    },
  }
}

/** Interest profile from interest scores: the three strongest types make the code. */
export function hollandProfile(interests: Record<Interest, number>) {
  const ranked = (Object.entries(interests) as [Interest, number][]).sort((a, b) => b[1] - a[1])
  return {
    code: hollandCode(ranked.map(([k]) => k)),
    types: ranked.map(([key, score]) => ({ key, letter: HOLLAND[key].letter, name: HOLLAND[key].name, score })),
  }
}

// ── Combining self-report with evidence ──────────────────────────────────────

export type EvidenceStatus = 'demonstrated' | 'self-reported' | 'unknown'
export interface DimEvidence { score: number | null; quotes: string[] }

export interface DimResult {
  key: Dim
  label: string
  score: number | null
  status: EvidenceStatus
  confidence: 'high' | 'medium' | 'low'
  self: number | null
  evidence: number | null
  quotes: string[]
  why: string
}

/** Evidence counts for 65% when it exists; missing evidence is "unknown", never a weakness. */
export function combineDims(self: SelfProfile, ev: Partial<Record<Dim, DimEvidence>>, whyAi: Partial<Record<Dim, string>> = {}): DimResult[] {
  return DIM_KEYS.map(k => {
    const s = self.dims[k].score
    const e = ev[k]?.score ?? null
    const quotes = (ev[k]?.quotes ?? []).filter(Boolean).slice(0, 3)
    const score = e != null && s != null ? Math.round(e * 0.65 + s * 0.35) : e ?? s
    const status: EvidenceStatus = e != null && quotes.length ? 'demonstrated' : s != null ? 'self-reported' : 'unknown'
    const confidence = status === 'demonstrated' && quotes.length >= 2 && s != null ? 'high' : status === 'demonstrated' || self.dims[k].sources.length >= 3 ? 'medium' : 'low'
    return { key: k, label: DIMENSIONS[k].label, score, status, confidence, self: s, evidence: e, quotes, why: whyAi[k] || '' }
  })
}

// ── Constraints ──────────────────────────────────────────────────────────────

export interface Constraints {
  country: string
  mode: string
  payCut: 'no' | 'small' | 'yes' | ''
  retrain: 'short' | 'year' | 'formal' | ''
  monthsAvailable: number
  never: string[]
  salary: string
  current: string
}

export function constraintsFrom(a: Answers): Constraints {
  const s = (k: string) => (typeof a[k] === 'string' ? (a[k] as string) : '')
  return {
    country: s('e_country') || 'UK',
    mode: s('e_mode'),
    payCut: s('e_paycut') as Constraints['payCut'],
    retrain: s('e_retrain') as Constraints['retrain'],
    monthsAvailable: Number(s('e_time')) || 12,
    never: Array.isArray(a.e_never) ? (a.e_never as string[]) : [],
    salary: s('e_salary'),
    current: s('e_current'),
  }
}

// ── Matching ─────────────────────────────────────────────────────────────────

export const MATCH_WEIGHTS = {
  capabilities: { weight: 0.3, label: 'Transferable capabilities' },
  experience: { weight: 0.2, label: 'Demonstrated experience' },
  interests: { weight: 0.15, label: 'Interests (Interest Code)' },
  style: { weight: 0.15, label: 'Working style and personality' },
  values: { weight: 0.1, label: 'Values and motivation' },
  constraints: { weight: 0.1, label: 'Practical constraints' },
} as const
export type MatchFactor = keyof typeof MATCH_WEIGHTS
export const MATCH_FACTORS = Object.keys(MATCH_WEIGHTS) as MatchFactor[]

/**
 * The weights in use. They start at MATCH_WEIGHTS and are replaced by weights learned from
 * real outcomes (see learning.ts) once there is enough data. Same values for everyone.
 */
const ACTIVE: Record<MatchFactor, number> = Object.fromEntries(MATCH_FACTORS.map(f => [f, MATCH_WEIGHTS[f].weight])) as Record<MatchFactor, number>
let LEARNED = false
export function setMatchWeights(w: Partial<Record<MatchFactor, number>> | null | undefined) {
  if (!w) return
  const total = MATCH_FACTORS.reduce((s, f) => s + (w[f] ?? 0), 0)
  if (!(total > 0)) return
  for (const f of MATCH_FACTORS) ACTIVE[f] = (w[f] ?? 0) / total
  LEARNED = true
}
export const matchWeight = (f: MatchFactor) => ACTIVE[f]
export const matchWeightsLearned = () => LEARNED
export function matchMethod(): string {
  const pc = (f: MatchFactor) => `${Math.round(ACTIVE[f] * 100)}% ${MATCH_WEIGHTS[f].label.charAt(0).toLowerCase()}${MATCH_WEIGHTS[f].label.slice(1)}`
  return `Match = ${MATCH_FACTORS.map(pc).join(' + ')}. ${LEARNED ? 'Weights learned from what happened for real Youbility users, and updated as more outcomes come in.' : 'Starting weights, refined with real outcomes as they come in.'}`
}
/** @deprecated use matchMethod(): kept for the default wording */
export const MATCH_METHOD = 'Match = 30% transferable capabilities + 20% demonstrated experience + 15% interests (Interest Code) + 15% working style and personality + 10% values and motivation + 10% practical constraints. Starting weights, refined with real outcomes.'

const INDUSTRY_ALIASES: Record<string, string[]> = {
  Sales: ['Sales'], Finance: ['Finance'], Healthcare: ['Health and care'], Hospitality: ['Hospitality', 'Travel'], Retail: ['Retail and services'],
  Construction: ['Construction', 'Trades'], Technology: ['Technology', 'Business and technology', 'Education technology'], Education: ['Education', 'Education technology'],
  'Public sector': ['Public sector', 'Justice'], Manufacturing: ['Manufacturing', 'Engineering'], 'Charity sector': ['Charity', 'Community'], Gambling: [], Defence: [],
}

export interface PreMatch {
  career: Career
  factors: Record<Exclude<MatchFactor, 'experience'>, number>
  notes: { capabilities: string; interests: string; style: string; values: string; constraints: string }
  pre: number
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))

export function preMatch(dims: DimResult[], self: SelfProfile, k: Constraints): PreMatch[] {
  const banned = new Set(k.never.flatMap(n => INDUSTRY_ALIASES[n] ?? [n]))
  const yourCode = hollandProfile(self.interests).code
  const person = personProfile(self.personality)
  return CAREERS.filter(c => !banned.has(c.industry)).map(c => {
    // Capabilities = coverage (do you meet what the role needs?) + shape (does the
    // role lean on the same strengths you lean on?) + utilisation (does it use them?)
    let num = 0, den = 0
    const shortfalls: string[] = []
    const haves = dims.map(d => d.score ?? 50)
    const meanHave = haves.reduce((x, y) => x + y, 0) / haves.length
    const meanNeed = dims.reduce((x, d) => x + c.needs[d.key], 0) / dims.length
    let shapeGap = 0
    for (const d of dims) {
      const need = c.needs[d.key]
      const have = d.score ?? 50 // unknown counts as neutral, not weak
      num += (have >= need ? 100 : clamp(100 - (need - have) * 2.5)) * need; den += need
      shapeGap += Math.abs((have - meanHave) - (need - meanNeed))
      if (need >= 70 && have < need - 15) shortfalls.push(d.label.toLowerCase())
    }
    const coverage = num / den
    const shape = clamp(100 - (shapeGap / dims.length) * 3)
    const used = dims.reduce((x, d) => x + Math.min(d.score ?? 50, c.needs[d.key]), 0)
    const total = dims.reduce((x, d) => x + (d.score ?? 50), 0)
    const capabilities = clamp(coverage * 0.4 + shape * 0.35 + (used / total) * 100 * 0.25)

    // Interests: the role's main kind of work counts most
    const [primary, ...rest] = c.interests
    const rawInterest = self.interests[primary] * 0.65 + (rest.length ? rest.reduce((x, i) => x + self.interests[i], 0) / rest.length : self.interests[primary]) * 0.35
    const rated = clamp(((rawInterest - 25) / 75) * 100)
    // Holland congruence on the hexagon: neighbouring interest types count partly
    const congruence = self.hasInterests ? hollandCongruence(yourCode, c.interests) : rated
    const interests = clamp(rated * 0.5 + congruence * 0.5)

    const axisFit = AXES.map(a => 1 - Math.abs(self.style[a] - c.style[a]) / 2)
    const axisScore = clamp(((axisFit.reduce((x, y) => x + y, 0) / AXES.length) - 0.4) / 0.6 * 100)
    // Personality: the role's expected trait profile vs theirs (Big Five + 16-type personality)
    const pFit = personalityFit(person, c)
    const style = pFit ? clamp(axisScore * 0.5 + pFit.score * 0.5) : axisScore

    const mFit = motivationFit(self.motivation, c)
    const values = mFit ? mFit.score : 50

    let constraints = 100
    const cNotes: string[] = []
    if (c.months[0] > k.monthsAvailable) { constraints -= Math.min(50, (c.months[0] - k.monthsAvailable) * 4); cNotes.push(`usually takes ${c.months[0]}-${c.months[1]} months, longer than you want`) }
    if (c.regulated && k.retrain === 'short') { constraints -= 45; cNotes.push('needs a formal qualification and you prefer short courses') }
    else if (c.regulated && k.retrain === 'year' && c.months[0] > 12) { constraints -= 25; cNotes.push('needs a long formal qualification') }
    if (k.mode === 'remote' && c.remote === 'low') { constraints -= 35; cNotes.push('is rarely remote') }
    if (k.mode === 'remote' && c.remote === 'some') constraints -= 10
    if (k.payCut === 'no' && c.months[0] >= 9) { constraints -= 15; cNotes.push('may need time on lower pay while you retrain') }
    constraints = clamp(constraints)

    const pw = 1 - ACTIVE.experience
    const pre = clamp((capabilities * ACTIVE.capabilities + interests * ACTIVE.interests + style * ACTIVE.style + values * ACTIVE.values + constraints * ACTIVE.constraints) / (pw || 1))
    const topInterest = c.interests.map(i => `${HOLLAND[i].name} (${self.interests[i]})`).join(', ')
    const roleCode = hollandCode(c.interests)
    const shared = roleCode.split('').filter(l => yourCode.includes(l))
    return {
      career: c,
      factors: { capabilities, interests, style, values, constraints },
      notes: {
        capabilities: shortfalls.length ? `Stretch areas: ${shortfalls.join(', ')}.` : used / total > 0.85 ? 'Uses most of what you can do, and you cover what it needs.' : 'You cover what it needs, though it may not use all your strengths.',
        interests: `Role interest code ${roleCode}, yours ${yourCode}${shared.length ? ` (shared: ${shared.join(', ')})` : ''}. Uses the kinds of work you rated: ${topInterest}.`,
        style: `${style >= 75 ? 'Suits how you like to work.' : style >= 55 ? 'Partly suits how you like to work.' : 'Works quite differently from how you prefer.'}${pFit?.good.length ? ` Your personality fits: you’re ${pFit.good.join(' and ')}.` : ''}${pFit?.stretch.length ? ` Stretch: it needs you to be more ${pFit.stretch.join(' and ')} than you naturally are.` : ''}`,
        values: mFit ? `${mFit.good.length ? `Offers ${mFit.good.join(' and ')}.` : 'Offers some of what you value.'}${mFit.poor.length ? ` Doesn’t offer: ${mFit.poor.join(', ')}.` : ''}` : 'No values given yet.',
        constraints: cNotes.length ? `This role ${cNotes.join('; ')}.` : 'Fits your time, retraining and location needs.',
      },
      pre,
    }
  }).sort((a, b) => b.pre - a.pre)
}

export function finalScore(f: Record<MatchFactor, number>) {
  return clamp(MATCH_FACTORS.reduce((s, k) => s + (f[k] ?? 0) * ACTIVE[k], 0))
}

export function difficultyLabel(score: number, regulated: boolean, months: [number, number]) {
  if (regulated && months[0] >= 12) return 'Major'
  if (score >= 75 && months[1] <= 6) return 'Low'
  if (score >= 60 && months[1] <= 12) return 'Moderate'
  return 'Significant'
}

export const exampleText = (a: unknown) =>
  typeof a === 'string' ? a.trim() : a && typeof a === 'object' && !Array.isArray(a) ? Object.entries(a as ExampleAnswer).filter(([, v]) => v?.trim()).map(([k, v]) => `${k}: ${v.trim()}`).join(' | ') : ''
