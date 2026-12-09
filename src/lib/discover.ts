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
  /** Published UK typical pay for this role (ONS, 2025), when there is a sourced match */
  typicalPay?: string
  difficulty: 'Low' | 'Medium' | 'High'
  firstStep: string
  searchTerms: string[]
  dayToDay: string
}
