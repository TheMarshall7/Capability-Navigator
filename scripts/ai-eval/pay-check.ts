// Checks the sourced pay lookup (no AI).
async function main() {
  const { referencePayFor, referencePayBlock, payCaption } = await import('../../src/lib/assessment/career-pay')
  const { CAREERS } = await import('../../src/lib/assessment/careers')
  const withPay = CAREERS.filter(c => referencePayFor(c.title)).length
  console.log(`careers with sourced pay: ${withPay}/${CAREERS.length}`)
  for (const t of ['Housing Officer', 'Senior Data Analyst', 'retail store manager', 'Fine Artist', 'Freelance Consultant', 'Registered Nurse', 'Warehouse Operative'])
    console.log(t, '=>', referencePayFor(t) ? payCaption(referencePayFor(t)!) : 'no sourced figure')
  console.log('\n' + referencePayBlock(['Teacher', 'Data Analyst', 'Streamer']))
  console.log('\nUS user block:', JSON.stringify(referencePayBlock(['Teacher'], 'US')))
  const odd = CAREERS.filter(c => { const p = referencePayFor(c.title); return p && (p.median < 15000 || p.median > 120000) }).map(c => c.title)
  console.log('implausible medians:', odd.length ? odd : 'none')
}
main()

export {}
