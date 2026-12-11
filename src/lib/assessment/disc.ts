// People Style working-behaviour check for the Career Discovery Assessment. Pure functions:
// safe on client and server.
//
// Method: the classic four-factor model (William Moulton Marston, 1928), scored the way
// github.com/cahyadsn/disc (MIT) does it: 28 groups of four words, the person picks the
// word MOST like them and the word LEAST like them, and each letter scores
// "most" picks minus "least" picks. That repo ships placeholder words only, because the
// real ones are proprietary, so every word and description here is original to Youbility.
//
// It is NOT Everything DiSC® or DiSC Classic® (Wiley trademarks) and is never presented
// as one. It describes how someone tends to behave with other people at work, so it
// shapes HOW advice is given (interviews, outreach, negotiation, managers), never WHICH
// careers are suggested.

import type { Answers, ExampleAnswer } from './questions'
import { B5_NORMS, type TraitScore } from './personality'

export type DiscLetter = 'D' | 'I' | 'S' | 'C'
export const DISC_ORDER: DiscLetter[] = ['D', 'I', 'S', 'C']

// One word per letter in each group, written as [D, I, S, C]; shown in a rotating order
const RAW: [string, string, string, string][] = [
  ['Decisive', 'Sociable', 'Patient', 'Precise'],
  ['Competitive', 'Enthusiastic', 'Loyal', 'Thorough'],
  ['Direct', 'Persuasive', 'Calm', 'Logical'],
  ['Bold', 'Lively', 'Dependable', 'Systematic'],
  ['Goal-driven', 'Optimistic', 'Easy-going', 'Careful'],
  ['Firm', 'Talkative', 'Gentle', 'Accurate'],
  ['I take charge', 'I’m fun to be around', 'I’m a good listener', 'I check the details'],
  ['Results come first', 'People come first', 'Harmony comes first', 'Quality comes first'],
  ['Quick to act', 'Quick to share ideas', 'Slow to change', 'Slow to decide until I’m sure'],
  ['Determined', 'Expressive', 'Supportive', 'Disciplined'],
  ['I push for progress', 'I bring people together', 'I keep things stable', 'I keep standards high'],
  ['Independent', 'Popular', 'Cooperative', 'Reserved'],
  ['I challenge people', 'I inspire people', 'I help people', 'I double-check people’s work'],
  ['Daring', 'Charming', 'Content', 'Cautious'],
  ['Forceful when needed', 'Playful', 'Tolerant', 'Exacting'],
  ['I want control', 'I want recognition', 'I want security', 'I want to get it right'],
  ['Restless', 'Spontaneous', 'Steady', 'Methodical'],
  ['Assertive', 'Animated', 'Kind', 'Analytical'],
  ['I like a challenge', 'I like an audience', 'I like a routine', 'I like clear rules'],
  ['Outspoken', 'Friendly', 'Modest', 'Factual'],
  ['Ambitious', 'Upbeat', 'Considerate', 'Organised'],
  ['Strong-willed', 'Warm and open', 'Even-tempered', 'A perfectionist'],
  ['Fast-paced', 'I talk things through', 'I take my time', 'I think things through'],
  ['Straight to the point', 'I tell stories', 'I ask how people are', 'I ask for evidence'],
  ['Pioneering', 'Encouraging', 'Reliable', 'Conscientious'],
  ['Self-assured', 'Influential', 'Sincere', 'Objective'],
  ['Unafraid of conflict', 'I hate being left out', 'I avoid conflict', 'I avoid mistakes'],
  ['I drive the change', 'I sell the idea', 'I support the team through it', 'I plan it carefully'],
]

export interface DiscWord { letter: DiscLetter; label: string }
export interface DiscGroup { id: string; words: DiscWord[] }

/** 28 groups; the word order rotates so no letter is always in the same place. */
export const DISC_GROUPS: DiscGroup[] = RAW.map((row, g) => {
  const words = row.map((label, i) => ({ letter: DISC_ORDER[i], label }))
  const shift = (g * 3) % 4
  return { id: `g${g + 1}`, words: [...words.slice(shift), ...words.slice(0, shift)] }
})
export const DISC_SCREENS: DiscGroup[][] = [0, 1, 2, 3].map(s => DISC_GROUPS.slice(s * 7, s * 7 + 7))
export const DISC_MIN_GROUPS = 22
/** An early result from the quick assessment or daily questions; sharpens with every group after */
export const DISC_QUICK_MIN = 7

// ── What each style means ───────────────────────────────────────────────────

export interface DiscStyle {
  name: string
  word: string
  colour: string
  core: string
  bestAt: string
  communicates: string
  underPressure: string
  managedBy: string
  watch: string
  /** for the AI: how to adapt advice */
  advise: string
}

