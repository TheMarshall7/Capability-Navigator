// Personality measures for the Career Discovery Assessment. Pure functions: safe on
// client and server.
//
// 1. Big Five: the Mini-IPIP (Donnellan, Oswald, Baird & Lucas, 2006), 20 items from the
//    International Personality Item Pool, which is in the public domain. Items lightly
//    reworded into first person, as IPIP permits.
// 2. Four-letter style: derived from four Big Five traits, which line up with the familiar
//    four letters (Extraversion E/I, Openness N/S, Agreeableness F/T, Conscientiousness J/P).
//    It is NOT a Myers-Briggs (MBTI®) result and is never presented as one.
// 3. Enneagram: original Youbility statements (5 per type), written for this app. Weak
//    research base, so it is for reflection and coaching only, never career matching.
// 4. People Style: original 28 most/least word groups (see disc.ts). How someone behaves
//    with others at work; shapes how advice is given, never which careers are suggested.

import type { Answers, ExampleAnswer } from './questions'
import { scoreType, selfType, type TypeResult } from './type-items'
import { disc as measureDisc, type DiscResult } from './disc'

// ── Big Five ────────────────────────────────────────────────────────────────

export type Trait = 'O' | 'C' | 'E' | 'A' | 'N'

export const TRAITS: Record<Trait, { name: string; high: string; low: string }> = {
  O: { name: 'Openness to ideas', high: 'imaginative, curious about ideas and abstract thinking', low: 'practical, prefers the concrete and proven' },
  C: { name: 'Conscientiousness', high: 'organised, prefers order and gets things done promptly', low: 'relaxed about order, flexible and spontaneous' },
  E: { name: 'Extraversion', high: 'outgoing, energised by people and talking', low: 'reserved, energised by quieter time' },
  A: { name: 'Agreeableness', high: 'warm, tuned in to other people’s feelings', low: 'direct, focused on the task over feelings' },
  N: { name: 'Emotional sensitivity', high: 'feels pressure and setbacks keenly, often because you care a lot', low: 'calm and steady under pressure' },
}
export const TRAIT_ORDER: Trait[] = ['O', 'C', 'E', 'A', 'N']

export interface B5Item { id: string; label: string; trait: Trait; reverse: boolean }

// Interleaved so neighbouring items measure different traits
export const BIG5_ITEMS: B5Item[] = [
  { id: 'e1', label: 'I am the life of the party.', trait: 'E', reverse: false },
  { id: 'a1', label: 'I sympathise with other people’s feelings.', trait: 'A', reverse: false },
  { id: 'c1', label: 'I get chores done right away.', trait: 'C', reverse: false },
  { id: 'n1', label: 'I have frequent mood swings.', trait: 'N', reverse: false },
  { id: 'o1', label: 'I have a vivid imagination.', trait: 'O', reverse: false },
  { id: 'e2', label: 'I don’t talk a lot.', trait: 'E', reverse: true },
  { id: 'a2', label: 'I am not interested in other people’s problems.', trait: 'A', reverse: true },
  { id: 'c2', label: 'I often forget to put things back in their proper place.', trait: 'C', reverse: true },
  { id: 'n2', label: 'I am relaxed most of the time.', trait: 'N', reverse: true },
  { id: 'o2', label: 'I am not interested in abstract ideas.', trait: 'O', reverse: true },
  { id: 'e3', label: 'I talk to a lot of different people at parties.', trait: 'E', reverse: false },
  { id: 'a3', label: 'I feel other people’s emotions.', trait: 'A', reverse: false },
  { id: 'c3', label: 'I like order.', trait: 'C', reverse: false },
  { id: 'n3', label: 'I get upset easily.', trait: 'N', reverse: false },
  { id: 'o3', label: 'I have difficulty understanding abstract ideas.', trait: 'O', reverse: true },
  { id: 'e4', label: 'I keep in the background.', trait: 'E', reverse: true },
  { id: 'a4', label: 'I am not really interested in others.', trait: 'A', reverse: true },
  { id: 'c4', label: 'I make a mess of things.', trait: 'C', reverse: true },
  { id: 'n4', label: 'I seldom feel blue.', trait: 'N', reverse: true },
  { id: 'o4', label: 'I do not have a good imagination.', trait: 'O', reverse: true },
]
export const BIG5_SCALE = ['Very inaccurate', 'Inaccurate', 'Neutral', 'Accurate', 'Very accurate']

