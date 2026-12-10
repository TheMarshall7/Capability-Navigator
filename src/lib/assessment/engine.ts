import 'server-only'
import { aiJson, baseSystem, type UserContext } from '@/lib/tools/server'
import { escoSkillsForRole } from '@/lib/grounding'
import { searchPostings } from '@/lib/live-jobs'
import { adzunaCountry } from '@/lib/grounding'
import { PAY_SOURCE, referencePayFor } from './career-pay'
import { DIMENSIONS, FREQUENCY, INTERESTS, LIKES_ITEMS, LIKES_SCALE, QUESTIONS, SECTIONS, STYLE_AXES, type Answers, type Dim, type StyleAxis } from './questions'
import { combineDims, constraintsFrom, difficultyLabel, exampleText, finalScore, hollandProfile, preMatch, selfProfile, type DimEvidence, type DimResult, type MatchFactor } from './scoring'
import type { CareerRec, ProfileResults } from './report-types'
import { ENNEAGRAM_TYPES, enneagramLabel, personality as measurePersonality } from './personality'
import { CAREERS } from './careers'
import { dismissedIds, personalAdjust, type CareerSignal } from './learning'

const CAREER_BY_ID = new Map(CAREERS.map(c => [c.id, c]))
import { discLabel } from './disc'

const S = { type: 'string' }
const SA = { type: 'array', items: S }
const obj = (properties: Record<string, unknown>, required: string[]) => ({ type: 'object', properties, required, additionalProperties: false })

/** The memory block includes the previous assessment; drop it so a new profile isn't judged against the old one. */
const withoutAssessment = (brain: string) => brain.replace(/FROM THEIR CAREER DISCOVERY ASSESSMENT[\s\S]*?(?=\n\n|$)/, '').trim()

const SELF_TYPE_IDS = ['a_mbti', 'a_enneagram', 'a_disc']

/** Myers-Briggs / Enneagram types the person chose to share (self-reported, never scored). */
export function selfTypes(a: Answers): { mbti?: string; enneagram?: string } {
  const one = (id: string) => (Array.isArray(a[id]) ? (a[id] as string[])[0] : undefined) || undefined
  const out: { mbti?: string; enneagram?: string } = {}
  const mbti = one('a_mbti'), enneagram = one('a_enneagram')
  if (mbti) out.mbti = mbti
  if (enneagram) out.enneagram = enneagram
  return out
}

/** Measured personality as one line for prompts. */
export function personalityText(p: ReturnType<typeof measurePersonality>): string {
  if (!p) return ''
  const parts: string[] = []
  if (p.bigFive) parts.push(`Big Five ${p.bigFive.map(t => `${t.name} ${t.score} (${t.compared} than most)`.replace('average than most', 'about average')).join(', ')}`)
  if (p.type?.source === 'self') parts.push(`four-letter type ${p.type.code} (entered by them, letter strengths unknown)`)
  else if (p.type) parts.push(`four-letter type ${p.type.code} (${Object.values(p.type.percents).map(pc => Object.entries(pc).map(([l, v]) => `${l} ${v}%`).join('/')).join(', ')}; from ${p.type.answered} forced-choice pairs, MBTI-style self-assessment, not the official MBTI)`)
  else if (p.style) parts.push(`four-letter style ${p.style.code} (${p.style.letters.map(l => `${l.letter} ${l.strength}`).join(', ')}; estimated from the Big Five, not an MBTI result)`)
  if (p.disc) parts.push(`DISC-style ${discLabel(p.disc)} (${p.disc.source === 'self' ? 'entered by them' : p.disc.source === 'bigfive' ? 'estimated from the Big Five' : `D ${p.disc.scores.D}, I ${p.disc.scores.I}, S ${p.disc.scores.S}, C ${p.disc.scores.C} from 28 most/least word groups`}; not Everything DiSC)`)
  if (p.enneagram) parts.push(`Enneagram ${enneagramLabel(p.enneagram)} ${ENNEAGRAM_TYPES[p.enneagram.type].name}${p.enneagram.source === 'self' ? ' (entered by them)' : ''}${p.enneagram.close ? `, close to Type ${p.enneagram.close}` : ''}`)
  return parts.join('; ')
}

