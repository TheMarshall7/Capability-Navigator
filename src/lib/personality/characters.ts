// Youbility personality characters.
//
// One recognisable character per 16-type personality (the base identity), with layers on top:
//   1. MBTI       → base character: face, hairstyle, outfit, signature prop and hover action
//   2. Enneagram  → one small accessory (a tie, a scarf, a pin…), never a new look
//   3. Big Five   → expression and movement: smile, posture, energy, sparkle, reflectiveness
//   4. The person → simple picks: hat, hair and clothes colours (skin is the same yellow for everyone)
// Built from the Youbility 16-character reference pack (soft clay style). The 3D figure is
// assembled in code (see components/personality/Character3D.tsx), so every layer can change live.

import type { TraitScore } from '@/lib/assessment/personality'

export type TypeCode =
  | 'INTJ' | 'INTP' | 'ENTJ' | 'ENTP'
  | 'INFJ' | 'INFP' | 'ENFJ' | 'ENFP'
  | 'ISTJ' | 'ISFJ' | 'ESTJ' | 'ESFJ'
  | 'ISTP' | 'ISFP' | 'ESTP' | 'ESFP'

export type GroupId = 'analysts' | 'diplomats' | 'sentinels' | 'explorers'

export type HairStyle = 'short' | 'swept' | 'curly' | 'curlyLong' | 'bun' | 'topknot' | 'long' | 'locs' | 'puffs'
export type HatId = 'none' | 'beanie' | 'cap' | 'sunhat' | 'hood' | 'nurse' | 'bucket'
export type OutfitStyle = 'coat' | 'hoodie' | 'sweater' | 'blazer' | 'overalls' | 'scrubs' | 'vest' | 'jacket' | 'apron' | 'puffer'
export type PropId =
  | 'chess' | 'laptop' | 'chart' | 'bolt' | 'orb' | 'book' | 'sprout' | 'backpack'
  | 'clipboard' | 'heart' | 'briefcase' | 'cup' | 'camera' | 'palette' | 'none' | 'mic'
export type ActionId =
  | 'think' | 'type' | 'point' | 'bounce' | 'glow' | 'read' | 'wave' | 'hop'
  | 'check' | 'care' | 'nod' | 'sip' | 'photo' | 'paint' | 'cool' | 'sing'
export type Extra = 'glasses' | 'shades' | 'beard' | 'headphones' | 'earrings' | 'flower' | 'goggles' | 'bow'

export interface Look {
  skin: string
  hair: string
  hairStyle: HairStyle
  hat: HatId
  hatColor: string
  outfit: OutfitStyle
  top: string       // main clothes colour (customisable)
  inner: string     // shirt / under-layer colour
  bottom: string    // trousers colour (customisable)
  shoes: string
  extras: Extra[]
  prop: PropId
}

export interface CharacterDef {
  code: TypeCode
  name: string
  group: GroupId
  tagline: string
  action: ActionId
  actionLabel: string
  look: Look
}

export const GROUPS: Record<GroupId, { name: string; traits: string; color: string; soft: string; deep: string; types: TypeCode[] }> = {
  analysts: { name: 'Analysts', traits: 'Strategic · Logical · Innovative · Visionary', color: '#7C5CC4', soft: '#F1ECFB', deep: '#4B3590', types: ['INTJ', 'INTP', 'ENTJ', 'ENTP'] },
  diplomats: { name: 'Diplomats', traits: 'Empathetic · Idealistic · Supportive · Meaningful', color: '#27A39B', soft: '#E4F6F3', deep: '#16706A', types: ['INFJ', 'INFP', 'ENFJ', 'ENFP'] },
  sentinels: { name: 'Sentinels', traits: 'Practical · Reliable · Organised · Responsible', color: '#3E6FD8', soft: '#E7EFFC', deep: '#24479A', types: ['ISTJ', 'ISFJ', 'ESTJ', 'ESFJ'] },
  explorers: { name: 'Explorers', traits: 'Spontaneous · Adaptable · Hands-on · Bold', color: '#EE8A2B', soft: '#FDF0E2', deep: '#B4600F', types: ['ISTP', 'ISFP', 'ESTP', 'ESFP'] },
}
export const GROUP_ORDER: GroupId[] = ['analysts', 'diplomats', 'sentinels', 'explorers']

/** Every character has the same warm yellow skin, so no character is tied to an ethnicity. */
export const SKIN = '#F4C542'

const L = (l: Partial<Look> & Pick<Look, 'skin' | 'hair' | 'hairStyle' | 'outfit' | 'top' | 'bottom' | 'prop'>): Look => ({
  hat: 'none', hatColor: '#E9B949', inner: '#F4EBDD', shoes: '#2E2A3A', extras: [], ...l, skin: SKIN,
})

