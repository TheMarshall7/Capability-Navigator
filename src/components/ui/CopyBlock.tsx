'use client'

import { type ReactNode } from 'react'

export function CopyBlock({ text, label }: { text: string; label?: string }) {
  const copy = () => navigator.clipboard?.writeText(text).catch(() => {})
  return (
    <div className="border border-yb-line rounded-xl overflow-hidden mt-4">
      <div className="flex justify-between items-center px-4 py-2.5 bg-yb-surface border-b border-yb-line">
        <span className="text-xs font-semibold text-yb-slate tracking-wide">{label || 'COPY THIS'}</span>
        <button onClick={copy} className="text-xs px-3 py-1 rounded-full border border-yb-line text-yb-slate hover:bg-white transition-colors cursor-pointer bg-transparent">
          Copy
        </button>
      </div>
      <div className="p-4 text-sm text-yb-ink leading-relaxed whitespace-pre-line ">{text}</div>
    </div>
  )
}
