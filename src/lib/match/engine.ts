import 'server-only'
import { referencePayBlock } from '@/lib/assessment/career-pay'
import { createHash } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import { aiJson, contextBlock, getUserContext, baseSystem, type UserContext } from '@/lib/tools/server'
import { escoSkillsForRole } from '@/lib/grounding'
import { QUALITY_RUBRIC } from '@/lib/ai/quality'
import { careerForTitle } from '@/lib/assessment/career-pay'
import { combineDims, constraintsFrom, preMatch, selfProfile } from '@/lib/assessment/scoring'
import type { AssessmentRecord } from '@/lib/assessment/report-types'
import { assessmentFingerprint } from '@/lib/assessment/digest'
import { personalAdjust, type SignalsRecord } from '@/lib/assessment/learning'
import { loadModel } from '@/lib/assessment/model-server'
import { CAREERS } from '@/lib/assessment/careers'

const CAREER_BY_ID = new Map(CAREERS.map(c => [c.id, c]))
import { distanceScore, fitScore, type ComponentKey, type CostBand, type MatchReport, type PathwayMatch } from './types'

export interface PathwayRow {
  id: string
  title: string
  match_reason: string | null
  capability_overlap: number | null
  missing_skills_json: string[] | null
  difficulty: string | null
  estimated_transition_time: string | null
}

const KIND = 'match_report'

export async function loadPathways(supabase: SupabaseClient, userId: string): Promise<PathwayRow[]> {
  const { data } = await supabase
    .from('career_pathways')
    .select('id, title, match_reason, capability_overlap, missing_skills_json, difficulty, estimated_transition_time')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
  return (data ?? []) as PathwayRow[]
}

/** What the assessment and career signals add to the hash: a coarse fingerprint, see digest.ts. */
async function assessmentBits(supabase: SupabaseClient, userId: string) {
  const [a, s] = await Promise.all([
    supabase.from('user_items').select('data').eq('user_id', userId).eq('kind', 'assessment').order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('user_items').select('data').eq('user_id', userId).eq('kind', 'career-signals').order('created_at', { ascending: false }).limit(1).maybeSingle(),
  ])
  const rec = a.data?.data as AssessmentRecord | undefined
  const signals = (s.data?.data as SignalsRecord | undefined)?.signals ?? []
  return { rec, signals, fingerprint: assessmentFingerprint(rec, signals) }
}

/**
 * Changes whenever anything the score depends on changes: that is what triggers a re-rank.
 * The assessment counts through its fingerprint (results, not every answer), so a daily
 * question that doesn't change a result doesn't trigger a new AI re-score.
 */
export function inputHash(ctx: UserContext, pathways: PathwayRow[], fingerprint = ''): string {
  const h = createHash('sha256')
  const brain = ctx.brain.replace(/FROM THEIR CAREER DISCOVERY ASSESSMENT[\s\S]*?(?=\n\n|$)/, '').replace(/WHAT THEY'VE DONE WITH CAREERS:[\s\S]*?(?=\n\n|$)/, '')
  h.update(JSON.stringify({ p: pathways.map(p => [p.id, p.title]), c: ctx.capabilities.map(c => c.title), cv: ctx.cvText.length, b: brain, r: ctx.role, n: ctx.country, a: fingerprint }))
  return h.digest('hex').slice(0, 16)
}

export async function loadReport(supabase: SupabaseClient, userId: string) {
  const { data } = await supabase.from('user_items').select('id, data').eq('user_id', userId).eq('kind', KIND).order('created_at', { ascending: false }).limit(1).maybeSingle()
  return data as { id: string; data: MatchReport } | null
}

const S = { type: 'string' }
const N = { type: 'number' }
const comp = { type: 'object', properties: { score: N, reason: S }, required: ['score', 'reason'], additionalProperties: false }
const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['matches'],
  properties: {
    matches: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['index', 'skills', 'experience', 'qualifications', 'fit', 'evidence', 'skillsGap', 'monthsLow', 'monthsHigh', 'costBand', 'costNote', 'payChangePct', 'payNote', 'summary'],
        properties: {
          index: N,
          skills: comp, experience: comp, qualifications: comp, fit: comp,
          evidence: {
            type: 'array',
            items: { type: 'object', additionalProperties: false, required: ['you', 'role', 'strength'], properties: { you: S, role: S, strength: { type: 'string', enum: ['strong', 'partial', 'gap'] } } },
          },
          skillsGap: { type: 'array', items: S },
          monthsLow: N, monthsHigh: N,
          costBand: { type: 'string', enum: ['none', 'low', 'medium', 'high'] },
          costNote: S,
          payChangePct: { type: ['number', 'null'] },
          payNote: S,
          summary: S,
        },
      },
    },
  },
}

