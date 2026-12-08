// Client-safe types for grounding data.

export interface MarketPulse {
  role: string
  country: string
  live: boolean
  postings?: number
  meanSalary?: number
  history?: { month: string; salary: number }[]
  topSkills: { skill: string; pct: number | null }[]
  occupation?: string
  note: string
}