export const CHARACTERS: Record<TypeCode, CharacterDef> = {
  INTJ: { code: 'INTJ', name: 'Architect', group: 'analysts', tagline: 'Plans ten moves ahead and builds the system to get there.', action: 'think', actionLabel: 'Ponders the next move',
    look: L({ skin: '#7A4B33', hair: '#1E1A1C', hairStyle: 'topknot', outfit: 'coat', top: '#7A66B8', inner: '#2B2638', bottom: '#3A3547', shoes: '#2E2A33', extras: ['beard'], prop: 'chess' }) },
  INTP: { code: 'INTP', name: 'Logician', group: 'analysts', tagline: 'Pulls ideas apart to see how they really work.', action: 'type', actionLabel: 'Types up a theory',
    look: L({ skin: '#F0C9A8', hair: '#4A3426', hairStyle: 'curly', outfit: 'sweater', top: '#F1E6D3', bottom: '#45434F', shoes: '#F4F1EA', extras: ['glasses'], prop: 'laptop' }) },
  ENTJ: { code: 'ENTJ', name: 'Commander', group: 'analysts', tagline: 'Sees the goal, rallies the team and drives it home.', action: 'point', actionLabel: 'Points the way',
    look: L({ skin: '#F2D3BA', hair: '#3A2418', hairStyle: 'bun', outfit: 'blazer', top: '#5E4C94', inner: '#F4EEE6', bottom: '#4E3F7E', shoes: '#2E2A33', extras: ['earrings'], prop: 'chart' }) },
  ENTP: { code: 'ENTP', name: 'Debater', group: 'analysts', tagline: 'Sparks ideas, tests every angle, loves a challenge.', action: 'bounce', actionLabel: 'Has a lightning idea',
    look: L({ skin: '#9C6646', hair: '#1E1A1C', hairStyle: 'curlyLong', outfit: 'jacket', top: '#4E3F86', inner: '#C9BDF0', bottom: '#2F2B3D', shoes: '#F4F1EA', extras: ['earrings'], prop: 'bolt' }) },

  INFJ: { code: 'INFJ', name: 'Advocate', group: 'diplomats', tagline: 'Quietly guided by a vision of how things could be better.', action: 'glow', actionLabel: 'Lights the way',
    look: L({ skin: '#B9845E', hair: '#1A1416', hairStyle: 'long', hat: 'hood', hatColor: '#4E9E9A', outfit: 'coat', top: '#4E9E9A', inner: '#F2E7D6', bottom: '#EFE4D2', shoes: '#7A6A5C', prop: 'orb' }) },
  INFP: { code: 'INFP', name: 'Mediator', group: 'diplomats', tagline: 'Kind, imaginative and true to their values.', action: 'read', actionLabel: 'Gets lost in a story',
    look: L({ skin: '#6E432D', hair: '#3D2A20', hairStyle: 'swept', outfit: 'sweater', top: '#F2E7D6', bottom: '#5E8C6E', shoes: '#F4F1EA', extras: ['glasses'], prop: 'book' }) },
  ENFJ: { code: 'ENFJ', name: 'Protagonist', group: 'diplomats', tagline: 'Brings people together and helps them grow.', action: 'wave', actionLabel: 'Welcomes everyone in',
    look: L({ skin: '#5C3A28', hair: '#1E1A1C', hairStyle: 'locs', outfit: 'jacket', top: '#4FA39E', inner: '#F2EBDD', bottom: '#4E5157', shoes: '#F4F1EA', extras: ['beard'], prop: 'sprout' }) },
  ENFP: { code: 'ENFP', name: 'Campaigner', group: 'diplomats', tagline: 'Curious, warm and always finding a new adventure.', action: 'hop', actionLabel: 'Sets off on an adventure',
    look: L({ skin: '#F0CDB0', hair: '#5A3A26', hairStyle: 'long', hat: 'sunhat', hatColor: '#EFE3CC', outfit: 'sweater', top: '#F2E7D6', bottom: '#5E8C6E', shoes: '#F4F1EA', prop: 'backpack' }) },

  ISTJ: { code: 'ISTJ', name: 'Logistician', group: 'sentinels', tagline: 'Dependable, thorough and quietly gets it done.', action: 'check', actionLabel: 'Ticks off the list',
    look: L({ skin: '#EFCBA6', hair: '#16141A', hairStyle: 'swept', outfit: 'sweater', top: '#2E3F72', bottom: '#E8D8C0', shoes: '#3A2E28', extras: ['glasses'], prop: 'clipboard' }) },
  ISFJ: { code: 'ISFJ', name: 'Defender', group: 'sentinels', tagline: 'Caring, loyal and always ready to help.', action: 'care', actionLabel: 'Shares some care',
    look: L({ skin: '#D9A97F', hair: '#1A1618', hairStyle: 'bun', hat: 'nurse', hatColor: '#F7F9FC', outfit: 'scrubs', top: '#CFDDF0', bottom: '#9DBBE0', shoes: '#F4F1EA', prop: 'heart' }) },
  ESTJ: { code: 'ESTJ', name: 'Executive', group: 'sentinels', tagline: 'Organises people and plans so things run smoothly.', action: 'nod', actionLabel: 'Means business',
    look: L({ skin: '#7B4C34', hair: '#1E1A1C', hairStyle: 'bun', outfit: 'blazer', top: '#36457E', inner: '#F4F1EA', bottom: '#36457E', shoes: '#2B3560', extras: ['earrings'], prop: 'briefcase' }) },
  ESFJ: { code: 'ESFJ', name: 'Consul', group: 'sentinels', tagline: 'Warm host who makes everyone feel looked after.', action: 'sip', actionLabel: 'Pours a warm drink',
    look: L({ skin: '#CF9E78', hair: '#2A1E1A', hairStyle: 'short', outfit: 'apron', top: '#4A4F8C', inner: '#F3ECDF', bottom: '#EAD9C2', shoes: '#2E2A33', prop: 'cup' }) },

  ISTP: { code: 'ISTP', name: 'Virtuoso', group: 'explorers', tagline: 'Hands-on problem solver who notices what others miss.', action: 'photo', actionLabel: 'Snaps a photo',
    look: L({ skin: '#D6A07A', hair: '#2A1E18', hairStyle: 'long', hat: 'beanie', hatColor: '#E9A93A', outfit: 'hoodie', top: '#EFB445', bottom: '#3C4A44', shoes: '#F4F1EA', extras: ['earrings'], prop: 'camera' }) },
  ISFP: { code: 'ISFP', name: 'Adventurer', group: 'explorers', tagline: 'Gentle creative who lives in the moment.', action: 'paint', actionLabel: 'Adds a splash of colour',
    look: L({ skin: '#8A5A3E', hair: '#1E1A1C', hairStyle: 'curlyLong', outfit: 'vest', top: '#F0B53C', inner: '#F2E7D6', bottom: '#5A4C9C', shoes: '#F4F1EA', extras: ['headphones'], prop: 'palette' }) },
  ESTP: { code: 'ESTP', name: 'Entrepreneur', group: 'explorers', tagline: 'Bold, quick and loves to be where the action is.', action: 'cool', actionLabel: 'Plays it cool',
    look: L({ skin: '#C69067', hair: '#221814', hairStyle: 'swept', outfit: 'puffer', top: '#F2BD3D', inner: '#2A2A30', bottom: '#6B5B4B', shoes: '#F4F1EA', extras: ['shades'], prop: 'none' }) },
  ESFP: { code: 'ESFP', name: 'Entertainer', group: 'explorers', tagline: 'Fun, generous and the life of every room.', action: 'sing', actionLabel: 'Takes the stage',
    look: L({ skin: '#6E432D', hair: '#F2C230', hairStyle: 'curly', outfit: 'jacket', top: '#D9724A', inner: '#F4F1EA', bottom: '#3B4A66', shoes: '#F4F1EA', prop: 'mic' }) },
}

