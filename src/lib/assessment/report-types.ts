import type { CheckedEvidence } from '@/lib/match/evidence'
// Client-safe result types for the Career Discovery Assessment.
import type { Answers, Interest, SectionId, StyleAxis } from './questions'
import type { DimResult, EvidenceStatus, MatchFactor } from './scoring'
import type { PersonalityResults } from './personality'

export interface CapabilityItem {
  name: string
  description: string
  evidence: string[]
  status: EvidenceStatus
  confidence: 'high' | 'medium' | 'low'
  industries: string[]
}

export interface ProfileResults {
  generatedAt: string
  workStyle: { summary: string; bestWhen: string[]; watchOut: string[]; axes: { axis: StyleAxis; left: string; right: string; value: number }[] }
  dims: DimResult[]
  capabilities: CapabilityItem[]
  experience: { summary: string; demonstrates: string[] }
  transferable: { capability: string; industries: string[]; roles: string[] }[]
  hidden: { title: string; why: string }[]
  motivation: { summary: string; interests: { key: Interest; label: string; score: number }[]; values: string[]; more: string[]; less: string[] }
  boundaries: string[]
  /** Types the person already knew and chose to share. Shown back as their own words; never scored or used for matching. */
  selfTypes?: { mbti?: string; enneagram?: string }
  /** Measured personality: Big Five, four-letter style and Enneagram. Deterministic, never AI-scored. */
  personality?: PersonalityResults
}

export interface CareerRec {
  id: string
  title: string
  industry: string
  score: number
  factors: Record<MatchFactor, number>
  notes: Record<MatchFactor, string>
  why: string
  have: string[]
  develop: { skill: string; kind: 'quick' | 'formal' }[]
  mandatory: string
  entry: string
  difficulty: string
  months: [number, number]
  remote: string
  plan: { d30: string[]; d60: string[]; d90: string[] }
  pay?: { mean?: number; postings?: number; source: string }
  /** Published UK reference pay (ONS ASHE), shown when there is no live pay. Never AI-generated. */
  refPay?: { median: number; p25: number | null; p75: number | null; occupation: string; source: string; proxy?: boolean }
  escoOccupation?: string
  /** factors we had no information for (left out of the score, shown as unknown) */
  unknown?: MatchFactor[]
  /** the examples from their own experience that back this match, each checked against their own text */
  evidence?: CheckedEvidence[]
  /** points added or taken for this person from what they did with other careers */
  adjust?: { delta: number; why: string[] }
}

export interface AssessmentRecord {
  version: string
  answers: Answers
  section: SectionId | 'review'
  startedAt: string
  updatedAt: string
  completedAt?: string
  profile?: ProfileResults
  careers?: CareerRec[]
  careersAt?: string
  /** 'snapshot' = created by the quick assessment or daily questions, before the full assessment was started */
  origin?: 'snapshot'
  /** when they finished the quick assessment */
  quickAt?: string
  /** when they started the full assessment */
  fullStartedAt?: string
}
