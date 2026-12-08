// Shared types for the Unexpected Career Discovery engine.

export interface DiscoveryCandidate {
  title: string
  occupation?: string
  surprise: boolean
  whyYou: string
  matched: { did: string; skill: string }[]
  gaps: string[]
  overlap: number
  months: string
  difficulty: 'Low' | 'Medium' | 'High'
  firstStep: string
  searchTerms: string[]
  dayToDay: string
}
