// Shared (client + server) types for the Youbility match engine.
// There is ONE engine (lib/assessment/scoring.ts: weights + combineFactors). The AI only finds and
// quotes evidence; fixed rules decide what counts and do all the arithmetic. People see a band and
// the evidence, never a percentage.

import type { MatchBand } from './band'
import type { Coverage } from './evidence'

/** One part of the comparison, from the single set of weights. score null = we did not have the information. */
export interface MatchComponent {
  key: string
  label: string
  /** share of the comparison this part carries (before unknown parts are left out) */
  weight: number
  score: number | null
  reason: string
}

export interface EvidenceLine {
  /** what the user did (their own words or close to it) */
  you: string
  /** what the role needs */
  role: string
  strength: 'strong' | 'partial' | 'gap'
  /** whether the "you" wording was found in the person's own CV, answers or memory */
  verified?: boolean
}

export type CostBand = 'none' | 'low' | 'medium' | 'high'

export interface Distance {
  score: number
  label: string
  skillsGap: string[]
  monthsLow: number
  monthsHigh: number
  costBand: CostBand
  costNote: string
  payChangePct: number | null
  payNote: string
  parts: { label: string; value: number; note: string }[]
}

export interface PathwayMatch {
  pathwayId: string
  title: string
  /** INTERNAL ordering value only (0-100). Never show it as a percentage: show `band`. */
  fit: number
  previousFit: number
  band: MatchBand
  /** how many of the comparison parts had real information */
  assessed: number
  /** requirement counts from the evidence */
  requirements: Coverage
  components: MatchComponent[]
  evidence: EvidenceLine[]
  distance: Distance
  summary: string
  escoOccupation?: string
}

export interface MatchReport {
  generatedAt: string
  inputHash: string
  matches: PathwayMatch[]
  sources: string[]
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))

const COST_VALUE: Record<CostBand, number> = { none: 0, low: 25, medium: 60, high: 100 }
export const COST_LABEL: Record<CostBand, string> = { none: 'Free', low: 'Low cost', medium: 'Some cost', high: 'Significant cost' }

/** Transition distance: 0 = you could apply tomorrow, 100 = a long journey. */
export function distanceScore(d: Omit<Distance, 'score' | 'label' | 'parts'>): Pick<Distance, 'score' | 'label' | 'parts'> {
  const gap = clamp(d.skillsGap.length * 14)
  const time = clamp((d.monthsHigh / 24) * 100)
  const cost = COST_VALUE[d.costBand] ?? 30
  const pay = d.payChangePct != null && d.payChangePct < 0 ? clamp(-d.payChangePct * 2.5) : 0
  const score = clamp(gap * 0.35 + time * 0.3 + cost * 0.15 + pay * 0.2)
  const label = score < 30 ? 'Next door' : score < 55 ? 'Short hop' : score < 75 ? 'Big step' : 'Long journey'
  return {
    score,
    label,
    parts: [
      { label: 'Skills to build', value: gap, note: d.skillsGap.length ? `${d.skillsGap.length} gap${d.skillsGap.length === 1 ? '' : 's'}` : 'None' },
      { label: 'Time to job-ready', value: time, note: `${d.monthsLow}-${d.monthsHigh} months` },
      { label: 'Retraining cost', value: cost, note: COST_LABEL[d.costBand] },
      { label: 'Pay change', value: pay, note: d.payChangePct == null ? 'Unknown' : `${d.payChangePct > 0 ? '+' : ''}${d.payChangePct}%` },
    ],
  }
}

export const DISTANCE_METHOD = 'Distance = 35% skills to build + 30% time to prepare + 20% pay drop + 15% retraining cost. Time, cost and pay change are estimates, not guarantees.'

// ── Job-ready check (#20): computed from real activity in the app ───────────

export interface ReadinessSignals {
  fit: number
  stories: number
  hasCv: boolean
  practiceAvg: number | null
  interviewDone: boolean
  applications: number
  portfolio: boolean
  endorsements: number
}

export function readiness(s: ReadinessSignals) {
  const items = [
    { key: 'fit', label: 'Good overlap with this role', done: s.fit >= 60, weight: 25, href: '/pathways' },
    { key: 'stories', label: '3+ STAR stories ready', done: s.stories >= 3, weight: 15, href: '/stories' },
    { key: 'cv', label: 'CV tailored to this role', done: s.hasCv, weight: 15, href: '/cv-builder' },
    { key: 'practice', label: 'Practice score 70+', done: (s.practiceAvg ?? 0) >= 70, weight: 15, href: '/practice' },
    { key: 'interview', label: 'Interview practised', done: s.interviewDone, weight: 10, href: '/interview' },
    { key: 'proof', label: 'Portfolio or endorsement', done: s.portfolio || s.endorsements > 0, weight: 10, href: '/portfolio' },
    { key: 'apps', label: 'Applying (1+ application)', done: s.applications > 0, weight: 10, href: '/jobs' },
  ]
  const score = items.reduce((a, i) => a + (i.done ? i.weight : 0), 0)
  const label = score >= 80 ? 'Well prepared' : score >= 55 ? 'Nearly there' : score >= 30 ? 'Building up' : 'Getting started'
  return { score, label, items }
}
