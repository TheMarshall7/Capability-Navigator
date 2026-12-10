'use client'
import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ClipboardList, Download, Trash2, X } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { ToolOutput } from '@/components/tools/ToolOutput'
import { ToolIcon } from '@/components/tools/icons'
import { TOOL_MAP } from '@/lib/tools/registry'
import { useItems, type Item } from '@/lib/use-items'
import type { SavedResult } from '@/lib/records'
import { printDocument, safeFilename } from '@/lib/export/print'
import { resultToHtml } from '@/lib/export/result-html'
import { StorageNote } from '@/components/ui/StorageNote'

export default function LibraryPage() {
  const { items, remove, mode } = useItems<SavedResult>('tool_result')
  const [open, setOpen] = useState<Item<SavedResult> | null>(null)

  return (
    <div className="page-shell">
      <PageHeader eyebrow={<><ClipboardList className="h-3.5 w-3.5" /> My library</>} title="Saved results" subtitle="Everything you’ve saved from the tools, reopen, copy or download any time." />
      <StorageNote mode={mode} />
      {mode !== 'loading' && !items.length && (
        <div className="card p-10 text-center">
          <p className="text-slate">Nothing saved yet. Use any tool and press <b>Save to my library</b>.</p>
          <Link href="/tools"><Btn className="mt-4">Browse tools</Btn></Link>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(it => {
          const tool = TOOL_MAP[it.data.tool]
          return (
            <div key={it.id} className="card card-hover flex flex-col p-5">
              <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-brand-600">
                <ToolIcon name={tool?.icon || 'Sparkles'} className="h-3.5 w-3.5" /> {tool?.title || it.data.tool}
              </div>
              <div className="mt-2 font-display text-[16px] font-bold text-ink">{it.data.title}</div>
              <p className="mt-1 line-clamp-3 text-[13px] text-slate">{it.data.result.summary}</p>
              <div className="mt-auto flex gap-2 pt-4">
                <Btn size="sm" onClick={() => setOpen(it)}>Open</Btn>
                <Btn size="sm" variant="ghost" onClick={() => printDocument(resultToHtml(tool?.title || 'Result', it.data.result), safeFilename(it.data.title))}><Download className="h-4 w-4" /></Btn>
                <Btn size="sm" variant="ghost" onClick={() => remove(it.id)} aria-label="Delete"><Trash2 className="h-4 w-4" /></Btn>
              </div>
              <div className="mt-2 text-[11.5px] text-slate">{new Date(it.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
            </div>
          )
        })}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] flex justify-end bg-ink/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div
              className="h-full w-full max-w-[720px] overflow-y-auto bg-yb-canvas p-5 sm:p-8"
              initial={{ x: 60 }} animate={{ x: 0 }} exit={{ x: 60 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="mb-4 flex justify-end"><Btn size="sm" variant="ghost" onClick={() => setOpen(null)}><X className="h-4 w-4" /> Close</Btn></div>
              <ToolOutput result={open.data.result} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