/**
 * Approximate average item scores (1-5) from published Mini-IPIP samples. Used only to
 * say "higher / lower than most people" and to set the letter boundaries. Starting
 * values, to be replaced with Youbility's own averages once there is enough data.
 */
export const PUBLISHED_B5_NORMS: Record<Trait, number> = { O: 3.7, C: 3.4, E: 3.0, A: 3.9, N: 2.6 }
/** The averages in use: the published ones until Youbility has learned its own (see learning.ts). */
export const B5_NORMS: Record<Trait, number> = { ...PUBLISHED_B5_NORMS }

export interface TraitScore {
  trait: Trait
  name: string
  /** 0-100 position on the answer scale */
  score: number
  /** item average, 1-5 */
  mean: number
  compared: 'higher' | 'average' | 'lower'
}

/** Big Five from the two personality grids. A trait needs 3 of its 4 items answered. */
export function bigFive(a: Answers): TraitScore[] | null {
  const v: Record<string, string> = { ...(asGrid(a.p_b5a)), ...(asGrid(a.p_b5b)) }
  const out: TraitScore[] = []
  for (const t of TRAIT_ORDER) {
    const vals = BIG5_ITEMS.filter(i => i.trait === t).map(i => {
      const n = Number(v[i.id])
      return n >= 1 && n <= 5 ? (i.reverse ? 6 - n : n) : null
    }).filter((n): n is number => n != null)
    if (vals.length < 3) return null
    const mean = vals.reduce((x, y) => x + y, 0) / vals.length
    const diff = mean - B5_NORMS[t]
    out.push({ trait: t, name: TRAITS[t].name, score: Math.round(((mean - 1) / 4) * 100), mean: Math.round(mean * 100) / 100, compared: diff >= 0.4 ? 'higher' : diff <= -0.4 ? 'lower' : 'average' })
  }
  return out
}

export interface LetterResult { letter: string; other: string; trait: Trait; strength: 'clear' | 'moderate' | 'slight'; meaning: string }

const LETTERS: { trait: Trait; high: [string, string]; low: [string, string] }[] = [
  { trait: 'E', high: ['E', 'outgoing, energised by people'], low: ['I', 'reserved, recharges with quieter time'] },
  { trait: 'O', high: ['N', 'big-picture, drawn to ideas and possibilities'], low: ['S', 'practical, focused on concrete facts'] },
  { trait: 'A', high: ['F', 'weighs people and feelings in decisions'], low: ['T', 'weighs logic and the task in decisions'] },
  { trait: 'C', high: ['J', 'likes plans, order and finishing things'], low: ['P', 'likes flexibility and keeping options open'] },
]

/** Four-letter style from Big Five scores, with how clear each letter is. */
export function fourLetter(b5: TraitScore[] | null): { code: string; letters: LetterResult[] } | null {
  if (!b5) return null
  const letters = LETTERS.map(l => {
    const t = b5.find(x => x.trait === l.trait)!
    const diff = t.mean - B5_NORMS[l.trait]
    const [letter, meaning] = diff >= 0 ? l.high : l.low
    const other = diff >= 0 ? l.low[0] : l.high[0]
    const d = Math.abs(diff)
    return { letter, other, trait: l.trait, strength: (d >= 0.75 ? 'clear' : d >= 0.25 ? 'moderate' : 'slight') as LetterResult['strength'], meaning }
  })
  return { code: letters.map(l => l.letter).join(''), letters }
}

// ── Enneagram ───────────────────────────────────────────────────────────────

export const ENNEAGRAM_TYPES: Record<number, { name: string; core: string; atWork: string; watch: string }> = {
  1: { name: 'The Perfectionist', core: 'doing things right and improving them', atWork: 'high standards, accuracy, fairness', watch: 'self-criticism and finding it hard to let “good enough” go' },
  2: { name: 'The Helper', core: 'being caring and needed', atWork: 'reading people, support, building warm relationships', watch: 'neglecting your own needs and finding it hard to ask for help' },
  3: { name: 'The Achiever', core: 'succeeding and being seen as capable', atWork: 'drive, adaptability, hitting targets', watch: 'overworking and tying your worth to results' },
  4: { name: 'The Individualist', core: 'authenticity and meaning', atWork: 'creativity, depth, emotional insight', watch: 'feeling misunderstood or that ordinary work isn’t enough' },
  5: { name: 'The Investigator', core: 'understanding and competence', atWork: 'deep expertise, independent thinking, calm analysis', watch: 'holding back until you feel fully ready' },
  6: { name: 'The Loyalist', core: 'security and trust', atWork: 'reliability, spotting risks, loyalty to the team', watch: 'second-guessing yourself and needing reassurance' },
  7: { name: 'The Enthusiast', core: 'variety, freedom and possibility', atWork: 'energy, optimism, quick ideas', watch: 'boredom with routine and spreading yourself thin' },
  8: { name: 'The Challenger', core: 'strength and control over your own path', atWork: 'decisiveness, leadership, protecting others', watch: 'coming across as forceful and resisting being directed' },
  9: { name: 'The Peacemaker', core: 'harmony and calm', atWork: 'seeing all sides, steadiness, bringing people together', watch: 'putting off what matters to you to avoid conflict' },
}

