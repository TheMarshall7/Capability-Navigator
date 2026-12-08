// Sanity check of the deterministic career ranking on the sample person (no AI).
import { readFileSync } from 'node:fs'
const src = readFileSync('scripts/ai-eval/assessment.ts', 'utf8')
const ANSWERS = eval('(' + src.slice(src.indexOf('const ANSWERS = ') + 16, src.indexOf('\n}\n', src.indexOf('const ANSWERS')) + 2) + ')')
async function main() {
  const { selfProfile, combineDims, constraintsFrom, preMatch } = await import('../../src/lib/assessment/scoring')
  const self = selfProfile(ANSWERS)
  const dims = combineDims(self, { ex: { score: 80, quotes: ['a', 'b'] }, so: { score: 82, quotes: ['c'] }, le: { score: 70, quotes: ['d'] } })
  console.log(dims.map(d => `${d.key}=${d.score}`).join(' '), JSON.stringify(self.interests))
  for (const m of preMatch(dims, self, constraintsFrom(ANSWERS)).slice(0, 10)) console.log(m.pre, m.career.title, JSON.stringify(m.factors))
}
main()
// bottom of the list, to check spread
;(async () => {
  const { selfProfile, combineDims, constraintsFrom, preMatch } = await import('../../src/lib/assessment/scoring')
  const self = selfProfile(ANSWERS)
  const dims = combineDims(self, {})
  const all = preMatch(dims, self, constraintsFrom(ANSWERS))
  console.log('--- bottom:', all.slice(-5).map(m => `${m.pre} ${m.career.title}`).join(' | '), '| count', all.length)
})()
