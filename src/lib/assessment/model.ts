// Applies the shared learned model (see learning.ts) to the matching rules. Pure: safe on
// client and server. Both sides call applyModel with the same row, so scores agree.
import { setMatchWeights } from './scoring'
import { B5_NORMS, type Trait } from './personality'
import type { ModelState } from './learning'

let applied = ''

export function applyModel(m: ModelState | null | undefined): boolean {
  if (!m) return false
  const key = m.updatedAt ?? JSON.stringify(m)
  if (key === applied) return false
  applied = key
  setMatchWeights(m.weights)
  if (m.norms) for (const t of Object.keys(m.norms) as Trait[]) if (typeof m.norms[t] === 'number') B5_NORMS[t] = m.norms[t]
  return true
}