/** Answers as readable text, grouped by section, for the AI to interpret. */
export function answersText(a: Answers): string {
  return SECTIONS.map(sec => {
    const lines = QUESTIONS.filter(q => q.section === sec.id).map(q => {
      const v = a[q.id]
      if (v == null || v === '' || q.type === 'cv' || SELF_TYPE_IDS.includes(q.id)) return null
      let text = ''
      if (q.type === 'example') text = exampleText(v)
      else if (q.type === 'grid' || q.type === 'pairs' || q.type === 'mostleast') return null // personality grids are summarised as MEASURED PERSONALITY
      else if (q.type === 'likes') text = LIKES_ITEMS.map(i => { const r = LIKES_SCALE.find(x => x.id === (v as Record<string, string>)[i.id]); return r ? `${i.label}: ${r.label}` : '' }).filter(Boolean).join('; ')
      else if (q.type === 'frequency') text = v === 'na' ? 'Not experienced' : FREQUENCY[Number(v)] ?? ''
      else if (q.type === 'scale') text = `${v}/5 (${q.ends?.[0]} → ${q.ends?.[1]})`
      else if (Array.isArray(v)) text = v.map(id => q.options?.find(o => o.id === id)?.label ?? id).join(q.type === 'rank' ? ' > ' : ', ')
      else text = q.options?.find(o => o.id === v)?.label ?? String(v)
      return text ? `- ${q.prompt}\n  ${text.slice(0, 1200)}` : null
    }).filter(Boolean)
    return lines.length ? `## ${sec.title}\n${lines.join('\n')}` : ''
  }).filter(Boolean).join('\n\n')
}

const PROFILE_SCHEMA = obj({
  evidence: obj(Object.fromEntries((Object.keys(DIMENSIONS) as Dim[]).map(d => [d, obj({ score: { type: ['number', 'null'] }, quotes: SA, why: S }, ['score', 'quotes', 'why'])])), Object.keys(DIMENSIONS)),
  capabilities: { type: 'array', items: obj({ name: S, description: S, evidence: SA, status: { type: 'string', enum: ['demonstrated', 'self-reported'] }, confidence: { type: 'string', enum: ['high', 'medium', 'low'] }, industries: SA }, ['name', 'description', 'evidence', 'status', 'confidence', 'industries']) },
  experienceSummary: S,
  demonstrates: SA,
  transferable: { type: 'array', items: obj({ capability: S, industries: SA, roles: SA }, ['capability', 'industries', 'roles']) },
  hidden: { type: 'array', items: obj({ title: S, why: S }, ['title', 'why']) },
  workStyleSummary: S,
  bestWhen: SA,
  watchOut: SA,
  motivationSummary: S,
}, ['evidence', 'capabilities', 'experienceSummary', 'demonstrates', 'transferable', 'hidden', 'workStyleSummary', 'bestWhen', 'watchOut', 'motivationSummary'])

