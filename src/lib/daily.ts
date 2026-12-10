'use client'
// Daily check-ins: which days the person showed up (for their streak), and the personality
// questions they've answered a few at a time. Stored per user in user_items ("daily").
import { useCallback, useMemo } from 'react'
import { useItems } from '@/lib/use-items'
import type { Answers } from '@/lib/assessment/questions'

export interface DailyRecord {
  days: string[]
  lastOverlap?: number
  /** personality answers given before they've started the assessment; merged in when they do */
  answers?: Answers
  /** how many daily questions they answered, by day */
  answered?: Record<string, number>
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (d: Date, n: number) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

export function streakOf(days: string[], today = new Date()) {
  const set = new Set(days)
  let n = 0
  while (set.has(dayKey(addDays(today, -n)))) n++
  return n
}

/** This week, Monday → Sunday, lit for days they showed up. */
export function weekOf(days: string[], now = new Date()) {
  const monday = addDays(now, -((now.getDay() + 6) % 7))
  const today = dayKey(now)
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i)
    const k = dayKey(d)
    return { label: 'MTWTFSS'[i], on: days.includes(k), today: k === today }
  })
}

export function useDaily() {
  const store = useItems<DailyRecord>('daily')
  const rec = store.items[0]
  const today = dayKey()
  const days = useMemo(() => Array.from(new Set([...(rec?.data.days ?? []), today])).sort(), [rec, today])

  const save = useCallback(
    async (patch: Partial<DailyRecord>) => {
      const cur = store.items[0]
      const base: DailyRecord = cur?.data ?? { days: [] }
      const next = { ...base, ...patch, days: Array.from(new Set([...(base.days ?? []), ...(patch.days ?? []), today])).sort().slice(-400) }
      if (cur) await store.update(cur.id, next)
      else await store.add(next)
    },
    [store, today],
  )

  return {
    loading: store.loading,
    record: rec?.data,
    days,
    streak: streakOf(days),
    week: weekOf(days),
    answeredToday: rec?.data.answered?.[today] ?? 0,
    save,
  }
}
