'use client'
import { useMemo } from 'react'
import { useItems } from '@/lib/use-items'
import type { Application, CheckIn, PracticeRecord, Sprint } from '@/lib/records'

export interface NudgeItem { id: string; text: string; href: string; tone: 'info' | 'warn' | 'cheer' }

/** Proactive, rule-based nudges computed from the user's own activity. */
export function useNudges(): NudgeItem[] {
  const apps = useItems<Application>('application')
  const checkins = useItems<CheckIn>('checkin')
  const sprints = useItems<Sprint>('sprint')
  const practice = useItems<PracticeRecord>('practice')

  return useMemo(() => {
    if ([apps, checkins, sprints, practice].some(x => x.loading)) return []
    const out: NudgeItem[] = []
    const today = new Date().toISOString().slice(0, 10)
    const dayMs = 864e5

    const overdue = apps.items.filter(a => a.data.followUp && a.data.followUp <= today && !['offer', 'rejected'].includes(a.data.stage))
    if (overdue.length) out.push({ id: 'followup', text: `${overdue.length} application follow-up${overdue.length > 1 ? 's are' : ' is'} due`, href: '/tracker', tone: 'warn' })

    const lastCheck = checkins.items[0]
    if (!lastCheck || Date.now() - new Date(lastCheck.created_at).getTime() > 7 * dayMs)
      out.push({ id: 'checkin', text: 'Time for your weekly check-in with your coach', href: '/checkin', tone: 'info' })

    const active = sprints.items.find(s => s.data.days.some(d => !d.done))
    if (active && new Date(active.updated_at).toISOString().slice(0, 10) !== today)
      out.push({ id: 'sprint', text: `Today’s ${active.data.skill} sprint task is waiting (15 min)`, href: '/sprints', tone: 'info' })

    if (!practice.items.some(p => p.data.date === today))
      out.push({ id: 'drill', text: 'Keep your streak: a 5-minute drill today', href: '/practice', tone: 'info' })

    const weekAgo = Date.now() - 7 * dayMs
    const appliedThisWeek = apps.items.filter(a => a.data.stage !== 'saved' && new Date(a.data.appliedAt || a.created_at).getTime() > weekAgo).length
    if (apps.items.length && appliedThisWeek === 0)
      out.push({ id: 'apply', text: 'No applications this week, find a good match', href: '/jobs', tone: 'info' })
    if (apps.items.some(a => a.data.stage === 'interviewing'))
      out.push({ id: 'interview', text: 'You have an interview in progress, practise your answers', href: '/interview', tone: 'cheer' })

    return out
  }, [apps, checkins, sprints, practice])
}
