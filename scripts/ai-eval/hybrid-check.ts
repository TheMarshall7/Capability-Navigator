// Does a music + AI audio + web design + branding person see the hybrid roles? (no AI)
async function main() {
  const { combineDims, preMatch, constraintsFrom } = await import('../../src/lib/assessment/scoring')
  const { HYBRID_TITLES } = await import('../../src/lib/assessment/careers-hybrid')
  const { referencePayFor, describePay } = await import('../../src/lib/assessment/career-pay')
  const self = {
    dims: { an: { score: 85, sources: [] }, cr: { score: 92, sources: [] }, so: { score: 60, sources: [] }, ex: { score: 70, sources: [] }, le: { score: 55, sources: [] }, ad: { score: 90, sources: [] } },
    interests: { create: 90, build: 80, analyse: 70, help: 40, organise: 45, lead: 35 },
    style: { team: -0.3, flexible: 0.8, abstract: 0.5, change: 0.7 }, tags: [],
  } as never
  const ev = { cr: { score: 92, quotes: ['a', 'b'] }, an: { score: 85, quotes: ['c'] }, ad: { score: 88, quotes: ['d'] }, ex: { score: 72, quotes: ['e'] } } as never
  const dims = combineDims(self, ev)
  const top = preMatch(dims, self, constraintsFrom({})).sort((a, b) => b.pre - a.pre).slice(0, 15)
  for (const m of top) { const p = referencePayFor(m.career.title); console.log(String(m.pre).padStart(3), (HYBRID_TITLES.has(m.career.title) ? '* ' : '  ') + m.career.title.padEnd(34), p ? describePay(p).slice(0, 70) : 'no figure') }
}
main()
export {}