export async function buildProfile(answers: Answers, ctx: UserContext): Promise<{ ok: true; profile: ProfileResults } | { ok: false; error: string }> {
  const self = selfProfile(answers)
  const k = constraintsFrom(answers)
  const styleText = (Object.keys(STYLE_AXES) as StyleAxis[]).map(a => `${STYLE_AXES[a][0]} ↔ ${STYLE_AXES[a][1]}: ${self.style[a].toFixed(2)}`).join('; ')
  const interestText = Object.entries(self.interests).sort((a, b) => b[1] - a[1]).map(([i, v]) => `${INTERESTS[i as keyof typeof INTERESTS]} ${v}`).join(', ')
  const holland = hollandProfile(self.interests)
  const types = selfTypes(answers)
  const pers = measurePersonality(answers)
  const persText = personalityText(pers)
  const typesText = [types.mbti && `Myers-Briggs ${types.mbti}`, types.enneagram && `Enneagram Type ${types.enneagram}`].filter(Boolean).join(', ')

  const res = await aiJson<Record<string, unknown>>(
    `${baseSystem(k.country === 'Other' ? undefined : k.country)}

TASK: interpret a Career Discovery Assessment. You INTERPRET EVIDENCE; you never invent scores, qualifications, salaries or claims.
1. evidence: for each dimension (an=Analytical thinking, cr=Creative thinking, so=Social intelligence, ex=Execution, le=Leadership, ad=Adaptability) rate ONLY what the written examples, achievements, responsibilities and CV DEMONSTRATE (0-100). quotes = 1-3 short quotes or close paraphrases of the person's own words that prove it. If there is no real evidence for a dimension, score = null and quotes = [] (unknown, NOT weak). why = one sentence like "Rated highly because you described resolving customer disputes and training staff."
2. capabilities: 8-12 specific capabilities hidden underneath their job titles (e.g. "Conflict resolution", "Inventory management", "Training new staff"). status "demonstrated" only if backed by a specific example; otherwise "self-reported". evidence = their own words. industries = 2-4 other industries where this transfers.
3. experienceSummary: 2-3 sentences on what their history actually demonstrates. demonstrates: 4-6 short points.
4. transferable: 4-6 rows mapping a capability to other industries and 2-3 example roles.
5. hidden: 2-4 strengths they may be overlooking, with why.
6. workStyleSummary: 2-3 sentences describing how they prefer to work, consistent with the COMPUTED STYLE given (do not contradict it). This is a working-style profile, never a personality label or type. If SELF-REPORTED TYPES are given, you may refer to them once, in their own words (e.g. "which fits how you describe yourself as an INFJ"), but never treat them as evidence, never infer anything from them that the answers don't show, and never say a type suits or rules out any career. If they don't fit the computed style, trust the computed style and don't comment on the mismatch. MEASURED PERSONALITY (Big Five) is real evidence about how they work: use it in workStyleSummary, bestWhen and watchOut (e.g. high conscientiousness → clear plans and deadlines; low extraversion → focused, quieter work), always kindly, never as a limit. Do not mention emotional sensitivity in the summary. The four-letter type (tested or entered by them) counts as evidence of how they work too. The Enneagram may colour bestWhen and watchOut wording. bestWhen: 3 conditions they work best in. watchOut: 2 things to watch for in their next role.
7. motivationSummary: 2 sentences on what energises them, consistent with the COMPUTED INTERESTS. You may name their Holland code (given below) once.
Use their exact numbers when they gave them. Plain English.`,
    `ASSESSMENT ANSWERS:\n${answersText(answers)}\n\nCOMPUTED STYLE (-1..1): ${styleText}\nCOMPUTED INTERESTS (0-100): ${interestText}\nHOLLAND CODE: ${holland.code} (${holland.types.slice(0, 3).map(t => t.name).join(', ')})\nSELF-REPORTED TYPES: ${typesText || 'none'}\nMEASURED PERSONALITY: ${persText || 'not taken'}\n\nCV (truncated):\n${ctx.cvText.slice(0, 5000) || 'none provided'}\n\nOTHER THINGS THEY HAVE TOLD YOUBILITY:\n${withoutAssessment(ctx.brain).slice(0, 1500) || 'none'}`,
    raw => (raw && typeof raw === 'object' && (raw as Record<string, unknown>).evidence ? (raw as Record<string, unknown>) : null),
    { tier: 'pro', responseSchema: PROFILE_SCHEMA, temperature: 0.3, maxOutputTokens: 8000, timeoutMs: 30_000, totalTimeoutMs: 56_000, maxAttempts: 2 },
  )
  if (!res.ok) return { ok: false, error: res.error }
  const r = res.data
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const arr = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : [])
  const objs = (v: unknown) => (Array.isArray(v) ? (v as Record<string, unknown>[]) : [])

  const evRaw = (r.evidence ?? {}) as Record<string, { score: number | null; quotes: string[]; why: string }>
  const ev: Partial<Record<Dim, DimEvidence>> = {}
  const why: Partial<Record<Dim, string>> = {}
  for (const d of Object.keys(DIMENSIONS) as Dim[]) {
    const e = evRaw[d]
    if (!e) continue
    const sc = e.score == null || !Number.isFinite(Number(e.score)) ? null : Math.max(0, Math.min(100, Math.round(Number(e.score))))
    ev[d] = { score: sc, quotes: arr(e.quotes) }
    why[d] = str(e.why)
  }
  const dims = combineDims(self, ev, why)
  for (const d of dims) if (!d.why) d.why = d.status === 'unknown' ? 'Not enough information yet. This is unknown, not a weakness.' : `Based on your answers to: ${self.dims[d.key].sources.slice(0, 2).join('; ')}.`

  const boundaries = [
    k.country && `Working in ${k.country}`,
    k.mode && k.mode !== 'any' && `${{ remote: 'Fully remote', hybrid: 'Hybrid', onsite: 'In person' }[k.mode] ?? k.mode} work`,
    k.payCut === 'no' ? 'Must keep current income' : k.payCut === 'small' ? 'Small temporary pay cut at most' : k.payCut === 'yes' ? 'Open to a temporary pay cut' : '',
    k.retrain === 'short' ? 'Short courses only' : k.retrain === 'year' ? 'Up to a year of part-time retraining' : k.retrain === 'formal' ? 'Open to a full qualification' : '',
    `Ready within about ${k.monthsAvailable >= 36 ? 'a flexible timeframe' : `${k.monthsAvailable} months`}`,
    k.salary && `Target pay: ${k.salary}`,
    k.never.length ? `Excluding: ${k.never.join(', ')}` : '',
  ].filter(Boolean) as string[]

  const list = (id: string) => (Array.isArray(answers[id]) ? (answers[id] as string[]) : [])
  return {
    ok: true,
    profile: {
      generatedAt: new Date().toISOString(),
      workStyle: {
        summary: str(r.workStyleSummary), bestWhen: arr(r.bestWhen), watchOut: arr(r.watchOut),
        axes: (Object.keys(STYLE_AXES) as StyleAxis[]).map(a => ({ axis: a, left: STYLE_AXES[a][0], right: STYLE_AXES[a][1], value: Math.round(self.style[a] * 100) / 100 })),
      },
      dims,
      capabilities: objs(r.capabilities).map(c => ({
        name: str(c.name), description: str(c.description), evidence: arr(c.evidence).slice(0, 3),
        status: (str(c.status) === 'demonstrated' && arr(c.evidence).length ? 'demonstrated' : 'self-reported') as 'demonstrated' | 'self-reported',
        confidence: (['high', 'medium', 'low'].includes(str(c.confidence)) ? str(c.confidence) : 'medium') as 'medium',
        industries: arr(c.industries).slice(0, 4),
      })).filter(c => c.name).slice(0, 12),
      experience: { summary: str(r.experienceSummary), demonstrates: arr(r.demonstrates).slice(0, 6) },
      transferable: objs(r.transferable).map(t => ({ capability: str(t.capability), industries: arr(t.industries).slice(0, 4), roles: arr(t.roles).slice(0, 3) })).filter(t => t.capability).slice(0, 6),
      hidden: objs(r.hidden).map(h => ({ title: str(h.title), why: str(h.why) })).filter(h => h.title).slice(0, 4),
      motivation: {
        summary: str(r.motivationSummary),
        interests: (Object.entries(self.interests) as [keyof typeof INTERESTS, number][]).sort((a, b) => b[1] - a[1]).map(([key, score]) => ({ key, label: INTERESTS[key], score })),
        values: list('c_values'), more: list('c_more'), less: list('c_less'),
      },
      boundaries,
      ...(types.mbti || types.enneagram ? { selfTypes: types } : {}),
      ...(pers ? { personality: pers } : {}),
    },
  }
}

