'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase-browser'
import { SAVE_FAILED } from '@/lib/track-error'

export interface Item<T> {
  id: string
  kind: string
  data: T
  created_at: string
  updated_at: string
}

type Mode = 'loading' | 'cloud' | 'local'

function isMissingTable(err: { code?: string; message?: string } | null) {
  if (!err) return false
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    !!err.message?.toLowerCase().includes('user_items') ||
    !!err.message?.toLowerCase().includes('does not exist') ||
    !!err.message?.toLowerCase().includes('fetch failed') ||
    !!err.message?.toLowerCase().includes('failed to fetch')
  )
}

const localKey = (kind: string) => `yb-items:${kind}`

function readLocal<T>(kind: string): Item<T>[] {
  try {
    return JSON.parse(window.localStorage.getItem(localKey(kind)) || '[]')
  } catch {
    return []
  }
}
function writeLocal<T>(kind: string, items: Item<T>[]) {
  try {
    window.localStorage.setItem(localKey(kind), JSON.stringify(items))
  } catch {
    /* storage full or blocked — items live for this session only */
  }
}

// Several components can hold the same kind (e.g. two cards editing "prefs"). Every write is
// broadcast so each copy stays current and one can't overwrite another with stale data.
type Sync<T> = { op: 'upsert'; item: Item<T>; from: symbol } | { op: 'remove'; id: string; from: symbol }
const syncEvent = (kind: string) => `yb-items-sync:${kind}`
function broadcast<T>(kind: string, msg: Sync<T>) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(syncEvent(kind), { detail: msg }))
}

const saveFailed = () => window.dispatchEvent(new Event(SAVE_FAILED))

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

/**
 * Per-user list of records of one `kind`, stored in Supabase `user_items`.
 * If that table hasn't been created yet (migration 006 not run) or the user
 * isn't signed in, it transparently falls back to this browser's storage so
 * every feature still works.
 */
export function useItems<T extends object>(kind: string) {
  const supabase = useMemo(() => createClient(), [])
  const [items, setItems] = useState<Item<T>[]>([])
  const itemsRef = useRef(items)
  itemsRef.current = items
  const [mode, setMode] = useState<Mode>('loading')
  const [userId, setUserId] = useState<string | null>(null)
  const self = useMemo(() => Symbol(kind), [kind])

  useEffect(() => {
    const on = (e: Event) => {
      const msg = (e as CustomEvent<Sync<T>>).detail
      if (msg.from === self) return
      setItems(prev => {
        const next = msg.op === 'remove'
          ? prev.filter(it => it.id !== msg.id)
          : prev.some(it => it.id === msg.item.id) ? prev.map(it => (it.id === msg.item.id ? msg.item : it)) : [msg.item, ...prev]
        itemsRef.current = next
        return next
      })
    }
    window.addEventListener(syncEvent(kind), on)
    return () => window.removeEventListener(syncEvent(kind), on)
  }, [kind, self])

  const load = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('no user')
      setUserId(user.id)
      const { data, error } = await supabase
        .from('user_items')
        .select('id, kind, data, created_at, updated_at')
        .eq('user_id', user.id)
        .eq('kind', kind)
        .order('created_at', { ascending: false })
      if (error) {
        if (isMissingTable(error)) throw error
        throw error
      }
      setItems((data ?? []) as Item<T>[])
      setMode('cloud')
    } catch {
      setItems(readLocal<T>(kind))
      setMode('local')
    }
  }, [kind, supabase])

  useEffect(() => {
    load()
  }, [load])

  const add = useCallback(
    async (data: T): Promise<Item<T>> => {
      const now = new Date().toISOString()
      if (mode === 'cloud' && userId) {
        const { data: row, error } = await supabase
          .from('user_items')
          .insert({ user_id: userId, kind, data })
          .select('id, kind, data, created_at, updated_at')
          .single()
        if (!error && row) {
          setItems(prev => [row as Item<T>, ...prev])
          broadcast(kind, { op: 'upsert', item: row as Item<T>, from: self })
          return row as Item<T>
        }
        saveFailed() // kept for this visit only: say so rather than lose it quietly
      }
      const item: Item<T> = { id: uid(), kind, data, created_at: now, updated_at: now }
      setItems(prev => {
        const next = [item, ...prev]
        writeLocal(kind, next)
        return next
      })
      broadcast(kind, { op: 'upsert', item, from: self })
      return item
    },
    [kind, mode, supabase, userId, self],
  )

  const update = useCallback(
    async (id: string, patch: Partial<T>) => {
      const now = new Date().toISOString()
      // Compute the merged record from the latest items (not inside the state
      // updater, which React may run later, after the cloud write is skipped).
      const current = itemsRef.current.find(it => it.id === id)
      if (!current) return
      const merged = { ...current.data, ...patch } as T
      setItems(prev => {
        const next = prev.map(it => (it.id === id ? { ...it, data: merged, updated_at: now } : it))
        if (mode !== 'cloud') writeLocal(kind, next)
        return next
      })
      itemsRef.current = itemsRef.current.map(it => (it.id === id ? { ...it, data: merged, updated_at: now } : it))
      broadcast(kind, { op: 'upsert', item: { ...current, data: merged, updated_at: now }, from: self })
      if (mode === 'cloud') {
        const { error } = await supabase.from('user_items').update({ data: merged, updated_at: now }).eq('id', id)
        if (error) saveFailed()
      }
    },
    [kind, mode, supabase, self],
  )

  const remove = useCallback(
    async (id: string) => {
      setItems(prev => {
        const next = prev.filter(it => it.id !== id)
        if (mode !== 'cloud') writeLocal(kind, next)
        return next
      })
      broadcast(kind, { op: 'remove', id, from: self })
      if (mode === 'cloud') {
        const { error } = await supabase.from('user_items').delete().eq('id', id)
        if (error) saveFailed()
      }
    },
    [kind, mode, supabase, self],
  )

  return { items, add, update, remove, mode, loading: mode === 'loading', reload: load }
}
