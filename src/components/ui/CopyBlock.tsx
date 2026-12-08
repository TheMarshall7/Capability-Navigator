'use client'

import { type ReactNode } from 'react'

export function CopyBlock({ text, label }: { text: string; label?: string }) {
  const copy = () => navigator.clipboard?.writeText(text).catch(() => {})
  return (
    <div className="border border-[#DCE6F5] rounded-xl overflow-hidden mt-4">
      <div className="flex justify-between items-center px-4 py-2.5 bg-[#F5F8FD] border-b border-[#DCE6F5]">
        <span className="text-xs font-semibold text-[#5B6B85] tracking-wide">{label || 'COPY THIS'}</span>
        <button onClick={copy} className="text-xs px-3 py-1 rounded-full border border-[#DCE6F5] text-[#5B6B85] hover:bg-white transition-colors cursor-pointer bg-transparent">
          Copy
        </button>
      </div>
      <div className="p-4 text-sm text-[#0A2257] leading-relaxed whitespace-pre-line ">{text}</div>
    </div>
  )
}
