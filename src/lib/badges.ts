'use client'
import { createClient } from '@/lib/supabase-browser'

export interface Badge {
  id: string
  holder_name: string
  capability: string
  pathway: string
  score: number
  evidence: { title?: string; task?: string; answerExcerpt?: string }
  mentor_confirmations: number
  issued_at: string
  local?: boolean
}

const LOCAL = 'yb-badges'
const readLocal = (): Badge[] => { try { return JSON.parse(localStorage.getItem(LOCAL) || '[]') } catch { return [] } }
const writeLocal = (b: Badge[]) => { try { localStorage.setItem(LOCAL, JSON.stringify(b)) } catch { /* ignore */ } }

export async function listBadges(): Promise<Badge[]> {
  const supabase = createClient()
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error()
    const { data, error } = await supabase.from('badges').select('*').eq('user_id', user.id).order('issued_at', { ascending: false })
    if (error) throw error
    return [...(data as Badge[]), ...readLocal()]
  } catch {
    return readLocal()
  }
}

export async function issueBadge(b: Omit<Badge, 'id' | 'issued_at' | 'mentor_confirmations' | 'local'>): Promise<Badge> {
  const supabase = createClient()
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error()
    const { data, error } = await supabase.from('badges').insert({ ...b, user_id: user.id }).select('*').single()
    if (error) throw error
    return data as Badge
  } catch {
    const badge: Badge = { ...b, id: `local-${Date.now()}`, issued_at: new Date().toISOString(), mentor_confirmations: 0, local: true }
    writeLocal([badge, ...readLocal()])
    return badge
  }
}