// Original statements, 5 per type, spread across three screens of 15
const ENN_RAW: Record<number, string[]> = {
  1: ['I notice mistakes other people miss, and it bothers me to leave them.', 'I hold myself to high standards, even when nobody is checking.', 'I have a strong sense of the right way to do things.', 'I find it hard to relax until a job is done properly.', 'I can be hard on myself when I fall short.'],
  2: ['I often know what people need before they ask.', 'I feel good about myself when I’m helping someone.', 'I find it easier to give support than to ask for it.', 'I go out of my way to make people feel welcome.', 'I sometimes put others first until I run out of energy.'],
  3: ['I set goals and feel restless until I reach them.', 'It matters to me to be seen as capable and successful.', 'I adjust how I come across to suit who I’m with.', 'I’m at my best when there’s a clear target to hit.', 'I find it hard to slow down, even when I should.'],
  4: ['I want my work to feel personal and meaningful, not ordinary.', 'I often feel different from the people around me.', 'I feel emotions deeply and pay close attention to them.', 'I’m drawn to what is missing or could be more beautiful.', 'Being understood for who I really am matters a lot to me.'],
  5: ['I like to understand something thoroughly before I act.', 'I need plenty of time alone to think and recharge.', 'I guard my time and energy, and dislike too many demands on them.', 'I’d rather watch and learn first than jump straight in.', 'I enjoy becoming the expert in a subject.'],
  6: ['I think ahead about what could go wrong and how to prepare.', 'I’m very loyal to the people and groups I belong to.', 'I like to know who I can trust before I commit.', 'I often want reassurance before a big decision.', 'I work hard to make things safe and dependable.'],
  7: ['I get excited by new ideas, plans and experiences.', 'I like to keep my options open.', 'Routine bores me quickly.', 'I tend to look on the bright side, even when things go wrong.', 'I usually have more plans than time.'],
  8: ['I’m direct and say what I think.', 'I take charge when nobody else does.', 'I stand up for people who are treated unfairly.', 'I don’t like being controlled by others.', 'I’m comfortable with conflict when something matters.'],
  9: ['I can easily see every side of a disagreement.', 'I go along with others to keep the peace.', 'People find me easy-going and calm.', 'I sometimes put off things that matter to me.', 'I dislike tension and try to smooth it over.'],
}
export interface EnnItem { id: string; label: string; type: number }
export const ENNEAGRAM_ITEMS: EnnItem[] = [0, 1, 2, 3, 4].flatMap(round => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => ({ id: `t${t}_${round + 1}`, label: ENN_RAW[t][round], type: t })))
export const ENNEAGRAM_SCREENS: EnnItem[][] = [ENNEAGRAM_ITEMS.slice(0, 15), ENNEAGRAM_ITEMS.slice(15, 30), ENNEAGRAM_ITEMS.slice(30)]
export const ENNEAGRAM_SCALE = ['Not like me', 'A little', 'Somewhat', 'Mostly', 'Very like me']

export interface EnneagramResult {
  type: number
  name: string
  wing: number | null
  /** second-highest type, when it is close */
  close: number | null
  scores: { type: number; score: number }[]
  /** 'test' = from the statements; 'self' = they entered a type they already knew */
  source?: 'test' | 'self'
  /** statements answered, and whether that's fewer than the full check (an early result) */
  answered?: number
  quick?: boolean
}

const neighbours = (t: number) => [t === 1 ? 9 : t - 1, t === 9 ? 1 : t + 1]

