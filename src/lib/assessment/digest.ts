// Turns a Career Discovery Assessment into a short block for AI prompts, so every
// tool, the coach and pathway matching can use what the assessment found.
// Measured results (Holland code, working style, values) may shape suggestions and
// scores. Self-reported types (Myers-Briggs, Enneagram) shape HOW advice is given,
// never WHICH careers are suggested: they are not measured here and predict career
// fit poorly, so they never add or remove a career.

import { DIMENSIONS, STYLE_AXES, type Answers, type StyleAxis } from './questions'
import { hollandProfile, selfProfile } from './scoring'
import type { AssessmentRecord } from './report-types'
import { ENNEAGRAM_TYPES, LETTER_MEANING, TRAITS, enneagramLabel, fourLetterCode, personality } from './personality'
import { DISC_STYLES } from './disc'
import { DISMISS_REASONS, SIGNAL_VALUE, type CareerSignal } from './learning'

const MBTI_NOTES: Record<string, string> = {
  E: 'says they recharge around people', I: 'says they recharge with time alone',
  S: 'describes themselves as concrete and detail-first', N: 'describes themselves as big-picture and possibility-first',
  T: 'describes their decisions as logic-led', F: 'describes their decisions as values- and people-led',
  J: 'describes themselves as liking plans and closure', P: 'describes themselves as liking options and flexibility',
}

const ENNEAGRAM_NOTES: Record<string, string> = {
  '1': 'often driven by doing things right; may be self-critical', '2': 'often driven by being helpful; may neglect their own needs',
  '3': 'often driven by achievement; may over-focus on image', '4': 'often driven by authenticity and meaning; may feel different from others',
  '5': 'often driven by understanding; may hold back until fully prepared', '6': 'often driven by security; may need reassurance before big steps',
  '7': 'often driven by variety and possibility; may find routine hard', '8': 'often driven by control and impact; may come across as forceful',
  '9': 'often driven by harmony; may avoid conflict or self-promotion',
}

const one = (a: Answers, id: string) => (Array.isArray(a[id]) ? (a[id] as string[])[0] : undefined)
const list = (a: Answers, id: string) => (Array.isArray(a[id]) ? (a[id] as string[]) : [])

function axisWord(axis: StyleAxis, v: number): string | null {
  if (Math.abs(v) < 0.2) return null
  const [left, right] = STYLE_AXES[axis]
  return `${Math.abs(v) >= 0.6 ? 'strongly ' : ''}${v < 0 ? left : right}`.toLowerCase()
}

