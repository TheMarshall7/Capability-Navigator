// Validates the career library (no AI): size, duplicates, malformed rows.
async function main() {
  const { CAREERS } = await import('../../src/lib/assessment/careers')
  const ids = new Set<string>(); const dup: string[] = []; const bad: string[] = []
  const interests = new Set(['help', 'build', 'analyse', 'create', 'organise', 'lead'])
  for (const c of CAREERS) {
    if (ids.has(c.id)) dup.push(c.title); ids.add(c.id)
    const n = Object.values(c.needs), s = Object.values(c.style)
    if (n.length !== 6 || n.some(v => !(v >= 0 && v <= 100))) bad.push(`${c.title}: needs`)
    if (s.length !== 4 || s.some(v => !(v >= -1 && v <= 1))) bad.push(`${c.title}: style`)
    if (!c.interests.length || c.interests.some(i => !interests.has(i))) bad.push(`${c.title}: interests ${c.interests}`)
    if (c.months[0] > c.months[1]) bad.push(`${c.title}: months`)
    if (!c.entry) bad.push(`${c.title}: entry`)
  }
  console.log('careers:', CAREERS.length, '| industries:', new Set(CAREERS.map(c => c.industry)).size)
  console.log('duplicates:', dup.length ? dup : 'none'); console.log('malformed:', bad.length ? bad : 'none')
}
main()

export {}