// ── Careers ──────────────────────────────────────────────────────────────────

const CAREER_SCHEMA = obj({
  experience: obj({ score: { type: 'number' }, reason: S }, ['score', 'reason']),
  why: S,
  have: SA,
  develop: { type: 'array', items: obj({ skill: S, kind: { type: 'string', enum: ['quick', 'formal'] } }, ['skill', 'kind']) },
  mandatory: S,
  entry: S,
  d30: SA, d60: SA, d90: SA,
}, ['experience', 'why', 'have', 'develop', 'mandatory', 'entry', 'd30', 'd60', 'd90'])

export async function buildCareers(answers: Answers, dims: DimResult[], capabilities: string[], ctx: UserContext, signals: CareerSignal[] = []): Promise<{ ok: true; careers: CareerRec[] } | { ok: false; error: string }> {
  const self = selfProfile(answers)
  const k = constraintsFrom(answers)
  // careers they said aren't for them are left out; what they did with others nudges the rest
  const gone = dismissedIds(signals)
  const adjustOf = new Map(CAREERS.map(c => [c.id, signals.length ? personalAdjust(signals, CAREER_BY_ID, c) : { delta: 0, why: [] as string[] }]))
  const shortlist = preMatch(dims, self, k).filter(m => !gone.has(m.career.id))
    .map(m => ({ ...m, pre: m.pre + (adjustOf.get(m.career.id)?.delta ?? 0) })).sort((a, b) => b.pre - a.pre).slice(0, 8)
  if (!shortlist.length) return { ok: false, error: 'No careers fit your boundaries. Try removing an excluded industry.' }

  const evidenceText = `WHAT THEY DID:\n${answersText(Object.fromEntries(Object.entries(answers).filter(([id]) => id.startsWith('d_') || id.startsWith('b_')))).slice(0, 5000)}\n\nCAPABILITIES FOUND: ${capabilities.join(', ')}\n\nCV (truncated):\n${ctx.cvText.slice(0, 3000) || 'none'}`
  const plight = `CONSTRAINTS: pay cut ${k.payCut || 'unknown'}; retraining ${k.retrain || 'unknown'}; wants to switch within ${k.monthsAvailable} months; work mode ${k.mode || 'any'}; target pay ${k.salary || 'not given'}; current pay ${k.current || 'not given'}.`

  const scored = await Promise.all(shortlist.map(async m => {
    const esco = await escoSkillsForRole(m.career.title).catch(() => null)
    const r = await aiJson<Record<string, unknown>>(
      `${baseSystem(k.country === 'Other' ? undefined : k.country)}

TASK: explain one career recommendation from a Career Discovery Assessment. Interpret their real evidence; never invent qualifications, salaries, demand or employment chances.
- experience.score 0-100: how much of this role's day-to-day work their actual experience already demonstrates (calibrated: most career changers 30-70). reason: one specific sentence.
- why: 2 sentences: how THEIR experience (name it) translates into this role.
- have: 3-5 capabilities they already have that the role needs, in plain words.
- develop: 3-5 gaps; kind "quick" if learnable in weeks (short course, practice), "formal" if it needs a qualification or long training.
- mandatory: the licence or qualification that is legally or practically REQUIRED, or "" if none. The role is ${m.career.regulated ? 'usually regulated' : 'usually not regulated'}.
- entry: one realistic entry route for them.
- d30, d60, d90: 3 concrete actions each for days 1-30, 31-60, 61-90, adapted to their constraints (if they must keep their income, plan around their current job; if they can study, include it).`,
      `CAREER: ${m.career.title} (${m.career.industry}). Typical route: ${m.career.entry}${esco?.essential.length ? `\nOFFICIAL SKILLS (ESCO "${esco.occupation}"): ${esco.essential.slice(0, 15).join('; ')}` : ''}\n\n${plight}\n\n${evidenceText}`,
      raw => (raw && typeof raw === 'object' && (raw as Record<string, unknown>).experience ? (raw as Record<string, unknown>) : null),
      { tier: 'fast', responseSchema: CAREER_SCHEMA, temperature: 0.3, maxOutputTokens: 2500, timeoutMs: 22_000, totalTimeoutMs: 40_000, maxAttempts: 2 },
    )
    return { m, r: r.ok ? r.data : null, esco }
  }))

  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const arr = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : [])
  const recs: CareerRec[] = scored.filter(s => s.r).map(({ m, r, esco }) => {
    const exp = (r!.experience ?? {}) as Record<string, unknown>
    const experience = Math.max(0, Math.min(100, Math.round(Number(exp.score) || 0)))
    const factors = { ...m.factors, experience } as Record<MatchFactor, number>
    const adj = adjustOf.get(m.career.id)
    const score = Math.max(0, Math.min(100, finalScore(factors) + (adj?.delta ?? 0)))
    return {
      ...(adj?.delta ? { adjust: adj } : {}),
      id: m.career.id, title: m.career.title, industry: m.career.industry, score, factors,
      notes: { ...m.notes, experience: str(exp.reason) },
      why: str(r!.why), have: arr(r!.have).slice(0, 5),
      develop: (Array.isArray(r!.develop) ? r!.develop : []).map(d => ({ skill: str((d as Record<string, unknown>).skill), kind: (str((d as Record<string, unknown>).kind) === 'formal' ? 'formal' : 'quick') as 'quick' })).filter(d => d.skill).slice(0, 5),
      mandatory: m.career.regulated ? str(r!.mandatory) || 'A formal qualification or licence is usually required.' : str(r!.mandatory),
      entry: str(r!.entry) || m.career.entry,
      difficulty: difficultyLabel(score, m.career.regulated, m.career.months),
      months: m.career.months, remote: m.career.remote,
      plan: { d30: arr(r!.d30).slice(0, 4), d60: arr(r!.d60).slice(0, 4), d90: arr(r!.d90).slice(0, 4) },
      escoOccupation: esco?.occupation,
    }
  }).sort((a, b) => b.score - a.score).slice(0, 5)
  if (!recs.length) return { ok: false, error: 'The AI took too long. Please try again.' }

  // Pay only from live data or published statistics, never from the model
  if (!k.country || k.country === 'UK') {
    for (const rec of recs) {
      const rp = referencePayFor(rec.title)
      if (rp) rec.refPay = { median: rp.median, p25: rp.p25, p75: rp.p75, occupation: rp.occupation, proxy: rp.proxy, source: `${PAY_SOURCE.name}, ${PAY_SOURCE.edition}` }
    }
  }
  const cc = adzunaCountry(k.country)
  await Promise.all(recs.map(async rec => {
    const s = await searchPostings({ what: rec.title, country: cc, perPage: 1 }).catch(() => null)
    if (s && s.count) rec.pay = { mean: s.mean ? Math.round(s.mean) : undefined, postings: s.count, source: `Adzuna live postings, ${cc.toUpperCase()}` }
  }))
  return { ok: true, careers: recs }
}
