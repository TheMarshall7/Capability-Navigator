'use client'
import { SendHorizonal } from 'lucide-react'

interface CoachInputBarProps {
  input: string
  streaming: boolean
  inputRef: React.RefObject<HTMLTextAreaElement>
  onInputChange: (value: string) => void
  onSend: () => void
  onKeyDown: (e: React.KeyboardEvent) => void
}

export default function CoachInputBar({
  input, streaming, inputRef, onInputChange, onSend, onKeyDown,
}: CoachInputBarProps) {
  return (
    <div className="border-t border-[#DCE6F5] bg-white/85 backdrop-blur px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex-shrink-0">
      <div className="max-w-[680px] mx-auto flex gap-3 items-end">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask anything about your transition..."
          rows={1}
          disabled={streaming}
          className="flex-1 px-4 py-3 border border-[#DCE6F5] rounded-xl text-sm resize-none outline-none focus:border-[#0061F9] focus:shadow-glow transition-all leading-relaxed shadow-card disabled:opacity-50"
          style={{ maxHeight: 120, fontFamily: 'var(--font-body)' }}
        />
        <button
          onClick={onSend}
          disabled={!input.trim() || streaming}
          className="w-11 h-11 bg-gradient-to-b from-[#1A74FB] to-[#0061F9] shadow-[0_6px_16px_-6px_rgba(0,97,249,.7)] rounded-xl flex items-center justify-center text-white border-none cursor-pointer flex-shrink-0 hover:bg-[#0050D6] transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
          {streaming
            ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full coach-spin" />
            : <SendHorizonal className="h-4 w-4" />}
        </button>
      </div>
      <p className="text-xs text-[#5B6B85] text-center mt-2">Enter to send · Shift+Enter for new line</p>
    </div>
  )
}
