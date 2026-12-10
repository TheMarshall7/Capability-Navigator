'use client'
// Records what someone does with each career, so matching learns from it (see learning.ts).
import { useCallback, useMemo } from 'react'
import { useItems } from '@/lib/use-items'
import { addSignal, type CareerSignal, type DismissReason, type SignalKind, type SignalsRecord } from './learning'
import { trackEvent } from '@/lib/analytics'

export function useSignals() {
  const store = useItems<SignalsRecord>('career-signals')
  const rec = store.items[0]
  const signals = useMemo(() => rec?.data.signals ?? [], [rec])

  const record = useCallback(async (kind: SignalKind, career: { id: string; title: string }, reason?: DismissReason) => {
    const cur = store.items[0]
    const s: CareerSignal = { careerId: career.id, title: career.title, kind, ...(reason ? { reason } : {}), at: new Date().toISOString() }
    // views are only worth noting once
    if (kind === 'view' && cur?.data.signals?.some(x => x.careerId === career.id && x.kind === 'view')) return
    trackEvent(`career_${kind}`, { career: career.id, ...(reason ? { reason } : {}) })
    const next = addSignal(cur?.data, s)
    if (cur) await store.update(cur.id, next)
    else await store.add(next)
  }, [store])

  /** Undo a "not for me" (or any signal of that kind) for a career. */
  const undo = useCallback(async (kind: SignalKind, careerId: string) => {
    const cur = store.items[0]
    if (!cur) return
    await store.update(cur.id, { signals: cur.data.signals.filter(x => !(x.careerId === careerId && x.kind === kind)) })
  }, [store])

  return { loading: store.loading, signals, record, undo }
}
