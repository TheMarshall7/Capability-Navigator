'use client'
import type { CvDraftContent, CvExperience } from '@/types/cv-builder'
import { FONT_LINK, esc, paragraphs } from './print'

export type CvTemplate = 'modern' | 'executive' | 'minimal'

export const CV_TEMPLATES: { id: CvTemplate; name: string; blurb: string }[] = [
  { id: 'modern', name: 'Modern', blurb: 'Clean sans-serif with a confident blue accent' },
  { id: 'executive', name: 'Executive', blurb: 'Refined serif headings, navy rules, classic feel' },
  { id: 'minimal', name: 'Minimal', blurb: 'Monochrome and airy, maximum ATS safety' },
]

/**
 * Every template is single-column, uses real text, standard headings and no tables,
 * following the ATS rules in "Resume Builder.md". The look changes; parseability doesn't.
 */
const THEMES: Record<CvTemplate, { body: string; head: string; accent: string; ink: string; muted: string; rule: string; name: string; h2: string }> = {
  modern: {
    body: "'Inter', Arial, sans-serif",
    head: "'Plus Jakarta Sans', 'Inter', Arial, sans-serif",
    accent: '#0061F9', ink: '#0A2257', muted: '#4B5B75', rule: '#D4E8FF',
    name: 'font-size:27pt;font-weight:800;letter-spacing:-0.02em;',
    h2: 'color:#0061F9;font-size:9.5pt;letter-spacing:0.14em;text-transform:uppercase;font-weight:700;border-bottom:1.5px solid #D4E8FF;padding-bottom:4px;',
  },
  executive: {
    body: "'Inter', Arial, sans-serif",
    head: "'Source Serif 4', Georgia, serif",
    accent: '#072D6E', ink: '#111827', muted: '#4B5563', rule: '#072D6E',
    name: 'font-size:28pt;font-weight:700;letter-spacing:-0.01em;',
    h2: 'color:#072D6E;font-size:12pt;font-weight:700;border-bottom:1px solid #072D6E;padding-bottom:3px;',
  },
  minimal: {
    body: "'Inter', Arial, sans-serif",
    head: "'Inter', Arial, sans-serif",
    accent: '#111827', ink: '#111827', muted: '#4B5563', rule: '#E5E7EB',
    name: 'font-size:24pt;font-weight:700;letter-spacing:-0.01em;',
    h2: 'color:#111827;font-size:9.5pt;letter-spacing:0.16em;text-transform:uppercase;font-weight:600;border-bottom:1px solid #E5E7EB;padding-bottom:4px;',
  },
}

