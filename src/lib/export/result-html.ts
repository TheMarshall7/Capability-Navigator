'use client'
import type { Section, ToolResult } from '@/lib/tools/types'
import { FONT_LINK, LOGO_MARK_SVG, WORDMARK_HTML, esc } from './print'

function section(s: Section): string {
  const h = s.title ? `<h2>${esc(s.title)}</h2>` : ''
  switch (s.type) {
    case 'text': return `${h}<p>${esc(s.body).replace(/\n/g, '<br/>')}</p>`
    case 'list': return `${h}<${s.style === 'number' ? 'ol' : 'ul'}>${s.items.map(i => `<li>${esc(i)}</li>`).join('')}</${s.style === 'number' ? 'ol' : 'ul'}>`
    case 'cards': return `${h}<div class="grid">${s.cards.map(c => `<div class="box"><b>${esc(c.title)}</b>${c.tag ? ` <span class="tag">${esc(c.tag)}</span>` : ''}<p>${esc(c.body)}</p>${c.meta ? `<small>${esc(c.meta)}</small>` : ''}</div>`).join('')}</div>`
    case 'score': return `${h}<div class="score"><span>${s.value}</span>/100 ${s.note ? `${esc(s.note)}` : ''}</div>`
    case 'meter': return `${h}${s.bars.map(b => `<div class="bar"><div class="bl"><span>${esc(b.label)}</span><b>${b.value}</b></div><div class="bt"><i style="width:${b.value}%"></i></div>${b.note ? `<small>${esc(b.note)}</small>` : ''}</div>`).join('')}`
    case 'compare': return `${h}<table><tr><th></th>${s.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${s.rows.map(r => `<tr><td><b>${esc(r.label)}</b></td>${r.values.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table>`
    case 'steps': return `${h}<ol class="steps">${s.steps.map(st => `<li><b>${esc(st.title)}</b>${st.when ? ` <small>${esc(st.when)}</small>` : ''}<br/>${esc(st.body)}</li>`).join('')}</ol>`
    case 'copy': return `${h}<div class="copy">${esc(s.text).replace(/\n/g, '<br/>')}</div>`
    case 'beforeAfter': return `${h}${s.pairs.map(p => `<div class="ba"><div><small>BEFORE</small><p>${esc(p.before)}</p></div><div><small>AFTER</small><p><b>${esc(p.after)}</b></p></div></div>${p.why ? `<p class="why">Why: ${esc(p.why)}</p>` : ''}`).join('')}`
    case 'chips': return `${h}<p>${s.items.map(i => `<span class="tag">${esc(i)}</span>`).join(' ')}</p>`
    case 'story': return `${h}<div class="grid">${([['Situation', s.situation], ['Task', s.task], ['Action', s.action], ['Result', s.result]] as const).map(([k, v]) => `<div class="box"><b>${k}</b><p>${esc(v)}</p></div>`).join('')}</div>`
  }
}

export function resultToHtml(toolTitle: string, r: ToolResult): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(r.title)}</title>${FONT_LINK}
<style>
@page { size: A4; margin: 16mm; }
body { font-family: 'Inter', Arial, sans-serif; color: #0A2257; font-size: 10pt; line-height: 1.55; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
header { display:flex; align-items:center; gap:8px; font-size: 13pt; padding-bottom: 8px; border-bottom: 2px solid #D4E8FF; margin-bottom: 14px; }
h1 { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 20pt; margin: 0 0 4px; }
h2 { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11.5pt; margin: 16px 0 6px; color: #0061F9; }
.eyebrow { font-size: 8pt; letter-spacing: .14em; text-transform: uppercase; color: #0A8FE8; font-weight: 700; }
.grid { display:grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.box { border: 1px solid #DCE6F5; border-radius: 8px; padding: 8px 10px; break-inside: avoid; }
.box p { margin: 4px 0 0; color: #3D4F6E; }
.tag { display:inline-block; background:#EAF3FF; color:#0050D6; border-radius: 99px; padding: 1px 8px; font-size: 8.5pt; margin: 0 4px 4px 0; }
.score span { font-family: 'Plus Jakarta Sans'; font-size: 22pt; font-weight: 800; color: #0061F9; }
.bar { margin-bottom: 6px; } .bl { display:flex; justify-content:space-between; } .bt { height: 6px; background:#EAF3FF; border-radius: 3px; overflow:hidden; } .bt i { display:block; height:100%; background: linear-gradient(90deg,#0A9BFA,#0061F9); }
table { width:100%; border-collapse: collapse; } th, td { border-bottom: 1px solid #DCE6F5; padding: 5px 6px; text-align:left; vertical-align: top; } th { color:#0050D6; }
.copy { background:#F3F8FE; border-left: 3px solid #0061F9; padding: 8px 10px; border-radius: 0 8px 8px 0; }
.ba { display:grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 4px; } .ba small { color:#5B6B85; font-weight:700; letter-spacing:.1em; } .ba p { margin: 2px 0 0; }
.why { color:#5B6B85; font-size: 9pt; margin: 0 0 8px; }
.steps li { margin-bottom: 5px; }
small { color:#0A8FE8; }
footer { margin-top: 18px; color:#8A98B0; font-size: 8pt; border-top: 1px solid #DCE6F5; padding-top: 6px; }
</style></head><body>
<header>${LOGO_MARK_SVG(24)}${WORDMARK_HTML(false)}</header>
<div class="eyebrow">${esc(toolTitle)}</div>
<h1>${esc(r.title)}</h1>
${r.summary ? `<p>${esc(r.summary)}</p>` : ''}
${r.sections.map(section).join('\n')}
<footer>Youbility · AI output is guidance, adapt it to your situation.${r.sources?.length ? ` Sources: ${r.sources.map(esc).join(', ')}.` : ''}</footer>
</body></html>`
}