export const DISC_STYLES: Record<DiscLetter, DiscStyle> = {
  D: {
    name: 'Drive', word: 'direct and results-focused', colour: '#DC2626',
    core: 'getting results, moving fast and taking on challenges',
    bestAt: 'making decisions, taking charge in a crisis and pushing things forward',
    communicates: 'briefly and directly, straight to the outcome',
    underPressure: 'can become impatient or blunt and take over',
    managedBy: 'clear goals, room to decide how, and fast answers',
    watch: 'listening fully before deciding, and bringing people with you',
    advise: 'Be brief and outcome-first. Give options and let them choose. In interviews, coach them to show how they listen and include others; in negotiation they will push, so help them leave room for the other side.',
  },
  I: {
    name: 'Influence', word: 'enthusiastic and people-focused', colour: '#F59E0B',
    core: 'connecting with people, sharing ideas and being recognised',
    bestAt: 'building relationships, persuading, and lifting a team’s energy',
    communicates: 'warmly and openly, with stories and enthusiasm',
    underPressure: 'can get disorganised, over-promise or talk past the detail',
    managedBy: 'recognition, variety, people contact and a friendly manager',
    watch: 'following through on detail and backing ideas with evidence',
    advise: 'Be warm and encouraging and keep it moving. Networking and outreach are natural strengths: lean on them. In interviews, help them add numbers and specifics to their stories; give them checklists for follow-ups and detail.',
  },
  S: {
    name: 'Steadiness', word: 'calm, supportive and reliable', colour: '#16A34A',
    core: 'stability, helping others and doing things consistently well',
    bestAt: 'supporting a team, being dependable and keeping calm',
    communicates: 'patiently and kindly, listening more than talking',
    underPressure: 'can go quiet, avoid conflict or resist sudden change',
    managedBy: 'a steady pace, clear expectations, notice of change and appreciation',
    watch: 'speaking up for yourself, saying no, and backing your own achievements',
    advise: 'Be patient and reassuring, explain the why, and break change into steps. Help them claim their achievements in interviews ("I", not just "we") and give them assertive phrasing for salary talks. Warm introductions suit them better than cold outreach.',
  },
  C: {
    name: 'Conscientiousness', word: 'careful, accurate and analytical', colour: '#2563EB',
    core: 'quality, accuracy and getting things right',
    bestAt: 'analysis, high standards, spotting risks and doing things properly',
    communicates: 'precisely and factually, ideally in writing',
    underPressure: 'can over-analyse, become critical or hold back until they are certain',
    managedBy: 'clear standards, time to do it properly and decisions based on facts',
    watch: 'acting before everything is perfect, and sharing work early',
    advise: 'Give facts, sources and clear steps, and let them prepare. Written outreach suits them. In interviews, help them keep answers short and show warmth as well as rigour; in negotiation, data on pay is their best tool. Reassure them that "good enough to send" is fine.',
  },
}

/** Names for each main + second style. Original to Youbility. */
export const DISC_BLENDS: Record<string, string> = {
  D: 'The Driver', DI: 'The Trailblazer', DS: 'The Determined Ally', DC: 'The Strategist',
  I: 'The Energiser', ID: 'The Rallier', IS: 'The Connector', IC: 'The Explainer',
  S: 'The Steadier', SD: 'The Quiet Force', SI: 'The Encourager', SC: 'The Safe Pair of Hands',
  C: 'The Analyst', CD: 'The Standard-Setter', CI: 'The Guide', CS: 'The Craftsperson',
}

export const DISC_CODES = Object.keys(DISC_BLENDS)

// ── Scoring ─────────────────────────────────────────────────────────────────

export interface DiscResult {
  code: string
  primary: DiscLetter
  secondary: DiscLetter | null
  name: string
  /** 0-100 per letter: 50 = as many "most" as "least" picks */
  scores: Record<DiscLetter, number>
  /** most minus least, -28 to 28 (test only) */
  net?: Record<DiscLetter, number>
  answered: number
  /** 'test' = from the 28 groups; 'self' = they entered it; 'bigfive' = estimated */
  source: 'test' | 'self' | 'bigfive'
  /** the Big Five points to a different main style */
  bigFiveCode?: string
  /** fewer than 22 groups: an early result */
  quick?: boolean
}

const asGrid = (v: unknown): ExampleAnswer => (v && typeof v === 'object' && !Array.isArray(v) ? (v as ExampleAnswer) : {})
const isLetter = (v: unknown): v is DiscLetter => v === 'D' || v === 'I' || v === 'S' || v === 'C'

