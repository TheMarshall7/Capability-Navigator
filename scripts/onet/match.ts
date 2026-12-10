import { readFileSync, writeFileSync } from 'node:fs'
import { CAREERS } from '../../src/lib/assessment/careers'
const dir = process.argv[2]
const rows = (f: string) => readFileSync(`${dir}/${f}`, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'))
const norm = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
  .replace(/isation/g, 'ization').replace(/ise\b/g, 'ize').replace(/our\b/g, 'or').replace(/ogramme/g, 'ogram').replace(/centre/g, 'center').replace(/tre\b/g, 'ter')
// title → SOC codes, with a priority (occupation title best)
const index = new Map<string, Map<string, number>>()
const put = (t: string, soc: string, pri: number) => { const k = norm(t); if (!k) return; const m = index.get(k) ?? new Map(); m.set(soc, Math.max(m.get(soc) ?? 0, pri)); index.set(k, m) }
const occ = new Map<string, string>()
for (const [soc, title] of rows('Occupation Data.txt')) { occ.set(soc, title); put(title, soc, 3) }
for (const [soc, alt, short] of rows('Alternate Titles.txt')) { put(alt, soc, 2); if (short && short !== 'n/a') put(short, soc, 2) }
for (const [soc, t] of rows('Sample of Reported Titles.txt')) put(t, soc, 2)
const UK: Record<string, string> = { solicitor: 'lawyer', barrister: 'lawyer', 'estate agent': 'real estate sales agent', chemist: 'chemist', 'gp': 'family medicine physician', lorry: 'truck' }
const GENERIC = new Set(['and','the','all','other','for','of','manager','management','designer','design','coordinator','operation','operations','specialist','officer','assistant','worker','technician','analyst','adviser','advisor','consultant','lead','leader','team','senior','junior','head','executive','administrator','supervisor','except','service','services','support','first','line','general'].map(w => w.replace(/s$/, '')))
const out: Record<string, { soc: string; onet: string; how: string }> = {}
let exact = 0
for (const c of CAREERS) {
  const names = [c.title, ...c.alt]
  let hit: { soc: string; pri: number; how: string } | null = null
  for (const n of names) {
    for (const v of [n, UK[norm(n)] ?? '']) {
      const m = v && index.get(norm(v))
      if (!m) continue
      const stem = (w: string) => w.replace(/(ies)$/, 'y').replace(/s$/, '')
      const toks = (t: string) => new Set(norm(t).split(' ').filter(w => w.length > 2 && !GENERIC.has(w)).map(stem))
      const mine = toks(n)
      const overlap = (soc: string) => { const o = toks(occ.get(soc) ?? ''); let k = 0; mine.forEach(w => { if (o.has(w)) k++ }); return k }
      const ranked = Array.from(m.entries()).map(([soc, pri]) => ({ soc, pri, ov: overlap(soc) })).sort((a, b) => b.pri - a.pri || b.ov - a.ov || (a.soc.endsWith('.00') ? -1 : 1))
      const best = ranked[0]
      // trust it when it's the occupation's own title, or its name shares a word with ours, or the title points to one occupation only
      const ok = best.pri === 3 || best.ov > 0 || m.size === 1
      if (!ok) continue
      const score = best.pri * 10 + best.ov
      if (!hit || score > hit.pri) hit = { soc: best.soc, pri: score, how: n === c.title ? 'title' : 'alt' }
    }
    if (hit) break
  }
  if (hit) { out[c.id] = { soc: hit.soc, onet: occ.get(hit.soc) ?? '', how: hit.how }; exact++ }
}
console.log('matched', exact, 'of', CAREERS.length)
writeFileSync(`${dir}/matches.json`, JSON.stringify(out, null, 1))
const miss = CAREERS.filter(c => !out[c.id]).map(c => c.title)
console.log('unmatched sample:', miss.slice(0, 60).join(' | '))
const sample = Object.entries(out).filter((_, i) => i % 9 === 0).map(([id, v]) => `${CAREERS.find(c => c.id === id)!.title} → ${v.onet}`)
console.log(sample.join('\n'))