const SYSTEM_TASK = `TASK, explainable career matching.
For each numbered pathway, score how well THIS person matches it and SHOW THE EVIDENCE. Judge by what they actually did (responsibilities, results), never by job titles.
For each pathway return:
- skills / experience / qualifications / fit: score 0-100 each with a one-sentence reason naming specifics.
  skills = share of the role's core skills (use the OFFICIAL SKILLS list when given) their experience demonstrates.
  experience = how close their real day-to-day work is to this role's day-to-day work.
  qualifications = 100 if no formal requirement or already met; lower if a credential is usually REQUIRED (not just preferred) and missing.
  fit = match with their values, energy, constraints and goals from memory, AND with their Career Discovery Assessment when given: roles whose Interest Code shares their top letters, and whose working conditions suit their measured working style, fit better; say which in the reason (50 if nothing is known). Measured personality (Big Five traits and the 16-type personality test) may inform fit (e.g. a very reserved person and a role that is all cold-calling). Enneagram results and self-reported 16-type personality types must NOT change any score.
- evidence: 4-6 lines. "you" = something they actually did, quoted or closely paraphrased from their CV, answers or memory (never invented), written as an action without starting with "You" (e.g. "Taught audio production classes at Western University"). "role" = the matching requirement of the role. strength = strong / partial / gap. Include at least one "gap" line if any real gap exists.
- skillsGap: the specific skills still to build (0-6 short items).
- monthsLow/monthsHigh: realistic months until job-ready if they work on it part-time.
- costBand + costNote: retraining cost (none/low/medium/high) with what it is for, e.g. "Optional £300 certificate".
- payChangePct: typical change from their current/most recent pay to entry pay in this role, as a whole-number percent (negative = pay cut). null if their pay is unknown. payNote: one line, labelled "estimate" unless live data was given.
- summary: one plain-English sentence: the honest verdict.
Be calibrated: most career changers score 35-75. Do not inflate.`

/**
 * Deterministic person fit for each pathway that maps to a library career: interests
 * (Holland congruence), working style and personality, values and motivation. Same
 * rules as the assessment's career matching. Empty when they haven't taken the assessment.
 */
async function assessmentFit(bits: Awaited<ReturnType<typeof assessmentBits>>, titles: string[]) {
  const answers = bits.rec?.answers
  const out = new Map<string, { score: number; reason: string }>()
  if (!answers || !Object.keys(answers).length) return out
  const self = selfProfile(answers)
  const all = preMatch(combineDims(self, {}), self, { ...constraintsFrom(answers), never: [] })
  for (const t of titles) {
    const career = careerForTitle(t)
    const m = career && all.find(x => x.career.id === career.id)
    if (!m) continue
    // their own signals (saved, applied, not for me) move it too
    const adj = bits.signals.length ? personalAdjust(bits.signals, CAREER_BY_ID, career!) : { delta: 0, why: [] as string[] }
    const gone = bits.signals.some(s => s.kind === 'dismiss' && s.careerId === career!.id)
    const score = Math.max(0, Math.min(100, Math.round(m.factors.interests * 0.35 + m.factors.style * 0.35 + m.factors.values * 0.3) + adj.delta - (gone ? 30 : 0)))
    out.set(t, { score, reason: `Assessment fit ${score}: ${m.notes.interests.split('. Uses')[0]}. ${m.notes.style} ${m.notes.values}${adj.why.length ? ` Adjusted ${adj.delta > 0 ? '+' : ''}${adj.delta}: ${adj.why.join('; ')}.` : ''}${gone ? ' They said this career is not for them.' : ''}` })
  }
  return out
}