/** Prompt block for the latest assessment, or '' when there is too little to say. */
export function assessmentDigest(rec: AssessmentRecord | null | undefined): string {
  const a = rec?.answers
  if (!a || !Object.keys(a).length) return ''
  const self = selfProfile(a)
  const lines: string[] = []

  const answeredInterests = a.c_likes || a.c_activity
  if (answeredInterests) {
    const h = hollandProfile(self.interests)
    lines.push(`Holland interest code: ${h.code} (${h.types.slice(0, 3).map(t => `${t.name} ${t.score}`).join(', ')}; lowest: ${h.types.slice(-2).map(t => t.name).join(', ')}). Use it to choose and rank careers, and which tasks within a role to highlight: roles sharing their top letters suit them better.`)
  }

  const style = (Object.keys(STYLE_AXES) as StyleAxis[]).map(k => axisWord(k, self.style[k])).filter(Boolean)
  if (style.length) lines.push(`Working style (measured): ${style.join(', ')}. Prefer roles, workplaces and plans that fit this, and adapt advice to it (e.g. written outreach for independent people, step-by-step plans for structured people).`)

  const dims = rec?.profile?.dims
  if (dims?.length) {
    const known = dims.filter(d => d.score != null).sort((x, y) => (y.score ?? 0) - (x.score ?? 0))
    if (known.length) lines.push(`Capability scores: ${known.map(d => `${d.label} ${d.score} (${d.status})`).join(', ')}.${dims.some(d => d.score == null) ? ` Unknown, not weak: ${dims.filter(d => d.score == null).map(d => DIMENSIONS[d.key].label).join(', ')}.` : ''}`)
  }

  const values = list(a, 'c_values'), more = list(a, 'c_more'), less = list(a, 'c_less')
  if (values.length || more.length || less.length)
    lines.push([values.length && `Values in order: ${values.join(' > ')}`, more.length && `wants more: ${more.join(', ')}`, less.length && `wants less: ${less.join(', ')}`].filter(Boolean).join('; ') + '.')

  const pers = personality(a)
  if (pers?.type) {
    const t = pers.type
    const axes = Object.values(t.percents).map(pc => { const [[l1, v1], [l2, v2]] = Object.entries(pc); const w = v1 >= 50 ? l1 : l2; return `${w} ${Math.max(v1, v2)}% (${LETTER_MEANING[w]})${Math.abs(v1 - 50) <= 6 ? ', close to balanced' : ''}` })
    lines.push(`Four-letter type: ${t.code} ${t.source === 'self' ? '(they entered it themselves; letter strengths unknown)' : `from ${t.answered} forced-choice pairs${t.quick ? ' (early result, may still shift)' : ''} (an MBTI-style self-assessment, not the official MBTI): ${axes.join('; ')}`}. Use it to inform working-style fit and how you advise (e.g. how they recharge, take in information, decide and plan). It should not on its own rule a career in or out.`)
  }
  if (pers?.bigFive) {
    const traits = pers.bigFive.map(t => `${t.name} ${t.compared === 'average' ? 'about average' : `${t.compared} than most`} (${t.compared === 'lower' ? TRAITS[t.trait].low : t.compared === 'higher' ? TRAITS[t.trait].high : 'balanced'})`)
    lines.push(`Personality, measured (Big Five): ${traits.join('; ')}. ${pers.type ? '' : `Four-letter style ${pers.style?.code} (estimated from the Big Five, not an MBTI result). `}This is real evidence about how they work: let it inform working-style fit, which roles and environments suit them, and how you advise. Never present a trait as a weakness or a reason they can't do something. Use emotional sensitivity only to pace and frame advice (e.g. prepare them for rejection), never mention it to them unprompted.`)
  }
  if (pers?.disc) {
    const d = pers.disc, s = DISC_STYLES[d.primary]
    const how = d.source === 'self' ? 'they entered it themselves' : d.source === 'bigfive' ? 'estimated from the Big Five' : `from ${d.answered} most/least word groups${d.quick ? ' (early result, may still shift)' : ''}: D ${d.scores.D}, I ${d.scores.I}, S ${d.scores.S}, C ${d.scores.C}`
    lines.push(`DISC-style (${how}; not Everything DiSC): ${d.code} ${d.name}, mostly ${s.word}${d.secondary ? `, then ${DISC_STYLES[d.secondary].word}` : ''}. At their best: ${s.bestAt}; communicates ${s.communicates}; under pressure ${s.underPressure}; managed best with ${s.managedBy}. How to advise them: ${s.advise}${d.secondary ? ` Also: ${DISC_STYLES[d.secondary].advise.split('. ')[0]}.` : ''} Use it for interviews, outreach, networking, negotiation, manager and team-culture fit, and your own tone. It never adds, removes or ranks a career.`)
  }
  if (pers?.enneagram) {
    const e = pers.enneagram, t = ENNEAGRAM_TYPES[e.type]
    lines.push(`Enneagram (${e.source === 'self' ? 'they entered it themselves' : e.quick ? 'early result from a few statements' : 'short Youbility check'}): ${enneagramLabel(e)} ${t.name}, driven by ${t.core}; at work: ${t.atWork}; watch for: ${t.watch}${e.close ? `; close to Type ${e.close}` : ''}. Use it for motivation, encouragement and how you frame setbacks. It only nudges career matching slightly (through what motivates them), so don't rule careers in or out on it.`)
  }

  // Only when they entered a type AND took the test and the two disagree
  const mbti = one(a, 'a_mbti'), enn = one(a, 'a_enneagram'), dsc = one(a, 'a_disc')
  const parts: string[] = []
  if (mbti && pers?.type?.source === 'test' && pers.type.code !== mbti) parts.push(`they identify as ${mbti} (${mbti.split('').map(l => MBTI_NOTES[l]).filter(Boolean).join('; ')}), but our test gave ${pers.type.code}`)
  if (enn && pers?.enneagram?.source === 'test' && String(pers.enneagram.type) !== enn) parts.push(`they identify as Enneagram Type ${enn} (${ENNEAGRAM_NOTES[enn] ?? ''}), but our check gave Type ${pers.enneagram.type}`)
  if (dsc && pers?.disc?.source === 'test' && pers.disc.code !== dsc) parts.push(`they identify as DISC ${dsc}, but our word groups gave ${pers.disc.code}`)
  if (parts.length) lines.push(`Type they already knew: ${parts.join('; ')}. Use the test result for matching; you may use their own label when talking to them, and if it comes up, say they may sit between the two.`)

  if (!lines.length) return ''
  return `FROM THEIR CAREER DISCOVERY ASSESSMENT${rec?.completedAt ? ` (${rec.completedAt.slice(0, 10)})` : ' (in progress)'}:\n${lines.map(l => `- ${l}`).join('\n')}`
}

