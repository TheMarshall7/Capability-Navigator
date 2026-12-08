'use client'
import type { CvDraftContent, CvExperience } from '@/types/cv-builder'

const BLUE = '2563EB'
const INK = '0F1E3D'
const MUTED = '5B6B85'

/** Builds an ATS-safe Word document (single column, real headings, no tables). */
export async function cvToDocxBlob(c: CvDraftContent, withCoverLetter = false): Promise<Blob> {
  const {
    AlignmentType, BorderStyle, Document, LevelFormat, Packer, Paragraph, TabStopType, TextRun, PageBreak,
  } = await import('docx')

  const RIGHT_TAB = 9638 // ~17cm text width in twips

  const heading = (text: string) =>
    new Paragraph({
      spacing: { before: 260, after: 100 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: 'DCE7FE', space: 3 } },
      children: [new TextRun({ text: text.toUpperCase(), bold: true, color: BLUE, size: 19, characterSpacing: 30, font: 'Calibri' })],
    })

  const body = (text: string, opts: { color?: string; italics?: boolean; after?: number } = {}) =>
    new Paragraph({
      spacing: { after: opts.after ?? 80, line: 276 },
      children: [new TextRun({ text, color: opts.color ?? INK, italics: opts.italics, size: 20, font: 'Calibri' })],
    })

  const bullet = (text: string) =>
    new Paragraph({
      numbering: { reference: 'yb-bullets', level: 0 },
      spacing: { after: 40, line: 264 },
      children: [new TextRun({ text, size: 20, color: INK, font: 'Calibri' })],
    })

  const role = (e: CvExperience) => [
    new Paragraph({
      spacing: { before: 120, after: 30 },
      tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
      keepNext: true,
      children: [
        new TextRun({ text: e.title, bold: true, size: 21, color: INK, font: 'Calibri' }),
        new TextRun({ text: `  ·  ${e.company}${e.location ? `, ${e.location}` : ''}`, size: 20, color: MUTED, font: 'Calibri' }),
        new TextRun({ text: `\t${e.dates}`, size: 18, color: MUTED, font: 'Calibri' }),
      ],
    }),
    ...(e.bullets ?? []).map(bullet),
  ]

  const contact = [c.contact?.location, c.contact?.email, c.contact?.phone, c.contact?.linkedin].filter(Boolean).join('  |  ')
  const relevant = c.experience?.filter(e => e.tier === 'relevant') ?? []
  const additional = c.experience?.filter(e => e.tier === 'additional') ?? []

  const children: InstanceType<typeof Paragraph>[] = [
    new Paragraph({
      spacing: { after: 40 },
      children: [new TextRun({ text: c.contact?.name || '', bold: true, size: 52, color: INK, font: 'Calibri' })],
    }),
  ]
  if (c.headline) children.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: c.headline, bold: true, size: 23, color: BLUE, font: 'Calibri' })] }))
  if (contact) children.push(body(contact, { color: MUTED, after: 120 }))

  if (c.summary) {
    children.push(heading('Professional Summary'))
    c.summary.split(/\n{2,}/).forEach(p => children.push(body(p.trim())))
  }
  if (c.core_skills?.length) {
    children.push(heading('Core Skills'))
    children.push(body(c.core_skills.join('  |  ')))
  }
  if (c.relevant_projects?.length) {
    children.push(heading('Certifications & Projects'))
    c.relevant_projects.forEach(p =>
      children.push(new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({ text: p.title, bold: true, size: 20, color: INK, font: 'Calibri' }),
          new TextRun({ text: `, ${p.description}`, size: 20, color: INK, font: 'Calibri' }),
        ],
      })),
    )
  }
  if (relevant.length) {
    children.push(heading('Relevant Experience'))
    relevant.forEach(e => children.push(...role(e)))
  }
  if (additional.length) {
    children.push(heading('Additional Experience'))
    additional.forEach(e => children.push(...role(e)))
  }
  if (c.education?.length) {
    children.push(heading('Education'))
    c.education.forEach(e => {
      children.push(new Paragraph({
        spacing: { after: 40 },
        tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
        children: [
          new TextRun({ text: e.qualification, bold: true, size: 20, color: INK, font: 'Calibri' }),
          new TextRun({ text: `  ·  ${e.institution}`, size: 20, color: MUTED, font: 'Calibri' }),
          new TextRun({ text: `\t${e.year}`, size: 18, color: MUTED, font: 'Calibri' }),
        ],
      }))
      if (e.notes) children.push(body(e.notes, { color: MUTED }))
    })
  }
  if (c.skills?.developing?.length) {
    children.push(heading('Developing Skills'))
    children.push(body(c.skills.developing.join('  |  ')))
  }

  if (withCoverLetter && c.cover_letter) {
    children.push(new Paragraph({ children: [new PageBreak()] }))
    children.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: c.contact?.name || '', bold: true, size: 36, color: INK, font: 'Calibri' })] }))
    if (contact) children.push(body(contact, { color: MUTED, after: 320 }))
    children.push(body(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), { color: MUTED, after: 240 }))
    ;[c.cover_letter.opening, c.cover_letter.body, c.cover_letter.closing]
      .join('\n\n')
      .split(/\n{2,}/)
      .map(s => s.trim())
      .filter(Boolean)
      .forEach(p => children.push(body(p, { after: 200 })))
  }

  const doc = new Document({
    creator: 'Youbility',
    title: `${c.contact?.name || 'CV'}, CV`,
    styles: { default: { document: { run: { font: 'Calibri', size: 20 } } } },
    numbering: {
      config: [{
        reference: 'yb-bullets',
        levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 240 } } } }],
      }],
    },
    sections: [{ properties: { page: { margin: { top: 900, bottom: 900, left: 1000, right: 1000 } } }, children }],
  })
  return Packer.toBlob(doc)
}