export const ALL_TYPES = GROUP_ORDER.flatMap(g => GROUPS[g].types)
export const isTypeCode = (s: unknown): s is TypeCode => typeof s === 'string' && (ALL_TYPES as string[]).includes(s)

// ── Enneagram layer: one small accessory ────────────────────────────────────

export type EnneagramDetail = 'tie' | 'heartpin' | 'starpin' | 'flowerpin' | 'pen' | 'pouch' | 'badges' | 'sash' | 'scarf'

export const ENNEAGRAM_DETAILS: Record<number, { detail: EnneagramDetail; label: string; why: string }> = {
  1: { detail: 'tie', label: 'A neat tie', why: 'Structured, refined styling' },
  2: { detail: 'heartpin', label: 'A heart pin', why: 'Warm, welcoming detail' },
  3: { detail: 'starpin', label: 'A gold star pin', why: 'Polished, confident styling' },
  4: { detail: 'flowerpin', label: 'A one-of-a-kind flower', why: 'Artistic, distinctive detail' },
  5: { detail: 'pen', label: 'Pocket pen and watch', why: 'Thoughtful, technical accessories' },
  6: { detail: 'pouch', label: 'A handy belt pouch', why: 'Practical, prepared styling' },
  7: { detail: 'badges', label: 'Colourful badges', why: 'Colourful, adventurous details' },
  8: { detail: 'sash', label: 'A bold sash', why: 'Bold, strong styling' },
  9: { detail: 'scarf', label: 'A cosy scarf', why: 'Relaxed, comfortable styling' },
}

