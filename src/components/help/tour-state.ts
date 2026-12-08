'use client'
import { createClient } from '@/lib/supabase-browser'

// Which tours/guides a person has already seen. Kept in localStorage for speed and
// saved to the signed in user's profile (auth user metadata) so it follows them across devices.
const KEY = 'yb-tours-seen'
const PROFILE_FIELD = 'seen_guides'

const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
const write = (ids: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(Array.from(new Set(ids)))) } catch { /* ignore */ } }

async function pushToProfile(ids: string[]) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.auth.updateUser({ data: { [PROFILE_FIELD]: ids } })
  } catch { /* offline or signed out: the local copy still works */ }
}

let synced: Promise<void> | null = null
/** Merge what the profile says has been seen into this browser. Safe to call repeatedly. */
export function syncSeenFromProfile(): Promise<void> {
  if (!synced) {
    synced = (async () => {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { synced = null; return }
        const remote = user.user_metadata?.[PROFILE_FIELD]
        const remoteIds = Array.isArray(remote) ? remote.filter((x): x is string => typeof x === 'string') : []
        const local = read()
        const merged = Array.from(new Set([...remoteIds, ...local]))
        write(merged)
        if (merged.length !== remoteIds.length) await pushToProfile(merged)
      } catch { synced = null }
    })()
  }
  return synced
}

export const hasSeenTour = (id: string) => read().includes(id)
export const markTourSeen = (id: string) => {
  if (read().includes(id)) return
  const next = Array.from(new Set([...read(), id]))
  write(next)
  void pushToProfile(next)
}
export const resetAllTours = () => {
  try { localStorage.removeItem(KEY) } catch { /* ignore */ }
  void pushToProfile([])
}
export const toursDisabled = () => { try { return localStorage.getItem('yb-tours-off') === '1' } catch { return false } }
export const setToursDisabled = (v: boolean) => { try { v ? localStorage.setItem('yb-tours-off', '1') : localStorage.removeItem('yb-tours-off') } catch { /* ignore */ } }