/** Main type, wing (the stronger neighbour) and a close runner-up. An early result needs 18 statements (2 per type); 30+ is the full check. */
export function enneagram(a: Answers): EnneagramResult | null {
  const v: Record<string, string> = { ...asGrid(a.p_enn1), ...asGrid(a.p_enn2), ...asGrid(a.p_enn3) }
  const answered = ENNEAGRAM_ITEMS.filter(i => Number(v[i.id]) >= 1)
  if (answered.length < 18 || [1, 2, 3, 4, 5, 6, 7, 8, 9].some(t => answered.filter(i => i.type === t).length < 2)) return null
  const scores = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => {
    const vals = answered.filter(i => i.type === t).map(i => Number(v[i.id]) - 1) // 0-4
    return { type: t, score: vals.length ? Math.round((vals.reduce((x, y) => x + y, 0) / (vals.length * 4)) * 100) : 0 }
  }).sort((x, y) => y.score - x.score)
  const top = scores[0]
  const [w1, w2] = neighbours(top.type).map(t => scores.find(s => s.type === t)!)
  const wing = w1.score === w2.score ? null : (w1.score > w2.score ? w1 : w2).type
  const close = scores[1].score >= top.score - 5 ? scores[1].type : null
  return { type: top.type, name: ENNEAGRAM_TYPES[top.type].name, wing, close, scores, source: 'test', answered: answered.length, quick: answered.length < 30 }
}

/**
 * How much to trust a result, 0.3-1.5: more answers, more weight. Used to weight each test
 * in matching, so an early result counts less than a full one. Types people entered
 * themselves count moderately (we don't know how strong each letter is).
 */
export function typeConfidence(t: TypeResult | null | undefined): number {
  if (!t) return 0
  if (t.source === 'self') return 0.7
  return Math.max(0.3, Math.min(1.5, t.answered / 60))
}
export function enneagramConfidence(e: EnneagramResult | null | undefined): number {
  if (!e) return 0
  if (e.source === 'self') return 0.6
  return Math.max(0.4, Math.min(1, (e.answered ?? 45) / 45))
}

export function enneagramLabel(r: EnneagramResult): string {
  return `${r.type}${r.wing ? `w${r.wing}` : ''}`
}

// ── All together ────────────────────────────────────────────────────────────

export interface PersonalityResults {
  /** 16-type personality from the 60/93 forced-choice pairs (mbti-lab scoring) */
  type?: TypeResult | null
  bigFive: TraitScore[] | null
  style: { code: string; letters: LetterResult[] } | null
  enneagram: EnneagramResult | null
  /** People Style: test, entered, or estimated from the Big Five */
  disc?: DiscResult | null
}

export function personality(a: Answers): PersonalityResults | null {
  const b5 = bigFive(a)
  const enn = enneagram(a)
  const pairs: Record<string, string> = {}
  for (let i = 1; i <= 9; i++) Object.assign(pairs, asGrid(a[`p_type${i}`]))
  const chip = (v: unknown) => (Array.isArray(v) && typeof v[0] === 'string' ? v[0] : '')
  // A type they already knew counts the same way as a tested one; the test wins if they did both
  const type = scoreType(pairs) ?? selfType(chip(a.a_mbti))
  const knownEnn = Number(chip(a.a_enneagram))
  const ennResult = enn ?? (knownEnn >= 1 && knownEnn <= 9 ? { type: knownEnn, name: ENNEAGRAM_TYPES[knownEnn].name, wing: null, close: null, scores: [], source: 'self' as const } : null)
  const discResult = measureDisc(a, b5)
  if (!b5 && !ennResult && !type && !discResult) return null
  return { type, bigFive: b5, style: fourLetter(b5), enneagram: ennResult, disc: discResult }
}

/** The four-letter code to show: the pairs test when taken, otherwise the Big Five estimate. */
export function fourLetterCode(p: PersonalityResults | null | undefined): string | undefined {
  return p?.type?.code ?? p?.style?.code ?? undefined
}

export const LETTER_MEANING: Record<string, string> = {
  E: 'energised by people and action', I: 'energised by quiet time and reflection',
  N: 'drawn to ideas, patterns and possibilities', S: 'focused on facts, detail and what’s real now',
  F: 'weighs people and values in decisions', T: 'weighs logic and fairness in decisions',
  J: 'likes plans, order and closure', P: 'likes flexibility and keeping options open',
}

function asGrid(v: unknown): ExampleAnswer {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as ExampleAnswer) : {}
}
