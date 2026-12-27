// The "your quick results" email. Everything in it comes from our own career library and
// character list; the only thing taken from the person is a cleaned-up first name.
import { CAREERS } from '@/lib/assessment/careers'
import { PAY_SOURCE } from '@/lib/assessment/career-pay'
import { CHARACTERS, isTypeCode } from '@/lib/personality/characters'
import { cardPay } from '@/lib/share-card'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

const KNOWN = new Set(CAREERS.map(c => c.title))

// built from a string: the \p escapes need a newer TypeScript target in a literal
const NOT_NAME = new RegExp("[^\\p{L}\\p{M}'’-]", 'gu')

/** Letters only, first word only, so nobody can put a link or a message into someone's inbox. */
export const firstName = (name: string) => (name.trim().split(/\s+/)[0] ?? '').replace(NOT_NAME, '').slice(0, 30)

export function resultsEmail(input: { name: string; careers: string[]; type?: string; appUrl: string }) {
  const careers = input.careers.filter(t => KNOWN.has(t)).slice(0, 5)
  if (!careers.length) return null
  const def = PERSONALITY_TYPES_ENABLED && isTypeCode(input.type) ? CHARACTERS[input.type] : null
  const hello = firstName(input.name) ? `Hi ${firstName(input.name)},` : 'Hi,'
  const typeLine = def ? `Your type: ${def.code}, the ${def.name}.` : ''
  const rows = careers.map(title => ({ title, pay: cardPay(title) ?? 'No official pay figure yet' }))
  const base = input.appUrl.replace(/\/$/, '')
  const why = 'You asked for this on Youbility. If that wasn’t you, you can ignore this email.'
  const note = `Pay: ONS ASHE ${PAY_SOURCE.edition}. These are early results from a self-assessment, not a validated psychometric test.`

  const text = [
    hello, '', 'Here are your quick results.', typeLine, '',
    'Careers worth a closer look:', ...rows.map(r => `- ${r.title}: ${r.pay}`), '',
    ...(base ? [`Go further: ${base}/auth`, `Privacy: ${base}/privacy`, ''] : []),
    note, why,
  ].join('\n')

  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;color:#0A2257">
<p>${hello}</p><h2 style="color:#0061F9;margin-bottom:4px">Here are your quick results</h2>${typeLine ? `<p>${typeLine}</p>` : ''}
<p style="font-weight:bold;margin-bottom:4px">Careers worth a closer look</p>
${rows.map(r => `<p style="margin:0 0 10px"><strong>${r.title}</strong><br><span style="color:#5B6B85">${r.pay}</span></p>`).join('')}
${base ? `<p><a href="${base}/auth" style="display:inline-block;background:#0061F9;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Create your free profile</a></p>` : ''}
<p style="color:#5B6B85;font-size:12px">${note}<br>${why}${base ? ` <a href="${base}/privacy">Privacy</a>` : ''}</p></div>`

  return { subject: 'Your Youbility quick results', text, html }
}
