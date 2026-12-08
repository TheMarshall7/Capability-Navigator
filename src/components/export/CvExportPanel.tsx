'use client'
import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Download, FileText, FileType2, Mail } from 'lucide-react'
import { clsx } from 'clsx'
import type { CvDraftContent } from '@/types/cv-builder'
import { CV_TEMPLATES, coverLetterToHtml, cvToHtml, type CvTemplate } from '@/lib/export/cv-html'
import { downloadBlob, printDocument, safeFilename } from '@/lib/export/print'
import { Btn } from '@/components/ui/Btn'

/** Scaled live preview of the actual export HTML. */
function Thumb({ html }: { html: string }) {
  return (
    <div className="relative h-[168px] w-full overflow-hidden rounded-lg bg-white ring-1 ring-line">
      <iframe
        title="CV preview"
        srcDoc={html}
        sandbox=""
        tabIndex={-1}
        className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
        style={{ width: 794, height: 1123, transform: 'scale(0.27)' }}
      />
    </div>
  )
}

export default function CvExportPanel({ content }: { content: CvDraftContent }) {
  const [template, setTemplate] = useState<CvTemplate>('modern')
  const [busy, setBusy] = useState<'' | 'docx'>('')
  const [error, setError] = useState('')
  const htmls = useMemo(
    () => Object.fromEntries(CV_TEMPLATES.map(t => [t.id, cvToHtml(content, t.id)])) as Record<CvTemplate, string>,
    [content],
  )
  const base = safeFilename(`${content.contact?.name || 'CV'} CV`)
  const hasLetter = !!content.cover_letter?.body

  const pdf = () => printDocument(htmls[template], base)
  const letterPdf = () => printDocument(coverLetterToHtml(content, template), safeFilename(`${content.contact?.name || ''} Cover Letter`))
  const docx = async () => {
    setBusy('docx')
    setError('')
    try {
      const { cvToDocxBlob } = await import('@/lib/export/cv-docx')
      downloadBlob(await cvToDocxBlob(content, hasLetter), `${base}.docx`)
    } catch {
      setError('Could not create the Word file, please try again.')
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-gradient-to-r from-brand-50 to-white px-5 py-4">
        <div>
          <div className="eyebrow"><Download className="h-3.5 w-3.5" /> Export</div>
          <div className="mt-1 font-display text-[16px] font-bold text-ink">Download a polished, ATS-safe CV</div>
        </div>
        <span className="text-[12px] text-slate">Single column · real text · recruiter-friendly</span>
      </div>

      <div className="grid gap-3 p-5 sm:grid-cols-3">
        {CV_TEMPLATES.map(t => {
          const on = t.id === template
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTemplate(t.id)}
              className={clsx(
                'group relative rounded-xl border bg-white p-2.5 text-left transition-all cursor-pointer',
                on ? 'border-brand-500 shadow-glow' : 'border-line hover:border-brand-200 hover:-translate-y-0.5',
              )}
            >
              <Thumb html={htmls[t.id]} />
              <div className="mt-2.5 flex items-start justify-between gap-2 px-0.5">
                <div>
                  <div className="text-[13.5px] font-semibold text-ink">{t.name}</div>
                  <div className="text-[11.5px] leading-snug text-slate">{t.blurb}</div>
                </div>
                {on && (
                  <motion.span layoutId="tpl-check" className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </motion.span>
                )}
              </div>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-line bg-canvas/60 px-5 py-4">
        <Btn size="sm" onClick={pdf}><FileText className="h-4 w-4" /> Download PDF</Btn>
        <Btn size="sm" variant="outline" onClick={docx} loading={busy === 'docx'}>
          {busy !== 'docx' && <FileType2 className="h-4 w-4" />} Word (.docx){hasLetter ? ' + letter' : ''}
        </Btn>
        {hasLetter && (
          <Btn size="sm" variant="outline" onClick={letterPdf}><Mail className="h-4 w-4" /> Cover letter PDF</Btn>
        )}
        <span className="ml-auto self-center text-[11.5px] text-slate">PDF opens your print dialog, choose “Save as PDF”.</span>
      </div>
      {error && <div className="px-5 pb-4 text-[12.5px] text-red-600">{error}</div>}
    </div>
  )
}
