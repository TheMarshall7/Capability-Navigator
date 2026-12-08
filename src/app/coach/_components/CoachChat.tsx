'use client'
import { motion } from 'framer-motion'
import { ArrowRight, Bot, Sparkles } from 'lucide-react'
import type { CoachMessage } from './types'
import { COACH_STARTERS } from './types'

interface CoachChatProps {
  messages: CoachMessage[]
  userName: string
  error: string
  onStarterSelect: (text: string) => void
  bottomRef: React.RefObject<HTMLDivElement>
}

export default function CoachChat({ messages, userName, error, onStarterSelect, bottomRef }: CoachChatProps) {
  const isEmpty = messages.length === 0

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
      <div className="max-w-[680px] mx-auto">
        {isEmpty && (
          <div className="text-center mb-10">
            <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-[0_14px_30px_-12px_rgba(0,97,249,.8)] animate-float"><Bot className="h-8 w-8" /></motion.div>
            <h2 className="font-display text-[22px] font-bold mb-2" >
              {userName ? `Hi ${userName}` : 'Hi there'}, what&apos;s on your mind?
            </h2>
            <p className="text-sm text-[#5B6B85] mb-6 leading-relaxed max-w-sm mx-auto">
              I know your capability profile. Ask me anything about your transition, what to do next, how to position yourself, how to handle a specific situation.
            </p>
            <div className="flex flex-col gap-2 max-w-sm mx-auto">
              {COACH_STARTERS.map((s, i) => (
                <motion.button key={s} onClick={() => onStarterSelect(s)}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.07 }}
                  className="group flex items-center gap-3 text-sm text-left px-4 py-3 bg-white border border-[#DCE6F5] rounded-xl shadow-card hover:border-[#8CC8FD] hover:-translate-y-0.5 transition-all cursor-pointer text-[#0A2257]">
                  <Sparkles className="h-4 w-4 flex-shrink-0 text-brand-500" />
                  <span className="flex-1">{s}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate opacity-0 transition-opacity group-hover:opacity-100" />
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {messages.map(msg => (
          <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className={`mb-5 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 bg-brand-gradient text-white rounded-lg flex items-center justify-center mr-3 mt-1 flex-shrink-0"><Bot className="h-4 w-4" /></div>
            )}
            <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-gradient-to-b from-[#1A74FB] to-[#0061F9] text-white rounded-br-sm shadow-[0_6px_16px_-8px_rgba(0,97,249,.7)]'
                : msg.error
                  ? 'bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] rounded-bl-sm'
                  : 'bg-white border border-[#DCE6F5] text-[#0A2257] rounded-bl-sm shadow-card whitespace-pre-wrap'
            }`}>
              {msg.content || (
                <span className="flex gap-1 items-center text-[#5B6B85]">
                  <span className="w-1.5 h-1.5 bg-[#5B6B85] rounded-full coach-pulse" />
                  <span className="w-1.5 h-1.5 bg-[#5B6B85] rounded-full coach-pulse coach-pulse-delay-1" />
                  <span className="w-1.5 h-1.5 bg-[#5B6B85] rounded-full coach-pulse coach-pulse-delay-2" />
                </span>
              )}
            </div>
          </motion.div>
        ))}

        {error && (
          <div className="text-sm text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3 mb-4">
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  )
}
