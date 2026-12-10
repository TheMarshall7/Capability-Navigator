import { NextRequest, NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'
import type { AssessmentRecord } from '@/lib/assessment/report-types'
import type { Application } from '@/lib/records'
import { combineDims, constraintsFrom, preMatch, selfProfile, type MatchFactor } from '@/lib/assessment/scoring'
import { careerForTitle } from '@/lib/assessment/career-pay'
import { bigFive, type Trait } from '@/lib/assessment/personality'
import { PUBLISHED_B5_NORMS } from '@/lib/assessment/personality'
import { SIGNAL_VALUE, learnNorms, learnWeights, type ModelState, type Sample, type SignalKind, type SignalsRecord } from '@/lib/assessment/learning'

/**
 * Learns the shared matching model from everyone's real outcomes: which careers people
 * saved, dismissed, applied for, interviewed for, got and were happy in. Fits the six match
 * weights and Youbility's own Big Five averages, then saves them to model_state, which the
 * app reads everywhere. Run daily from a scheduler with `Authorization: Bearer <CRON_SECRET>`.
 * Needs SUPABASE_SERVICE_ROLE_KEY and migration 010. Stores averages only, never personal data.
 */
export const maxDuration = 300

const STAGE: Partial<Record<Application['stage'], SignalKind>> = { applied: 'apply', interviewing: 'interview', offer: 'offer' }

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const admin = adminClient()
  if (!admin) return NextResponse.json({ skipped: 'Learning not configured (no service role key)' })

  // Everything we need, grouped by person
  const byUser = new Map<string, { assessment?: AssessmentRecord; signals: { careerId: string; kind: SignalKind }[] }>()
  const get = (u: string) => { let v = byUser.get(u); if (!v) { v = { signals: [] }; byUser.set(u, v) } return v }
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from('user_items').select('user_id, kind, data, created_at').in('kind', ['assessment', 'career-signals', 'application']).order('created_at', { ascending: false }).range(from, from + 999)
    if (error || !data?.length) break
    for (const row of data) {
      const u = get(row.user_id as string)
      if (row.kind === 'assessment') { if (!u.assessment) u.assessment = row.data as AssessmentRecord }
      else if (row.kind === 'career-signals') for (const s of (row.data as SignalsRecord).signals ?? []) u.signals.push({ careerId: s.careerId, kind: s.kind })
      else if (row.kind === 'application') {
        const app = row.data as Application
        const kind = STAGE[app.stage]
        const c = kind && careerForTitle(app.title)
        if (c && kind) u.signals.push({ careerId: c.id, kind })
      }
    }
    if (data.length < 1000) break
  }
  // Real moves and how they went
  const { data: outcomes } = await admin.from('outcomes').select('user_id, made_the_move, new_role, would_recommend')
  for (const o of outcomes ?? []) {
    const c = o.new_role && careerForTitle(o.new_role as string)
    if (!c) continue
    const u = get(o.user_id as string)
    if (o.made_the_move === 'yes') u.signals.push({ careerId: c.id, kind: 'hired' })
    if (o.would_recommend === true) u.signals.push({ careerId: c.id, kind: 'happy' })
    if (o.would_recommend === false) u.signals.push({ careerId: c.id, kind: 'unhappy' })
  }

  // One sample per person and career: its factor scores for them, and the strongest outcome
  const samples: Sample[] = []
  const b5: Partial<Record<Trait, number>>[] = []
  let people = 0
  for (const u of Array.from(byUser.values())) {
    const a = u.assessment?.answers
    if (!a || !Object.keys(a).length) continue
    const traits = bigFive(a)
    if (traits) b5.push(Object.fromEntries(traits.map(t => [t.trait, t.mean])))
    if (!u.signals.length) continue
    people++
    const self = selfProfile(a)
    const dims = u.assessment?.profile?.dims ?? combineDims(self, {})
    const pm = new Map(preMatch(dims, self, { ...constraintsFrom(a), never: [] }).map(m => [m.career.id, m]))
    const experience = new Map((u.assessment?.careers ?? []).map(c => [c.id, c.factors.experience]))
    const best = new Map<string, number>()
    for (const s of u.signals) {
      const v = SIGNAL_VALUE[s.kind]
      if (!v) continue
      const cur = best.get(s.careerId)
      // the strongest evidence wins: a hire outweighs a save; an unhappy move outweighs both
      if (cur == null || Math.abs(v) > Math.abs(cur) || (v < 0 && s.kind === 'unhappy')) best.set(s.careerId, v)
    }
    for (const [id, value] of Array.from(best.entries())) {
      const m = pm.get(id)
      if (!m) continue
      samples.push({ factors: { ...m.factors, experience: experience.get(id) ?? 50 } as Record<MatchFactor, number>, value })
    }
  }

  const w = learnWeights(samples)
  const n = learnNorms(b5, PUBLISHED_B5_NORMS)
  const model: ModelState = { samples: samples.length, people, ...(w ? { weights: w.weights, trust: w.trust } : {}), ...(n ? { norms: n.norms } : {}) }
  const { error } = await admin.from('model_state').upsert({ id: 'match', data: model, updated_at: new Date().toISOString() })
  if (error) return NextResponse.json({ error: 'Could not save the model. Has migration 010 been run?' }, { status: 500 })
  return NextResponse.json({ ok: true, samples: samples.length, people, learnedWeights: !!w, learnedNorms: !!n })
}
