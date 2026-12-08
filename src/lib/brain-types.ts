// Shared (client + server) types for the Youbility Brain: what the AI remembers
// about each person. Stored as a single `user_items` row with kind "brain".

export type FactKind = 'achievement' | 'skill' | 'goal' | 'value' | 'preference' | 'constraint' | 'context' | 'avoid'

export interface BrainFact {
  id: string
  text: string
  kind: FactKind
  /** where it came from, e.g. "Pitch Builder" or "You added this" */
  source: string
  pinned?: boolean
  at: string
}

export interface BrainData {
  facts: BrainFact[]
  /** Let the AI read journal entries (off by default: they are private reflections) */
  useJournal?: boolean
  /** Master switch: when false, nothing personal beyond the profile is sent */
  enabled?: boolean
  updatedAt?: string
}

export const FACT_KINDS: Record<FactKind, { label: string; hint: string }> = {
  achievement: { label: 'Achievements', hint: 'Things you did, with results' },
  skill: { label: 'Skills & tools', hint: 'What you can do' },
  goal: { label: 'Goals', hint: 'Roles, timelines and targets' },
  value: { label: 'What matters to you', hint: 'Values and motivations' },
  preference: { label: 'Preferences', hint: 'Work style, energy, likes' },
  constraint: { label: 'Constraints', hint: 'Money, location, time, caring' },
  context: { label: 'Background', hint: 'Useful context about your situation' },
  avoid: { label: 'Things to avoid', hint: 'Feedback on what didn’t help' },
}

export const MAX_FACTS = 80
export const COUNTRIES = ['UK', 'US', 'Canada', 'Australia', 'New Zealand', 'Ireland', 'Other'] as const
