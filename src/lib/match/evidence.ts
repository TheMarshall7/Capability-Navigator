// Turns evidence lines into a number the app can explain. Pure (client + server safe).
//
// The AI may only FIND and QUOTE evidence. Whether a line counts is decided here by fixed
// rules: a "you did this" line only counts if its wording can actually be found in the person's
// own CV, answers or memory. Lines the AI could not back up are shown as unverified and do not count.

export type Strength = 'strong' | 'partial' | 'gap'

export interface RawEvidence { you: string; role: string; strength: Strength }
export interface CheckedEvidence extends RawEvidence {
  /** true if a strong/partial line's wording was found in the person's own text (gaps need no quote) */
  verified: boolean
}

const STOP = new Set(['with', 'that', 'this', 'from', 'have', 'been', 'were', 'their', 'they', 'them', 'into', 'about', 'which', 'would', 'could', 'while', 'also', 'such', 'than', 'then', 'when', 'what', 'where', 'your', 'team', 'work', 'worked', 'working'])
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9£%+# ]+/g, ' ').replace(/\s+/g, ' ')
const words = (t: string) => norm(t).split(' ').filter(w => w.length >= 4 && !STOP.has(w))

/** Share of an evidence line's meaningful words that appear in the person's own text. */
export function support(line: string, source: string): number {
  const w = words(line)
  if (w.length < 2) return 0
  const hay = ' ' + norm(source) + ' '
  // stem lightly so "managed" matches "managing" and "teaching" matches "taught/teach"
  const stem = (x: string) => x.replace(/(ing|ed|es|s|ly)$/, '').slice(0, Math.max(4, x.length - 3))
  const hit = w.filter(x => hay.includes(' ' + x) || hay.includes(stem(x))).length
  return hit / w.length
}

export const MIN_SUPPORT = 0.5

export function checkEvidence(lines: RawEvidence[], source: string): CheckedEvidence[] {
  return lines.map(l => ({ ...l, verified: l.strength === 'gap' ? true : support(l.you, source) >= MIN_SUPPORT }))
}

export interface Coverage {
  /** 0-100 ordering value, or null when there are too few lines to say anything */
  score: number | null
  strong: number
  partial: number
  gap: number
  /** claimed as experience but not found in the person's own text, so not counted */
  unverified: number
  total: number
}

/** strong = 1, partial = 0.5, gap and unverified = 0. Fewer than 3 lines is "unknown", not a low score. */
export function coverageOf(lines: CheckedEvidence[]): Coverage {
  let strong = 0, partial = 0, gap = 0, unverified = 0
  for (const l of lines) {
    if (l.strength === 'gap') gap++
    else if (!l.verified) unverified++
    else if (l.strength === 'strong') strong++
    else partial++
  }
  const total = lines.length
  const score = total >= 3 ? Math.round(((strong + partial * 0.5) / total) * 100) : null
  return { score, strong, partial, gap, unverified, total }
}
