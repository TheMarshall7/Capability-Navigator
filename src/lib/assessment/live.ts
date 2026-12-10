// Keeps a saved report in step with the person's latest answers. The report's AI parts
// (capabilities, experience, explanations) are kept, but everything worked out by fixed
// rules from answers (personality, interests, working style, values, practical needs and
// those parts of each career's score) is recalculated, so every daily question or extra
// answer updates results and career rankings straight away, with no new AI call.
import { INTERESTS, STYLE_AXES, type Answers, type StyleAxis } from './questions'
import { constraintsFrom, finalScore, preMatch, selfProfile, type MatchFactor } from './scoring'
import type { CareerRec, ProfileResults } from './report-types'

export interface LiveResults {
  p: ProfileResults
  careers: CareerRec[]
  /** careers whose score moved since the report was made */
  moved: number
}

const LIVE_FACTORS = ['interests', 'style', 'values', 'constraints'] as const

export function liveResults(p: ProfileResults, careers: CareerRec[], answers: Answers | undefined): LiveResults {
  if (!answers || !Object.keys(answers).length) return { p, careers, moved: 0 }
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
    const notes = { ...c.notes } as Record<MatchFactor, string>
    for (const f of LIVE_FACTORS) { factors[f] = m.factors[f]; notes[f] = m.notes[f] }
    const score = finalScore(factors)
    if (score !== c.score) moved++
    return { ...c, factors, notes, score }
  }).sort((a, b) => b.score - a.score)
  return { p: nextP, careers: nextCareers, moved }
}
