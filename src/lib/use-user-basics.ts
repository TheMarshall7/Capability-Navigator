'use client'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase-browser'

export interface UserBasics {
  ready: boolean
  userId: string | null
  name: string
  role: string
  pathways: { id: string; title: string; overlap: number; missing: string[] }[]
  topPathway: string
  capabilities: string[]
}

function parseRole(v: unknown): string {
  if (typeof v !== 'string') return v ? String(v) : ''
  try {
    const p = JSON.parse(v)
    return typeof p === 'string' ? p : String(p ?? '')
  } catch {
    return v
  }
}

/** Light-weight snapshot of the signed-in user's profile for prefilling forms. */
export function useUserBasics(): UserBasics {
  const supabase = useMemo(() => createClient(), [])
  const [state, setState] = useState<UserBasics>({ ready: false, userId: null, name: '', role: '', pathways: [], topPathway: '', capabilities: [] })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('no user')
        const [{ data: u }, { data: p }, { data: r }, { data: rep }] = await Promise.all([
          supabase.from('users').select('name').eq('id', user.id).maybeSingle(),
          supabase.from('career_pathways').select('id, title, capability_overlap, missing_skills_json').eq('user_id', user.id).order('capability_overlap', { ascending: false }),
          supabase.from('questionnaire_answers').select('answer_value').eq('user_id', user.id).eq('question_key', 'role').maybeSingle(),
          supabase.from('capability_reports').select('core_capabilities_json').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
        ])
        if (cancelled) return
        const pathways = (p ?? []).map(x => ({ id: x.id, title: x.title, overlap: x.capability_overlap, missing: x.missing_skills_json || [] }))
        setState({
          ready: true,
          userId: user.id,
          name: u?.name || user.email?.split('@')[0] || '',
          role: parseRole(r?.answer_value),
          pathways,
          topPathway: pathways[0]?.title || '',
          capabilities: (rep?.core_capabilities_json || []).map((c: { title: string }) => c.title),
        })
      } catch {
        if (!cancelled) setState(s => ({ ...s, ready: true }))
      }
    })()
    return () => {
      cancelled = true
    }
  }, [supabase])

  return state
}
