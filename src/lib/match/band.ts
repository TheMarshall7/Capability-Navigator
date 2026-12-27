// How a match is shown to people: a band and a plain-words count, never a percentage.
// The 0-100 number behind it is an internal ordering value only (it puts roles in order). It
// is not a probability of getting the job, of success or of fit, and it is never displayed.
//
// The band cut-offs are starting assumptions, not validated against outcomes.

export type MatchBand = 'strong' | 'good' | 'partial' | 'stretch' | 'unknown'

export const BAND_LABEL: Record<MatchBand, string> = {
  strong: 'Strong overlap',
  good: 'Good overlap',
  partial: 'Partial overlap',
  stretch: 'A stretch',
  unknown: 'Not enough to say yet',
}

export const BAND_HELP: Record<MatchBand, string> = {
  strong: 'Most of what this role asks for is backed by examples from your own experience.',
  good: 'A good share of what this role asks for is backed by your experience, with some gaps to close.',
  partial: 'Some of what this role asks for is backed by your experience. Expect real gaps to close.',
  stretch: 'Little of what this role asks for is backed by your experience yet. Possible, but a bigger move.',
  unknown: 'We do not have enough information about you or this role to compare them yet.',
}

/** Tailwind colour classes per band (text, background). */
export const BAND_STYLE: Record<MatchBand, string> = {
  strong: 'bg-emerald-50 text-emerald-800',
  good: 'bg-sky-50 text-sky-800',
  partial: 'bg-amber-50 text-amber-800',
  stretch: 'bg-slate-100 text-slate-700',
  unknown: 'bg-slate-100 text-slate-600',
}

export const BAND_CUTS = { strong: 75, good: 60, partial: 45 } as const

/**
 * @param internal the 0-100 ordering value (null or undefined when nothing was assessed)
 * @param assessedFactors how many of the comparison parts had real information (none means we cannot say)
 */
export function bandOf(internal: number | null | undefined, assessedFactors = 1): MatchBand {
  if (internal == null || !Number.isFinite(internal) || assessedFactors < 1) return 'unknown'
  if (internal >= BAND_CUTS.strong) return 'strong'
  if (internal >= BAND_CUTS.good) return 'good'
  if (internal >= BAND_CUTS.partial) return 'partial'
  return 'stretch'
}

/** For prompts and plain-text exports. */
export const bandText = (internal: number | null | undefined, assessed = 1) => BAND_LABEL[bandOf(internal, assessed)].toLowerCase()