// ── Big Five layer: expression and movement (subtle, never appearance) ──────

export interface Expression {
  energy: number      // Extraversion → size and speed of gestures (0.7–1.3)
  smile: number       // Agreeableness → smile width and soft head tilt (0.6–1.4)
  posture: number     // Conscientiousness → upright and steady (0–1)
  sparkle: number     // Openness → how many little sparkles float nearby (0–4)
  reflective: number  // Emotional sensitivity → glances down / thoughtful pauses (0–1)
}
export const NEUTRAL_EXPRESSION: Expression = { energy: 1, smile: 1, posture: 0.5, sparkle: 0, reflective: 0 }

export function expressionFrom(b5: TraitScore[] | null | undefined): Expression {
  if (!b5?.length) return NEUTRAL_EXPRESSION
  const s = (t: string) => (b5.find(x => x.trait === t)?.score ?? 50) / 100
  return {
    energy: 0.7 + s('E') * 0.6,
    smile: 0.6 + s('A') * 0.8,
    posture: s('C'),
    sparkle: Math.round(Math.max(0, s('O') - 0.45) * 7.5),
    reflective: Math.max(0, s('N') - 0.35) / 0.65,
  }
}

export function expressionWords(e: Expression): string[] {
  const out: string[] = []
  out.push(e.energy > 1.12 ? 'Big, expressive gestures' : e.energy < 0.88 ? 'Calm, measured movement' : 'Easy-going movement')
  if (e.smile > 1.15) out.push('A warm, open smile')
  if (e.posture > 0.65) out.push('Upright, steady posture')
  if (e.sparkle > 0) out.push('Creative sparkle')
  if (e.reflective > 0.45) out.push('Thoughtful, reflective pauses')
  return out
}

// ── Simple personal customisation ───────────────────────────────────────────

export interface Customisation {
  skin?: string
  hair?: string
  hat?: HatId
  hatColor?: string
  top?: string
  bottom?: string
  /** show the Enneagram accessory (on by default when they have a type) */
  showDetail?: boolean
}

/** Stored per user as a `user_items` record of kind 'character'. */
export interface CharacterRecord {
  type?: TypeCode   // only used when the assessment hasn't given one
  custom: Customisation
}

export const SKIN_TONES = ['#F6D3B5', '#E8B793', '#D9A57F', '#C08762', '#A8704A', '#8A5A3E', '#704530', '#523224']
export const HAIR_COLOURS = ['#1E1A1C', '#3D2A20', '#6B4428', '#A8743F', '#E2C27A', '#C2502E', '#9AA0A8', '#8E6BE0', '#3BA7A0', '#E56FA0']
export const CLOTHES_COLOURS = ['#5D4B97', '#9C86DA', '#3E9E99', '#3BA7A0', '#2E4374', '#3E6FD8', '#A9C6E8', '#F0B53C', '#EE8A2B', '#D9534F', '#E98BB0', '#4F7D63', '#F1E6D3', '#2A2A30']
export const TROUSER_COLOURS = ['#2F2B3D', '#34343C', '#5C5E66', '#2B3A6B', '#4F7D63', '#6B5B4B', '#E6D7BE', '#F4B9CB', '#5A4C8C']
export const HAT_COLOURS = ['#E9A93A', '#D9534F', '#3E6FD8', '#3E9E99', '#5D4B97', '#2A2A30', '#EBD7A8', '#F7F9FC']
export const HATS: { id: HatId; label: string }[] = [
  { id: 'none', label: 'No hat' }, { id: 'beanie', label: 'Beanie' }, { id: 'cap', label: 'Cap' },
  { id: 'bucket', label: 'Bucket hat' }, { id: 'sunhat', label: 'Sun hat' }, { id: 'hood', label: 'Hood' },
]

/** Base look + the person's picks. Undefined picks keep the type's original. */
export function applyCustom(base: Look, c: Customisation | undefined): Look {
  if (!c) return base
  return {
    ...base,
    skin: base.skin, // always the shared yellow, even if an older saved pick says otherwise
    hair: c.hair ?? base.hair,
    hat: c.hat ?? base.hat,
    hatColor: c.hatColor ?? base.hatColor,
    top: c.top ?? base.top,
    bottom: c.bottom ?? base.bottom,
  }
}
