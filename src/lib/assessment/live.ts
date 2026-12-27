// Keeps a saved report in step with the person's latest answers. The report's AI parts
// (capabilities, experience, explanations) are kept, but everything worked out by fixed
// rules from answers (personality, interests, working style, values, practical needs and
// those parts of each career's score) is recalculated, so every daily question or extra
// answer updates results and career rankings straight away, with no new AI call.
import { INTERESTS, STYLE_AXES, type Answers, type StyleAxis } from './questions'
import { constraintsFrom, finalScore, preMatch, selfProfile, type MatchFactor } from './scoring'
import type { CareerRec, ProfileResults } from './report-types'
import { CAREERS, type Career } from './careers'
import { dismissedIds, personalAdjust, type CareerSignal } from './learning'

const BY_ID = new Map<string, Career>(CAREERS.map(c => [c.id, c]))

export interface LiveResults {
  p: ProfileResults
  careers: CareerRec[]
  /** careers whose score moved since the report was made */
  moved: number
  /** careers they said are not for them, hidden from the list */
  hidden: CareerRec[]
}

const LIVE_FACTORS = ['interests', 'style', 'values', 'constraints'] as const

export function liveResults(p: ProfileResults, careers: CareerRec[], answers: Answers | undefined, signals: CareerSignal[] = []): LiveResults {
  if (!answers || !Object.keys(answers).length) return { p, careers, moved: 0, hidden: [] }
  const self = selfProfile(answers)
  const nextP: ProfileResults = {
    ...p,
    personality: self.personality ?? p.personality,
    workStyle: { ...p.workStyle, axes: (Object.keys(STYLE_AXES) as StyleAxis[]).map(a => ({ axis: a, left: STYLE_AXES[a][0], right: STYLE_AXES[a][1], value: Math.round(self.style[a] * 100) / 100 })) },
    motivation: {
      ...p.motivation,
      interests: (Object.entries(self.interests) as [keyof typeof INTERESTS, number][]).sort((a, b) => b[1] - a[1]).map(([key, score]) => ({ key, label: INTERESTS[key], score })),
      values: Array.isArray(answers.c_values) ? (answers.c_values as string[]) : p.motivation.values,
    },
  }
  const fresh = new Map(preMatch(p.dims, self, { ...constraintsFrom(answers), never: [] }).map(m => [m.career.id, m]))
  let moved = 0
  const nextCareers = careers.map(c => {
    const m = fresh.get(c.id)
    if (!m) return c
    const factors = { ...c.factors } as Record<MatchFactor, number>
    const unknown = Array.from(new Set<MatchFactor>((c.unknown ?? []).filter(u => !LIVE_FACTORS.includes(u as never)).concat(m.unknown)))
    const notes = { ...c.notes } as Record<MatchFactor, string>
    for (const f of LIVE_FACTORS) { factors[f] = m.factors[f]; notes[f] = m.notes[f] }
    // what they've done with other careers nudges this one (capped at ±15)
    const career = BY_ID.get(c.id)
    const adj = career && signals.length ? personalAdjust(signals, BY_ID, career) : { delta: 0, why: [] }
    const score = Math.max(0, Math.min(100, finalScore(factors, unknown) + adj.delta))
    if (score !== c.score) moved++
    return { ...c, factors, notes, unknown, score, ...(adj.delta ? { adjust: adj } : {}) }
  }).sort((a, b) => b.score - a.score)
  const gone = dismissedIds(signals)
  return { p: nextP, careers: nextCareers.filter(c => !gone.has(c.id)), moved, hidden: nextCareers.filter(c => gone.has(c.id)) }
}