/** All most/least picks across the four screens, as { g1m: 'D', g1l: 'S', ... }. */
export function discPicks(a: Answers): ExampleAnswer {
  return { ...asGrid(a.p_disc1), ...asGrid(a.p_disc2), ...asGrid(a.p_disc3), ...asGrid(a.p_disc4) }
}

/** Groups with both a "most" and a different "least" pick. */
export function discAnswered(picks: ExampleAnswer): number {
  return DISC_GROUPS.filter(g => isLetter(picks[`${g.id}m`]) && isLetter(picks[`${g.id}l`]) && picks[`${g.id}m`] !== picks[`${g.id}l`]).length
}

/** Most minus least for each letter, from whatever has been answered. */
export function discNet(picks: ExampleAnswer): Record<DiscLetter, number> {
  const net: Record<DiscLetter, number> = { D: 0, I: 0, S: 0, C: 0 }
  for (const g of DISC_GROUPS) {
    const m = picks[`${g.id}m`], l = picks[`${g.id}l`]
    if (!isLetter(m) || !isLetter(l) || m === l) continue
    net[m]++
    net[l]--
  }
  return net
}

function fromScores(scores: Record<DiscLetter, number>, source: DiscResult['source'], extra: Partial<DiscResult> = {}): DiscResult {
  const ranked = [...DISC_ORDER].sort((x, y) => scores[y] - scores[x])
  const primary = ranked[0]
  // A second style counts when it sits clearly above the midpoint
  const secondary = scores[ranked[1]] >= 56 ? ranked[1] : null
  const code = primary + (secondary ?? '')
  return { code, primary, secondary, name: DISC_BLENDS[code], scores, answered: 0, source, ...extra }
}

/** People Style estimate from Big Five extraversion and agreeableness (the interpersonal circle). */
export function discFromBigFive(b5: TraitScore[] | null | undefined): DiscResult | null {
  if (!b5) return null
  const rel = (t: 'E' | 'A' | 'C') => {
    const s = b5.find(x => x.trait === t)
    return s ? Math.max(-1, Math.min(1, (s.mean - B5_NORMS[t]) / 1.2)) : 0
  }
  const e = rel('E'), ag = rel('A'), c = rel('C')
  const v: Record<DiscLetter, number> = { D: (e - ag) / 2, I: (e + ag) / 2, S: (ag - e) / 2, C: (-e - ag) / 3 + c / 3 }
  const scores = Object.fromEntries(DISC_ORDER.map(l => [l, Math.round(50 + 50 * v[l])])) as Record<DiscLetter, number>
  return fromScores(scores, 'bigfive')
}

/** People Style from the word groups (7 for an early result, 22+ for the full check). A Big Five estimate is blended in lightly. */
export function scoreDisc(a: Answers, b5?: TraitScore[] | null): DiscResult | null {
  const picks = discPicks(a)
  const answered = discAnswered(picks)
  if (answered < DISC_QUICK_MIN) return null
  const net = discNet(picks)
  const est = discFromBigFive(b5)
  const scores = Object.fromEntries(DISC_ORDER.map(l => {
    const test = ((net[l] + answered) / (2 * answered)) * 100
    // with few groups answered, lean a little more on the Big Five estimate
    const w = answered < DISC_MIN_GROUPS ? 0.7 : 0.8
    return [l, Math.round(est ? test * w + est.scores[l] * (1 - w) : test)]
  })) as Record<DiscLetter, number>
  const r = fromScores(scores, 'test', { net, answered, quick: answered < DISC_MIN_GROUPS })
  if (est && est.primary !== r.primary) r.bigFiveCode = est.code
  return r
}

/** A style they already knew, e.g. "SC" or "D". */
export function selfDisc(code: string): DiscResult | null {
  if (!DISC_BLENDS[code]) return null
  const scores = Object.fromEntries(DISC_ORDER.map(l => [l, l === code[0] ? 80 : l === code[1] ? 64 : 35])) as Record<DiscLetter, number>
  return { ...fromScores(scores, 'self'), code, primary: code[0] as DiscLetter, secondary: (code[1] as DiscLetter) ?? null, name: DISC_BLENDS[code] }
}

/** Test result, else the style they entered, else an estimate from the Big Five. */
export function disc(a: Answers, b5?: TraitScore[] | null): DiscResult | null {
  const chip = Array.isArray(a.a_disc) && typeof a.a_disc[0] === 'string' ? (a.a_disc[0] as string) : ''
  return scoreDisc(a, b5) ?? selfDisc(chip) ?? discFromBigFive(b5)
}

export function discLabel(r: DiscResult): string {
  return `${r.code} ${r.name}`
}

/** Self-entry options, e.g. "D, then I". */
export const DISC_CHOICES = DISC_CODES.map(code => ({ id: code, label: code.length === 1 ? `High ${code}` : `${code[0]}, then ${code[1]}` }))
