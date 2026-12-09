// Sanity check of the 10-question quick start across varied answer patterns (no AI).
async function main() {
  const { QUESTIONS } = await import('../../src/lib/assessment/questions')
  const { selfProfile, combineDims, constraintsFrom, preMatch } = await import('../../src/lib/assessment/scoring')
  const ids = ['a_project', 'a_alone', 'a_structure', 'a_practical', 'a_change', 'b_f_data', 'b_f_teach', 'b_f_plan', 'b_f_idea', 'b_f_fix']
  const qs = ids.map(id => QUESTIONS.find(q => q.id === id)!)
  const make = (pick: (i: number, n: number) => number) => Object.fromEntries(qs.map((q, i) => [q.id, q.type === 'single' ? q.options![Math.min(pick(i, q.options!.length), q.options!.length - 1)].id : pick(i, 5) + (q.type === 'scale' ? 1 : 0)]))
  const patterns: [string, (i: number, n: number) => number][] = [['first options', () => 0], ['last options', (_i, n) => n - 1], ['middle', (_i, n) => Math.floor(n / 2)], ['alternating', i => i % 2 ? 3 : 0]]
  const seen = new Set<string>()
  for (const [name, f] of patterns) {
    const a = make(f) as never
    const self = selfProfile(a); const dims = combineDims(self, {})
    const top = preMatch(dims, self, constraintsFrom({})).sort((x, y) => y.pre - x.pre).slice(0, 5)
    top.forEach(t => seen.add(t.career.title))
    console.log(name.padEnd(14), top.map(t => `${t.career.title} ${t.pre}`).join(' | '))
  }
  console.log('distinct careers across patterns:', seen.size)
}
main()
export {}