function expBlock(e: CvExperience, compact: boolean) {
  const loc = e.location ? `, ${esc(e.location)}` : ''
  return `<div class="role">
    <div class="role-head"><div><span class="role-title">${esc(e.title)}</span> <span class="role-co">· ${esc(e.company)}${loc}</span></div><div class="dates">${esc(e.dates)}</div></div>
    ${e.bullets?.length ? `<ul${compact ? ' class="compact"' : ''}>${e.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
  </div>`
}

function baseCss(t: (typeof THEMES)[CvTemplate]) {
  return `
  @page { size: A4; margin: 16mm 17mm 16mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: ${t.body}; color: ${t.ink}; font-size: 10pt; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  h1, h2, h3 { font-family: ${t.head}; margin: 0; }
  h1 { ${t.name} color: ${t.ink}; line-height: 1.05; }
  .headline { margin-top: 6px; font-size: 11.5pt; font-weight: 600; color: ${t.accent}; }
  .contact { margin-top: 8px; font-size: 9pt; color: ${t.muted}; }
  .contact span + span::before { content: '  |  '; color: #A0AEC0; }
  header { padding-bottom: 12px; margin-bottom: 4px; }
  section { margin-top: 16px; }
  h2 { ${t.h2} margin-bottom: 9px; }
  p { margin: 0 0 6px; }
  .skills { color: ${t.ink}; }
  .role { margin-bottom: 11px; break-inside: avoid; }
  .role-head { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
  .role-title { font-weight: 700; }
  .role-co { color: ${t.muted}; }
  .dates { font-size: 9pt; color: ${t.muted}; white-space: nowrap; }
  ul { margin: 4px 0 0; padding-left: 16px; }
  li { margin: 2px 0; padding-left: 2px; }
  li::marker { color: ${t.accent}; }
  ul.compact li { margin: 1px 0; }
  .proj { margin-bottom: 5px; }
  .proj b { font-weight: 600; }
  .edu { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 4px; }
  .muted { color: ${t.muted}; }
  @media screen { html { background: #fff; } body { padding: 15mm 17mm; max-width: 210mm; margin: 0 auto; } }
  `
}

export function cvToHtml(c: CvDraftContent, template: CvTemplate = 'modern'): string {
  const t = THEMES[template]
  const contact = [c.contact?.location, c.contact?.email, c.contact?.phone, c.contact?.linkedin].filter(Boolean)
  const relevant = c.experience?.filter(e => e.tier === 'relevant') ?? []
  const additional = c.experience?.filter(e => e.tier === 'additional') ?? []
  const accentBar = template === 'modern' ? `<div style="height:5px;width:56px;border-radius:3px;background:linear-gradient(90deg,#0061F9,#0A8FE8);margin-bottom:14px"></div>` : ''

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(c.contact?.name || 'CV')}</title>${FONT_LINK}
<style>${baseCss(t)}</style></head><body>
<header>
  ${accentBar}
  <h1>${esc(c.contact?.name || '')}</h1>
  ${c.headline ? `<div class="headline">${esc(c.headline)}</div>` : ''}
  ${contact.length ? `<div class="contact">${contact.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
</header>

${c.summary ? `<section><h2>Professional Summary</h2>${paragraphs(c.summary)}</section>` : ''}

${c.core_skills?.length ? `<section><h2>Core Skills</h2><div class="skills">${c.core_skills.map(esc).join('  |  ')}</div></section>` : ''}

${c.relevant_projects?.length ? `<section><h2>Certifications &amp; Projects</h2>${c.relevant_projects.map(p => `<div class="proj"><b>${esc(p.title)}</b>, ${esc(p.description)}</div>`).join('')}</section>` : ''}

${relevant.length ? `<section><h2>Relevant Experience</h2>${relevant.map(e => expBlock(e, false)).join('')}</section>` : ''}

${additional.length ? `<section><h2>Additional Experience</h2>${additional.map(e => expBlock(e, true)).join('')}</section>` : ''}

${c.education?.length ? `<section><h2>Education</h2>${c.education.map(e => `<div class="edu"><div><b>${esc(e.qualification)}</b> <span class="muted">· ${esc(e.institution)}</span>${e.notes ? `<div class="muted" style="font-size:9pt">${esc(e.notes)}</div>` : ''}</div><div class="dates">${esc(e.year)}</div></div>`).join('')}</section>` : ''}

${c.skills?.developing?.length ? `<section><h2>Developing Skills</h2><div class="skills">${c.skills.developing.map(esc).join('  |  ')}</div></section>` : ''}
</body></html>`
}

export function coverLetterToHtml(c: CvDraftContent, template: CvTemplate = 'modern'): string {
  const t = THEMES[template]
  const contact = [c.contact?.location, c.contact?.email, c.contact?.phone, c.contact?.linkedin].filter(Boolean)
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Cover letter</title>${FONT_LINK}
<style>${baseCss(t)}
  @page { margin: 22mm 22mm 20mm; }
  body { font-size: 10.5pt; line-height: 1.65; }
  .letter p { margin: 0 0 12px; }
  .date { margin: 26px 0 20px; color: ${t.muted}; font-size: 9.5pt; }
  header { border-bottom: 1.5px solid ${t.rule}; padding-bottom: 14px; }
</style></head><body>
<header>
  <h1 style="font-size:22pt">${esc(c.contact?.name || '')}</h1>
  ${c.headline ? `<div class="headline">${esc(c.headline)}</div>` : ''}
  ${contact.length ? `<div class="contact">${contact.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
</header>
<div class="date">${today}</div>
<div class="letter">
  ${paragraphs(c.cover_letter?.opening)}
  ${paragraphs(c.cover_letter?.body)}
  ${paragraphs(c.cover_letter?.closing)}
</div>
</body></html>`
}
