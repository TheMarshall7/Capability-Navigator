/**
 * Runs the Career Discovery Assessment engine end to end on a sample person
 * and prints the profile and career recommendations, with timings.
 *   npx tsx --require ./scripts/ai-eval/preload.cjs scripts/ai-eval/assessment.ts
 */
import { readFileSync, existsSync } from 'node:fs'
if (existsSync('.env.local')) for (const l of readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '') }

const ANSWERS = {
  d_titles: 'Sales Associate, Key Holder, Assistant Store Manager',
  d_resp: ['Ran the till and cash-up for a busy high-street store', 'Trained about 15 new starters a year on tills and stock', 'Handled customer complaints and refunds', 'Did weekly stock counts and ordering', 'Planned the staff rota for 12 people when the manager was off', 'Set up window displays for seasonal promotions'],
  d_years: '6to10', d_edu: 'school', d_quals: 'First aid at work', d_tools: 'Excel basics, POS systems, Instagram',
  d_people: '6to20', d_outside: 'Run the social media for my local football club (2,000 followers)',
  d_proud: 'Cut stock losses by about a third in my first year as key holder by changing how we did deliveries',
  a_project: 'plan', a_alone: 4, a_structure: 'some', a_decide: 'mix', a_practical: 2, a_role: ['organise', 'support'], a_change: 4, a_pace: 'fast', a_explain: 'talk', a_own: 4,
  b_problem: { problem: 'Stock kept going missing between delivery and shelves', action: 'I started checking deliveries against invoices with a second person and logged every discrepancy in a spreadsheet', skills: 'Organisation, attention to detail, Excel', result: 'Losses fell by about a third over the year and head office used my sheet in two other stores' },
  b_coordinate: { problem: 'Christmas peak with 12 staff, 3 of them new', action: 'I made the rota, paired new people with experienced ones and ran a 10-minute huddle each morning', result: 'We hit our sales target and nobody quit over the period' },
  b_people: { problem: 'An angry customer shouting about a refund', action: 'I took them aside, listened, explained the policy and offered an exchange', result: 'They calmed down and later left a positive review naming me' },
  b_f_data: 2, b_f_teach: 4, b_f_plan: 3, b_f_idea: 1, b_f_persuade: 3, b_f_learn: 3, b_f_decide: 2, b_f_fix: 'na',
  c_activity: ['help', 'organise', 'create'], c_subjects: ['People and psychology', 'Technology', 'Sport and fitness'], c_values: ['Financial security', 'Learning and growth', 'Work-life balance'],
  c_more: ['Problem solving', 'Responsibility', 'Flexibility'], c_less: ['Sales targets', 'Shift work', 'Customer complaints'], c_place: 'mix', c_meaning: 4, c_expert: 4, c_team: 'small',
  e_country: 'UK', e_mode: 'hybrid', e_salary: '£30,000+', e_current: '£24,500', e_paycut: 'no', e_retrain: 'year', e_time: '12', e_never: ['Sales', 'Gambling'],
}

async function main() {
  const { buildProfile, buildCareers } = await import('../../src/lib/assessment/engine')
  const ctx = { name: 'Sam', role: 'Assistant Store Manager', summary: '', capabilities: [], strengths: [], pathways: [], cvText: '', brain: '', country: 'UK' }
  let t = Date.now()
  const p = await buildProfile(ANSWERS as never, ctx)
  console.log(`profile: ${((Date.now() - t) / 1000).toFixed(1)}s`)
  if (!p.ok) { console.log(p.error); return }
  console.log(p.profile.dims.map(d => `${d.label}: ${d.score} (${d.status}, ${d.confidence}) ${d.why}`).join('\n'))
  console.log('\nWork style:', p.profile.workStyle.summary)
  console.log('Capabilities:', p.profile.capabilities.map(c => `${c.name} [${c.status}]`).join('; '))
  console.log('Hidden:', p.profile.hidden.map(h => h.title).join('; '))
  t = Date.now()
  const c = await buildCareers(ANSWERS as never, p.profile.dims, p.profile.capabilities.map(c => c.name), ctx)
  console.log(`\ncareers: ${((Date.now() - t) / 1000).toFixed(1)}s`)
  if (!c.ok) { console.log(c.error); return }
  for (const r of c.careers) console.log(`- ${r.title} ${r.score}% [${r.difficulty}] ${JSON.stringify(r.factors)}\n  ${r.why}\n  develop: ${r.develop.map(d => `${d.skill} (${d.kind})`).join(', ')}\n  mandatory: ${r.mandatory || 'none'}\n  30d: ${r.plan.d30[0]}`)
}
main()