/**
 * A coarse summary of what the assessment found, for deciding when pathways need re-scoring.
 * It only changes when a result changes (a letter flips, a trait moves band, a value or
 * constraint changes, a career is saved or dismissed), not with every answer, so the AI
 * re-score doesn't run (and cost money) after each daily question.
 */
export function assessmentFingerprint(rec: AssessmentRecord | null | undefined, signals: CareerSignal[] = []): string {
  const a = rec?.answers
  if (!a || !Object.keys(a).length) return ''
  const self = selfProfile(a)
  const p = self.personality
  const band = (v: number) => (v <= -0.4 ? 'L' : v >= 0.4 ? 'H' : 'M')
  return JSON.stringify({
    h: a.c_likes || a.c_activity ? hollandProfile(self.interests).code : '',
    t: p?.type?.code ?? p?.style?.code ?? '',
    b: (p?.bigFive ?? []).map(t => t.trait + t.compared[0]).join(''),
    d: p?.disc?.code ?? '', e: p?.enneagram?.type ?? '',
    s: (Object.keys(STYLE_AXES) as StyleAxis[]).map(k => band(self.style[k])).join(''),
    v: list(a, 'c_values').slice(0, 3), m: list(a, 'c_more'), l: list(a, 'c_less'),
    k: ['e_mode', 'e_retrain', 'e_time', 'e_paycut', 'e_never'].map(id => JSON.stringify(a[id] ?? '')),
    x: signals.filter(s => s.kind !== 'view').map(s => `${s.kind}:${s.careerId}`).sort(),
  })
}

/** Signals as a line for the AI: what they've rejected (and why) and what they're pursuing. */
export function signalsDigest(signals: CareerSignal[]): string {
  const no = signals.filter(s => s.kind === 'dismiss').slice(0, 12)
  const yes = signals.filter(s => SIGNAL_VALUE[s.kind] > 0).slice(0, 12)
  if (!no.length && !yes.length) return ''
  const reason = (r?: string) => DISMISS_REASONS.find(x => x.id === r)?.label.toLowerCase()
  return [
    no.length && `Careers they said are NOT for them: ${no.map(s => `${s.title}${s.reason ? ` (${reason(s.reason)})` : ''}`).join('; ')}. Don't suggest these again, and treat the reasons as preferences for similar roles.`,
    yes.length && `Careers they are actively pursuing or saved: ${yes.map(s => `${s.title} (${s.kind})`).join('; ')}. Lean into these and similar roles.`,
  ].filter(Boolean).join('\n- ')
}

/** Short tag for the Brain page so people can see what the AI is using. */
export function assessmentSummary(rec: AssessmentRecord | null | undefined): { code?: string; mbti?: string; enneagram?: string; disc?: string } | null {
  const a = rec?.answers
  if (!a) return null
  const out: { code?: string; mbti?: string; enneagram?: string; disc?: string } = {}
  if (a.c_likes || a.c_activity) out.code = hollandProfile(selfProfile(a).interests).code
  const pers = personality(a)
  const mbti = fourLetterCode(pers) ?? one(a, 'a_mbti'), enn = pers?.enneagram ? enneagramLabel(pers.enneagram) : one(a, 'a_enneagram')
  if (mbti) out.mbti = mbti
  if (enn) out.enneagram = enn
  const dc = pers?.disc?.code ?? one(a, 'a_disc')
  if (dc) out.disc = dc
  return Object.keys(out).length ? out : null
}

