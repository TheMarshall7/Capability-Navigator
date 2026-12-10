'use client'
// One place for every assessment answer, wherever it was given: the full assessment, the
// quick assessment or the daily questions. Answers are keyed by question (and item) id,
// so a question answered anywhere is never asked again anywhere else, and every new answer
// immediately feeds the person's results, the AI's notes and pathway scores.
import { useCallback, useEffect, useMemo } from 'react'
import { setAnalyticsSegment } from '@/lib/analytics'
import { personality, fourLetterCode } from './personality'
import { hollandProfile, selfProfile } from './scoring'
import { useItems } from '@/lib/use-items'
import type { DailyRecord } from '@/lib/daily'
import { ASSESSMENT_VERSION, type Answers } from './questions'
import type { AssessmentRecord } from './report-types'

const isObj = (v: unknown): v is Record<string, string> => !!v && typeof v === 'object' && !Array.isArray(v)

/** Merge answer sets. Item grids (pairs, statements, word groups) merge item by item. */
export function mergeAnswers(...sets: (Answers | undefined)[]): Answers {
  const out: Answers = {}
  for (const set of sets) {
    if (!set) continue
    for (const [k, v] of Object.entries(set)) {
      if (v == null || v === '') continue
      out[k] = isObj(v) && isObj(out[k]) ? { ...(out[k] as Record<string, string>), ...Object.fromEntries(Object.entries(v).filter(([, x]) => x)) } : v
    }
  }
  return out
}

export function useAnswerStore() {
  const assessment = useItems<AssessmentRecord>('assessment')
  const daily = useItems<DailyRecord>('daily')
  const rec = assessment.items[0]
  const early = daily.items[0]?.data.answers

  // Answers given daily before an assessment record existed still count
  const answers = useMemo(() => mergeAnswers(early, rec?.data.answers), [early, rec])

  // coarse group labels for anonymous analytics (never personal details)
  useEffect(() => {
    if (!Object.keys(answers).length) return
    const p = personality(answers)
    setAnalyticsSegment({ type: fourLetterCode(p), disc: p?.disc?.code, enn: p?.enneagram ? String(p.enneagram.type) : undefined, holland: answers.c_likes || answers.c_activity ? hollandProfile(selfProfile(answers).interests).code : undefined })
  }, [answers])

  /** Save a set of new answers (merged into everything already known). */
  const save = useCallback(async (patch: Answers, extra: Partial<AssessmentRecord> = {}) => {
    const now = new Date().toISOString()
    const cur = assessment.items[0]
    const next = mergeAnswers(daily.items[0]?.data.answers, cur?.data.answers, patch)
    if (cur) await assessment.update(cur.id, { ...cur.data, ...extra, answers: next, updatedAt: now })
    else await assessment.add({ version: ASSESSMENT_VERSION, section: 'personality', startedAt: now, origin: 'snapshot', ...extra, answers: next, updatedAt: now } as AssessmentRecord)
    return next
  }, [assessment, daily.items])

  return { loading: assessment.loading || daily.loading, mode: assessment.mode, rec, answers, save }
}
