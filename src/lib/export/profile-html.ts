'use client'
import { FONT_LINK, LOGO_MARK_SVG, WORDMARK_HTML, esc } from './print'

export interface ProfileExportData {
  name: string
  generatedAt: string
  summary: string
  capabilities: { title: string; explanation: string; evidence?: string }[]
  hiddenStrengths: { title: string; explanation: string }[]
  workStyle?: string | null
  cvUndersells?: string | null
  pathways?: { title: string; overlap: number; reason?: string; time?: string; difficulty?: string; firstStep?: string }[]
}

/** A designed, shareable capability report (not ATS-bound, so it can be richer than the CV). */
export function profileToHtml(d: ProfileExportData): string {
  const date = new Date(d.generatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const logo = LOGO_MARK_SVG(32)

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(d.name)}, Capability Profile</title>${FONT_LINK}
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: 'Inter', Arial, sans-serif; color: #0A2257; font-size: 10pt; line-height: 1.55; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  h1, h2, h3 { font-family: 'Plus Jakarta Sans', 'Inter', sans-serif; margin: 0; letter-spacing: -0.02em; }
  .cover { background: radial-gradient(500px 260px at 90% 0%, rgba(26,140,251,.55), transparent 60%), linear-gradient(135deg, #0B1733, #072D6E 60%, #0050D6); color: #fff; padding: 22mm 18mm 16mm; }
  .brand { display: flex; align-items: center; gap: 10px; font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; font-size: 14pt; }
  .brand span { color: #C4E6FF; }
  .eyebrow { margin-top: 22mm; font-size: 8.5pt; letter-spacing: .18em; text-transform: uppercase; color: #C4E6FF; font-weight: 600; }
  .cover h1 { font-size: 32pt; font-weight: 800; margin-top: 6px; }
  .cover .date { color: rgba(255,255,255,.65); margin-top: 6px; font-size: 9.5pt; }
  .summary { margin-top: 12mm; font-size: 12pt; line-height: 1.6; color: rgba(255,255,255,.92); max-width: 155mm; }
  main { padding: 12mm 18mm 16mm; }
  h2 { font-size: 13pt; font-weight: 800; color: #0A2257; margin: 8mm 0 4mm; display: flex; align-items: center; gap: 8px; }
  h2::before { content: ''; width: 18px; height: 4px; border-radius: 2px; background: linear-gradient(90deg,#0061F9,#0A8FE8); }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
  .cap { border: 1px solid #DCE6F5; border-radius: 10px; padding: 4mm; break-inside: avoid; background: #fff; }
  .cap h3 { font-size: 10.5pt; font-weight: 700; margin-bottom: 4px; }
  .cap p { margin: 0; color: #4B5B75; font-size: 9.2pt; }
  .ev { margin-top: 3mm; background: #EAF3FF; color: #0050D6; border-radius: 6px; padding: 2.5mm 3mm; font-size: 8.6pt; }
  .hidden { border-left: 3px solid #0A8FE8; background: #EFF9FF; border-radius: 0 10px 10px 0; padding: 3.5mm 4mm; margin-bottom: 3mm; break-inside: avoid; }
  .hidden h3 { font-size: 10pt; font-weight: 700; margin-bottom: 2px; }
  .hidden p { margin: 0; color: #4B5B75; font-size: 9.2pt; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
  .note { background: #F5F8FD; border-radius: 10px; padding: 4mm; break-inside: avoid; }
  .note h3 { font-size: 9pt; letter-spacing: .12em; text-transform: uppercase; color: #0061F9; margin-bottom: 4px; }
  .note p { margin: 0; color: #4B5B75; font-size: 9.2pt; }
  .path { display: grid; grid-template-columns: 1fr 34mm; gap: 4mm; align-items: center; border: 1px solid #DCE6F5; border-radius: 10px; padding: 3.5mm 4mm; margin-bottom: 3mm; break-inside: avoid; }
  .path h3 { font-size: 10.5pt; font-weight: 700; }
  .path p { margin: 2px 0 0; color: #4B5B75; font-size: 9pt; }
  .meta { color: #5B6B85; font-size: 8.5pt; margin-top: 3px; }
  .bar { height: 6px; border-radius: 3px; background: #EAF0FA; overflow: hidden; }
  .bar i { display: block; height: 100%; border-radius: 3px; background: linear-gradient(90deg,#1A8CFB,#0050D6); }
  .pct { font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; font-size: 14pt; color: #0061F9; text-align: right; margin-bottom: 3px; }
  footer { margin-top: 10mm; padding-top: 4mm; border-top: 1px solid #DCE6F5; color: #8A98B0; font-size: 8pt; display: flex; justify-content: space-between; }
</style></head><body>
<div class="cover">
  <div class="brand">${logo}${WORDMARK_HTML(true)}</div>
  <div class="eyebrow">Capability Profile</div>
  <h1>${esc(d.name)}</h1>
  <div class="date">Generated ${date}</div>
  <div class="summary">${esc(d.summary)}</div>
</div>
<main>
  ${d.capabilities.length ? `<h2>Core capabilities</h2><div class="grid">${d.capabilities.map(c => `<div class="cap"><h3>${esc(c.title)}</h3><p>${esc(c.explanation)}</p>${c.evidence ? `<div class="ev">Evidence: ${esc(c.evidence)}</div>` : ''}</div>`).join('')}</div>` : ''}
  ${d.hiddenStrengths.length ? `<h2>Hidden strengths</h2>${d.hiddenStrengths.map(h => `<div class="hidden"><h3>${esc(h.title)}</h3><p>${esc(h.explanation)}</p></div>`).join('')}` : ''}
  ${d.workStyle || d.cvUndersells ? `<h2>How you work</h2><div class="two">${d.workStyle ? `<div class="note"><h3>Work style</h3><p>${esc(d.workStyle)}</p></div>` : ''}${d.cvUndersells ? `<div class="note"><h3>What your CV undersells</h3><p>${esc(d.cvUndersells)}</p></div>` : ''}</div>` : ''}
  ${d.pathways?.length ? `<h2>Career pathways</h2>${d.pathways.map(p => `<div class="path"><div><h3>${esc(p.title)}</h3>${p.reason ? `<p>${esc(p.reason)}</p>` : ''}<div class="meta">${[p.difficulty && `Difficulty: ${esc(p.difficulty)}`, p.time && `Timeline: ${esc(p.time)}`].filter(Boolean).join('  ·  ')}</div></div><div><div class="pct">${Math.round(p.overlap)}%</div><div class="bar"><i style="width:${Math.max(0, Math.min(100, p.overlap))}%"></i></div><div class="meta" style="text-align:right">current overlap</div></div></div>`).join('')}` : ''}
  <footer><span>Youbility · Your ability, mapped.</span><span>AI output is guidance, not a judgement of your worth.</span></footer>
</main>
</body></html>`
}

export interface RoadmapExportData {
  title: string
  overlap: number
  time?: string
  difficulty?: string
  existingStrengths: string[]
  skillGaps: string[]
  firstThreeActions: string[]
  suggestedLearning: string[]
  portfolioEvidence: string[]
  threeMonthPlan: string[]
  sixMonthPlan: string[]
  twelveMonthPlan: string[]
  entryRoutes: string[]
  jobSearchTerms: string[]
}

export function roadmapToHtml(d: RoadmapExportData): string {
  const list = (items: string[]) => items.length ? `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''
  const phase = (label: string, color: string, items: string[]) => items.length ? `<div class="phase" style="border-color:${color}"><div class="ph" style="color:${color}">${label}</div>${list(items)}</div>` : ''
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Roadmap, ${esc(d.title)}</title>${FONT_LINK}
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: 'Inter', Arial, sans-serif; color: #0A2257; font-size: 10pt; line-height: 1.55; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  h1, h2 { font-family: 'Plus Jakarta Sans', sans-serif; margin: 0; letter-spacing: -0.02em; }
  .cover { background: linear-gradient(135deg, #0B1733, #072D6E 60%, #0050D6); color: #fff; padding: 16mm 18mm 12mm; display: flex; justify-content: space-between; align-items: center; gap: 10mm; }
  .eyebrow { font-size: 8.5pt; letter-spacing: .18em; text-transform: uppercase; color: #C4E6FF; font-weight: 600; }
  .cover h1 { font-size: 26pt; font-weight: 800; margin-top: 4px; }
  .chips { margin-top: 8px; color: rgba(255,255,255,.75); font-size: 9.5pt; }
  .ring { width: 30mm; height: 30mm; border-radius: 50%; background: conic-gradient(#5CC4FF ${Math.max(0, Math.min(100, d.overlap)) * 3.6}deg, rgba(255,255,255,.15) 0); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .ring div { width: 23mm; height: 23mm; border-radius: 50%; background: #13285F; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: 'Plus Jakarta Sans'; font-weight: 800; font-size: 15pt; }
  .ring small { font-family: 'Inter'; font-weight: 500; font-size: 6.5pt; color: rgba(255,255,255,.6); letter-spacing: .1em; text-transform: uppercase; }
  main { padding: 10mm 18mm 14mm; }
  h2 { font-size: 12pt; font-weight: 800; margin: 7mm 0 3mm; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
  .box { border: 1px solid #DCE6F5; border-radius: 10px; padding: 4mm; break-inside: avoid; }
  .box h2 { margin-top: 0; font-size: 10.5pt; }
  ul { margin: 0; padding-left: 15px; }
  li { margin: 2px 0; color: #374560; }
  li::marker { color: #0061F9; }
  .phase { border-left: 3px solid; padding: 1mm 0 1mm 5mm; margin-bottom: 4mm; break-inside: avoid; }
  .ph { font-weight: 700; font-size: 9pt; letter-spacing: .1em; text-transform: uppercase; margin-bottom: 2px; }
  .tags span { display: inline-block; background: #EAF3FF; color: #0050D6; border-radius: 99px; padding: 1.5mm 3mm; margin: 0 1.5mm 1.5mm 0; font-size: 8.8pt; }
  footer { margin-top: 8mm; padding-top: 3mm; border-top: 1px solid #DCE6F5; color: #8A98B0; font-size: 8pt; }
</style></head><body>
<div class="cover"><div><div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:12pt">${LOGO_MARK_SVG(22)}${WORDMARK_HTML(true)}</div><div class="eyebrow">Transition roadmap</div><h1>Becoming a ${esc(d.title)}</h1><div class="chips">${[d.time, d.difficulty && `${esc(d.difficulty)} effort`].filter(Boolean).map(x => esc(x)).join('  ·  ')}</div></div><div class="ring"><div>${Math.round(d.overlap)}%<small>overlap</small></div></div></div>
<main>
  <div class="two"><div class="box"><h2>You already have</h2>${list(d.existingStrengths)}</div><div class="box"><h2>Gaps to close</h2>${list(d.skillGaps)}</div></div>
  ${d.firstThreeActions.length ? `<h2>Your first 3 actions</h2>${list(d.firstThreeActions)}` : ''}
  <h2>12-month timeline</h2>
  ${phase('First 3 months', '#0061F9', d.threeMonthPlan)}${phase('Months 4 to 6', '#0A8FE8', d.sixMonthPlan)}${phase('Months 7 to 12', '#0A84F0', d.twelveMonthPlan)}
  <div class="two">${d.suggestedLearning.length ? `<div class="box"><h2>Suggested learning</h2>${list(d.suggestedLearning)}</div>` : ''}${d.portfolioEvidence.length ? `<div class="box"><h2>Portfolio evidence</h2>${list(d.portfolioEvidence)}</div>` : ''}</div>
  ${d.entryRoutes.length ? `<h2>Entry routes</h2>${list(d.entryRoutes)}` : ''}
  ${d.jobSearchTerms.length ? `<h2>Search terms</h2><div class="tags">${d.jobSearchTerms.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
  <footer>Youbility · Your ability, mapped. AI output is guidance, adapt it to your situation.</footer>
</main></body></html>`
}
