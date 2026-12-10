'use client'
// The signed-in person's character: type from their assessment (or one they picked),
// Enneagram accessory, Big Five expression, and their own simple customisations.
import { useCallback, useMemo } from 'react'
import { useItems } from '@/lib/use-items'
import { personality } from '@/lib/assessment/personality'
import type { AssessmentRecord } from '@/lib/assessment/report-types'
import { CHARACTERS, ENNEAGRAM_DETAILS, applyCustom, expressionFrom, isTypeCode, type CharacterRecord, type Customisation, type TypeCode } from './characters'

export function useMyCharacter() {
  const assessment = useItems<AssessmentRecord>('assessment')
  const store = useItems<CharacterRecord>('character')
  const rec = store.items[0]
  const pers = useMemo(() => {
    const a = assessment.items[0]?.data?.answers
    return a ? personality(a) : null
  }, [assessment.items])

  const testedType = pers?.type?.code ?? pers?.style?.code
  const fromTest = isTypeCode(testedType) ? testedType : undefined
  const type: TypeCode | undefined = fromTest ?? (isTypeCode(rec?.data.type) ? rec!.data.type : undefined)
  const custom = rec?.data.custom ?? {}
  const enneagram = pers?.enneagram?.type ?? null
  const disc = pers?.disc?.code ?? null
  const detailInfo = enneagram ? ENNEAGRAM_DETAILS[enneagram] : null
  const showDetail = custom.showDetail !== false
  const def = type ? CHARACTERS[type] : undefined

  const save = useCallback(async (next: { type?: TypeCode; custom: Customisation }) => {
    const data: CharacterRecord = { type: next.type, custom: next.custom }
    if (rec) await store.update(rec.id, data)
    else await store.add(data)
  }, [rec, store])

  return {
    loading: assessment.loading || store.loading,
    type,
    typeFromTest: !!fromTest,
    def,
    look: def ? applyCustom(def.look, custom) : undefined,
    custom,
    disc,
    expression: expressionFrom(pers?.bigFive),
    hasBigFive: !!pers?.bigFive,
    enneagram,
    detailInfo,
    detail: showDetail && detailInfo ? detailInfo.detail : null,
    save,
  }
}
