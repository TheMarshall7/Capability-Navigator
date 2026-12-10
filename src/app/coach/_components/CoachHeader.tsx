'use client'
import { Bot } from 'lucide-react'
import { LiveDot } from '@/components/motion'

interface CoachHeaderProps {
  hasMessages: boolean
  onClearHistory: () => void
}

export default function CoachHeader({ hasMessages, onClearHistory }: CoachHeaderProps) {
  return (
    <div className="border-b border-yb-line bg-white/80 backdrop-blur px-6 py-4 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="relative w-10 h-10 bg-brand-gradient rounded-xl flex items-center justify-center text-white shadow-[0_8px_18px_-8px_rgb(var(--yb-600)/.8)]"><Bot className="h-5 w-5" /><span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" /></div>
        <div>
          <div className="font-display font-bold text-[15px]">Your Youbility coach</div>
          <div className="flex items-center gap-1.5 text-xs text-yb-slate"><LiveDot /> Online · personalised to your profile</div>
        </div>
      </div>
      {hasMessages && (
        <button onClick={onClearHistory}
          className="text-xs text-yb-slate hover:text-[#DC2626] bg-transparent border-none cursor-pointer px-3 py-1.5 rounded-lg hover:bg-[#FEF2F2] transition-colors">
          Clear history
        </button>
      )}
    </div>
  )
}
