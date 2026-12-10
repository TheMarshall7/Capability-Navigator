import { readFileSync, writeFileSync } from 'node:fs'
import { CAREERS } from '../../src/lib/assessment/careers'
import { HOLLAND } from '../../src/lib/assessment/questions'
const [dir, outFile] = process.argv.slice(2)
const rows = (f: string) => readFileSync(`${dir}/${f}`, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'))
const matches: Record<string, { soc: string; onet: string; how: string }> = JSON.parse(readFileSync(`${dir}/matches.json`, 'utf8'))
const occTitle = new Map(rows('Occupation Data.txt').map(r => [r[0], r[1]]))
// Interests: OI scores 1-7 per letter
const LETTER: Record<string, string> = { Realistic: 'R', Investigative: 'I', Artistic: 'A', Social: 'S', Enterprising: 'E', Conventional: 'C' }
const oi = new Map<string, Record<string, number>>()
const HIGH = new Map<string, string[]>() // O*NET's own high-point code: 1-6 = R I A S E C, 0 = none
for (const r of rows('Interests.txt')) {
  if (r[3] === 'OI' && LETTER[r[2]]) { const m = oi.get(r[0]) ?? {}; m[LETTER[r[2]]] = Number(r[4]); oi.set(r[0], m) }
  if (r[3] === 'IH') { const n = Math.round(Number(r[4])); const pos = /^First/.test(r[2]) ? 0 : /^Second/.test(r[2]) ? 1 : 2; const h = HIGH.get(r[0]) ?? ['', '', '']; h[pos] = n ? 'RIASEC'[n - 1] : ''; HIGH.set(r[0], h) }
}
// Work styles: WI importance, z-scored across all occupations
const ws = new Map<string, Record<string, number>>()
for (const r of rows('Work Styles.txt')) if (r[3] === 'WI') { const m = ws.get(r[0]) ?? {}; m[r[2]] = Number(r[4]); ws.set(r[0], m) }
const names = Array.from(new Set(Array.from(ws.values()).flatMap(m => Object.keys(m))))
const stats: Record<string, { mean: number; sd: number }> = {}
for (const n of names) { const v = Array.from(ws.values()).map(m => m[n]).filter(x => x != null); const mean = v.reduce((a, b) => a + b, 0) / v.length; const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length) || 1; stats[n] = { mean, sd } }
const P5: Record<string, string[]> = {
  E: ['Social Orientation', 'Leadership Orientation', 'Self-Confidence'],
  O: ['Innovation', 'Intellectual Curiosity'],
  C: ['Dependability', 'Attention to Detail', 'Achievement Orientation', 'Perseverance'],
  A: ['Empathy', 'Cooperation'],
  S: ['Stress Tolerance', 'Self-Control', 'Adaptability'],
}
const toLetter = Object.fromEntries(Object.entries(HOLLAND).map(([k, v]) => [k, v.letter]))
// Checked by hand: title matches that point at the wrong occupation
const DENY = new Set(['customer-success-manager', 'customer-experience-manager', 'studio-manager', 'gas-engineer', 'content-creator', 'interaction-designer', 'exhibition-designer', 'change-manager', 'inventory-planner', 'stock-controller', 'maintenance-planner', 'grants-officer', 'mortgage-advisor', 'photo-retoucher', 'operations-coordinator', 'programme-manager', 'location-manager', 'ux-ui-designer', 'technical-artist', 'team-leader', 'arts-administrator', 'service-delivery-manager', 'production-planner', 'business-support-officer', 'lease-administrator', 'conveyancer'])
const out: Record<string, { soc: string; occ: string; code: string; ws?: number[] }> = {}
let kept = 0, dropped: string[] = []
for (const c of CAREERS) {
  const m = matches[c.id]
  if (!m || DENY.has(c.id)) continue
  const scores = oi.get(m.soc)
  if (!scores) continue
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1])
  // O*NET's published high-point code; when it gives one letter, add the next ones scoring 3.5+ on the 1-7 scale
  const high = (HIGH.get(m.soc) ?? []).filter(Boolean)
  const extra = ranked.filter(([l, v]) => !high.includes(l) && v >= 3.5).map(([l]) => l)
  const code = (high.length ? [...high, ...(high.length < 2 ? extra : [])] : ranked.map(([l]) => l)).slice(0, 3).join('')
  const ours = (c.ownInterests ?? c.interests).map(i => toLetter[i])
  const sing = (t: string) => t.toLowerCase().replace(/[^a-z ]/g, '').split(' ').map(w => w.replace(/s$/, '')).join(' ')
  const exact = sing(occTitle.get(m.soc) ?? '') === sing(c.title)
  // cross-check: drop a title match that shares no interest letter at all with the career (likely the wrong occupation)
  if (!exact && !ours.some(l => code.includes(l))) { dropped.push(`${c.title} → ${m.onet} (${code} vs ${ours.join('')})`); continue }
  const w = ws.get(m.soc)
  const p5 = w ? (['E', 'O', 'C', 'A', 'S'] as const).map(k => { const z = P5[k].map(n => (w[n] - stats[n].mean) / stats[n].sd).reduce((a, b) => a + b, 0) / P5[k].length; return Math.max(5, Math.min(95, Math.round(50 + 18 * z))) }) : undefined
  out[c.id] = { soc: m.soc, occ: occTitle.get(m.soc) ?? '', code, ...(p5 ? { ws: p5 } : {}) }
  kept++
}
console.log('kept', kept, 'dropped', dropped.length)
console.log(dropped.slice(0, 40).join('\n'))
const changed = CAREERS.filter(c => out[c.id] && out[c.id].code !== (c.ownInterests ?? c.interests).map(i => toLetter[i]).join('')).slice(0, 15).map(c => `${c.title}: ours ${(c.ownInterests ?? c.interests).map(i => toLetter[i]).join('')} → O*NET ${out[c.id].code}`)
console.log('--- sample code changes\n' + changed.join('\n'))
const body = Object.entries(out).map(([id, v]) => `  ${JSON.stringify(id)}: [${JSON.stringify(v.soc)}, ${JSON.stringify(v.code)}${v.ws ? `, [${v.ws.join(', ')}]` : ''}],`).join('\n')
writeFileSync(outFile, `// Generated from O*NET 30.2 (National Center for O*NET Development, U.S. Department of Labor),
// licensed under CC BY 4.0: https://www.onetcenter.org/license_db.html. Modified: careers were
// matched to O*NET occupations by title and cross-checked against each career's main interest.
// Each entry: [O*NET-SOC code, Holland code (O*NET's interest high-points, topped up with letters
// scoring 3.5+ on 1-7 when it gives only one), work-style demand 0-100 for outgoing, open to ideas, organised, people-focused,
// steady under pressure (from O*NET work-style importance, relative to all occupations)].
// Regenerate with scripts/onet (see scripts/onet/README.md). Do not edit by hand.

export const ONET_VERSION = 'O*NET 30.2'
export const ONET_CAREERS: Record<string, [soc: string, code: string, workStyles?: number[]]> = {
${body}
}
`)