export async function generateReport(supabase: SupabaseClient, userId: string): Promise<{ ok: true; report: MatchReport } | { ok: false; error: string }> {
  const [ctx, pathways, bits] = await Promise.all([getUserContext(supabase, userId), loadPathways(supabase, userId), assessmentBits(supabase, userId), loadModel(supabase)])
  if (!pathways.length) return { ok: false, error: 'No pathways yet. Complete your capability profile first.' }
  const list = pathways.slice(0, 8)

  const [escos, personFit] = await Promise.all([
    Promise.all(list.map(p => escoSkillsForRole(p.title).catch(() => null))),
    Promise.resolve().then(() => assessmentFit(bits, list.map(p => p.title))).catch(() => new Map<string, { score: number; reason: string }>()),
  ])
  // One small call per pathway, all in parallel: much faster than one big call
  const system = `${baseSystem(ctx.country)}

${SYSTEM_TASK}

${QUALITY_RUBRIC}

Return ONLY JSON matching the schema, with exactly one entry (index 0).`
  const person = `THE PERSON:
${contextBlock(ctx, ['role', 'profile', 'cv'])}`
  const results = await Promise.all(list.map(async (p, i) => {
    const e = escos[i]
    const payRef = referencePayBlock([p.title, ctx.role], ctx.country || undefined)
    const text = `#0 ${p.title}${p.match_reason ? `
   Original reason: ${p.match_reason}` : ''}${e?.essential.length ? `
   OFFICIAL SKILLS (ESCO "${e.occupation}"): ${e.essential.slice(0, 18).join('; ')}` : ''}${payRef ? `
${payRef}
For payChangePct and payNote, compare the published figures for the person's current role and this role, and say they are typical figures. Use null if either figure is missing.` : ''}`
    const r = await aiJson<Record<string, unknown>>(
      system,
      `PATHWAY:
${text}

${person}`,
      raw => {
        const m = (raw as { matches?: unknown })?.matches
        return Array.isArray(m) && m[0] && typeof m[0] === 'object' ? (m[0] as Record<string, unknown>) : null
      },
      { tier: 'fast', responseSchema: SCHEMA, temperature: 0.3, maxOutputTokens: 5000, timeoutMs: 30_000, totalTimeoutMs: 50_000, maxAttempts: 2 },
    )
    return r.ok ? { ...r.data, index: i } : null
  }))
  const ok = results.filter(Boolean) as Record<string, unknown>[]
  if (!ok.length) return { ok: false, error: 'The AI took too long to score your pathways. Please press Re-check.' }
  const res = { data: { matches: ok } }

  const num = (v: unknown, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d)
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const matches: PathwayMatch[] = []
  for (const raw of res.data.matches) {
    const p = list[num(raw.index, -1)]
    if (!p || matches.some(m => m.pathwayId === p.id)) continue
    const components = (['skills', 'experience', 'qualifications', 'fit'] as ComponentKey[]).map(key => {
      const c = (raw[key] || {}) as Record<string, unknown>
      const ai = Math.max(0, Math.min(100, Math.round(num(c.score, 50))))
      const algo = key === 'fit' ? personFit.get(p.title) : undefined
      // Fit = half the AI's read of goals and constraints, half the fixed-rule assessment fit
      return algo
        ? { key, score: Math.round(ai * 0.5 + algo.score * 0.5), reason: `${str(c.reason)} ${algo.reason}`.trim() }
        : { key, score: ai, reason: str(c.reason) }
    })
    const ev = Array.isArray(raw.evidence) ? (raw.evidence as Record<string, unknown>[]) : []
    const base = {
      skillsGap: Array.isArray(raw.skillsGap) ? (raw.skillsGap as unknown[]).map(str).filter(Boolean).slice(0, 8) : [],
      monthsLow: Math.max(0, Math.round(num(raw.monthsLow, 3))),
      monthsHigh: Math.max(1, Math.round(num(raw.monthsHigh, 9))),
      costBand: (['none', 'low', 'medium', 'high'].includes(str(raw.costBand)) ? str(raw.costBand) : 'low') as CostBand,
      costNote: str(raw.costNote),
      payChangePct: raw.payChangePct == null || !Number.isFinite(Number(raw.payChangePct)) ? null : Math.round(Number(raw.payChangePct)),
      payNote: str(raw.payNote),
    }
    if (base.monthsHigh < base.monthsLow) base.monthsHigh = base.monthsLow
    matches.push({
      pathwayId: p.id,
      title: p.title,
      fit: fitScore(components),
      previousFit: p.capability_overlap ?? 0,
      components,
      evidence: ev.map(e => ({ you: str(e.you).replace(/^you\s+/i, '').replace(/^./, c => c.toUpperCase()), role: str(e.role), strength: (['strong', 'partial', 'gap'].includes(str(e.strength)) ? str(e.strength) : 'partial') as 'strong' })).filter(e => e.you && e.role).slice(0, 7),
      distance: { ...base, ...distanceScore(base) },
      summary: str(raw.summary),
      escoOccupation: escos[list.indexOf(p)]?.occupation,
    })
  }
  if (!matches.length) return { ok: false, error: 'The AI did not return usable scores. Please try again.' }

  const sources = ['Your profile, CV and Youbility memory']
  if (escos.some(Boolean)) sources.push('Official skills lists (ESCO)')
  if (personFit.size) sources.push('Your Career Discovery Assessment (interests, personality, values)')
  const report: MatchReport = { generatedAt: new Date().toISOString(), inputHash: inputHash(ctx, pathways, bits.fingerprint), matches, sources }

  // Save the report, then re-rank: the explained score becomes the pathway's overlap everywhere in the app
  const existing = await loadReport(supabase, userId)
  if (existing) await supabase.from('user_items').update({ data: report, updated_at: report.generatedAt }).eq('id', existing.id)
  else await supabase.from('user_items').insert({ user_id: userId, kind: KIND, data: report })
  await Promise.all(matches.map(m => supabase.from('career_pathways').update({ capability_overlap: m.fit }).eq('id', m.pathwayId).eq('user_id', userId)))

  return { ok: true, report }
}

export async function reportStatus(supabase: SupabaseClient, userId: string) {
  const [ctx, pathways, saved, bits] = await Promise.all([getUserContext(supabase, userId), loadPathways(supabase, userId), loadReport(supabase, userId), assessmentBits(supabase, userId)])
  const hash = inputHash(ctx, pathways, bits.fingerprint)
  return { report: saved?.data ?? null, stale: !saved || saved.data.inputHash !== hash, hasPathways: pathways.length > 0 }
}
