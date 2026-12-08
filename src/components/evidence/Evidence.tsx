'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, BookOpen, Check, Copy, Dumbbell, Mail, MessageCircle, Quote, ShieldCheck, UserCheck, X } from 'lucide-react'
import { clsx } from 'clsx'
import { createClient } from '@/lib/supabase-browser'
import { useItems } from '@/lib/use-items'
import { Btn } from '@/components/ui/Btn'
import { Textarea } from '@/components/ui/Textarea'

export interface Endorsement { id: string; capability: string; endorser_name: string; relationship: string; endorser_role: string; comment: string; visible: boolean; created_at: string }
interface StoryLite { title: string; capability?: string }
interface PracticeLite { capability: string; score: number; kind: string }
interface BadgeLite { id: string; capability: string; score: number }

const words = (t: string) => t.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 3)
/** Loose match between a capability name and a tag on a story, drill or badge. */
export function sameCapability(a?: string, b?: string) {
  if (!a || !b) return false
  const x = a.toLowerCase(), y = b.toLowerCase()
  if (x.includes(y) || y.includes(x)) return true
  const A = words(a), B = new Set(words(b))
  return A.some(w => B.has(w) || Array.from(B).some(v => v.slice(0, 5) === w.slice(0, 5)))
}

interface EvidenceCtx {
  stories: StoryLite[]
  practice: PracticeLite[]
  badges: BadgeLite[]
  endorsements: Endorsement[]
  endorsementsReady: boolean
  reload: () => void
}
const Ctx = createContext<EvidenceCtx | null>(null)

export function EvidenceProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), [])
  const stories = useItems<StoryLite>('story')
  const practice = useItems<PracticeLite>('practice')
  const [badges, setBadges] = useState<BadgeLite[]>([])
  const [endorsements, setEndorsements] = useState<Endorsement[]>([])
  const [endorsementsReady, setReady] = useState(true)

  const reload = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const [b, e] = await Promise.all([
      supabase.from('badges').select('id, capability, score').eq('user_id', user.id),
      supabase.from('endorsements').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    ])
    setBadges((b.data ?? []) as BadgeLite[])
    if (e.error) setReady(false)
    else setEndorsements((e.data ?? []) as Endorsement[])
  }, [supabase])
  useEffect(() => { reload() }, [reload])

  return (
    <Ctx.Provider value={{ stories: stories.items.map(i => i.data), practice: practice.items.map(i => i.data), badges, endorsements, endorsementsReady, reload }}>
      {children}
    </Ctx.Provider>
  )
}

export function useEvidence() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useEvidence must be inside EvidenceProvider')
  return c
}

const LEVELS = [
  { label: 'Claimed', help: 'Found in your CV by the AI. Add proof to make it stronger.', cls: 'bg-slate-50 text-slate ring-line' },
  { label: 'Shown', help: 'Backed by a STAR story or practice task.', cls: 'bg-sky-light text-sky ring-[#C3E6FC]' },
  { label: 'Proven', help: 'Scored 70+ in a realistic simulation, or earned a badge.', cls: 'bg-brand-50 text-brand-700 ring-brand-100' },
  { label: 'Endorsed', help: 'Confirmed by someone who has seen you do it.', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
]

export function evidenceFor(ctx: EvidenceCtx, capability: string) {
  const stories = ctx.stories.filter(s => sameCapability(capability, s.capability) || sameCapability(capability, s.title))
  const practice = ctx.practice.filter(p => sameCapability(capability, p.capability))
  const badges = ctx.badges.filter(b => sameCapability(capability, b.capability))
  const endorsements = ctx.endorsements.filter(e => e.visible && sameCapability(capability, e.capability))
  const bestPractice = practice.reduce((m, p) => Math.max(m, p.score), 0)
  const level = endorsements.length ? 3 : badges.length || bestPractice >= 70 ? 2 : stories.length || practice.length ? 1 : 0
  return { stories, practice, badges, endorsements, bestPractice, level }
}

/** Evidence strip shown under each capability on the profile. */
export function CapabilityProof({ capability }: { capability: string }) {
  const ctx = useEvidence()
  const ev = evidenceFor(ctx, capability)
  const [asking, setAsking] = useState(false)
  const lv = LEVELS[ev.level]

  return (
    <div className="mt-4 border-t border-line pt-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <span title={lv.help} className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ring-1', lv.cls)}>
          <ShieldCheck className="h-3.5 w-3.5" /> {lv.label}
        </span>
        {/* proof ladder */}
        <div className="flex items-center gap-1" aria-label={`Evidence level ${ev.level + 1} of 4`}>
          {LEVELS.map((_, i) => <motion.span key={i} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.1 * i }} className={clsx('h-1.5 w-5 origin-left rounded-full', i <= ev.level ? 'bg-brand-gradient' : 'bg-line')} />)}
        </div>
        <span className="ml-auto flex flex-wrap gap-2 text-[12px] text-slate">
          {ev.stories.length > 0 && <span className="inline-flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" />{ev.stories.length}</span>}
          {ev.practice.length > 0 && <span className="inline-flex items-center gap-1"><Dumbbell className="h-3.5 w-3.5" />best {ev.bestPractice}</span>}
          {ev.badges.length > 0 && <span className="inline-flex items-center gap-1"><Award className="h-3.5 w-3.5" />{ev.badges.length}</span>}
          {ev.endorsements.length > 0 && <span className="inline-flex items-center gap-1"><UserCheck className="h-3.5 w-3.5" />{ev.endorsements.length}</span>}
        </span>
      </div>

      {ev.endorsements.slice(0, 2).map(e => (
        <div key={e.id} className="mt-2.5 flex gap-2 rounded-xl bg-emerald-50/70 px-3 py-2 text-[12.5px] leading-relaxed text-emerald-900">
          <Quote className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-emerald-500" />
          <span>{e.comment ? `“${e.comment}” ` : ''}<b>{e.endorser_name}</b>, {e.relationship.toLowerCase()}{e.endorser_role ? ` (${e.endorser_role})` : ''}</span>
        </div>
      ))}

      <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] font-semibold">
        {ev.stories.length === 0 && <Link href="/tools/star-story" className="text-brand-600 no-underline hover:underline">+ Add a story</Link>}
        {ev.level < 2 && <Link href="/practice" className="text-brand-600 no-underline hover:underline">+ Prove it in a simulation</Link>}
        <button type="button" onClick={() => setAsking(true)} className="border-none bg-transparent p-0 font-semibold text-emerald-700 cursor-pointer hover:underline">+ Ask someone to confirm</button>
      </div>
      <AnimatePresence>{asking && <AskEndorsement capability={capability} onClose={() => { setAsking(false); ctx.reload() }} />}</AnimatePresence>
    </div>
  )
}

function AskEndorsement({ capability, onClose }: { capability: string; onClose: () => void }) {
  const [message, setMessage] = useState(`Hi, I’m building my career profile and would really value you confirming my ${capability.toLowerCase()} from when we worked together. It takes about a minute. Thank you!`)
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const create = async () => {
    setLoading(true)
    setError('')
    try {
      const r = await fetch('/api/endorse/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ capability, message }) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      setUrl(j.url)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the link.')
    } finally {
      setLoading(false)
    }
  }
  const text = `${message}\n\n${url}`

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/40 p-4 sm:items-center" onClick={onClose}>
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} onClick={e => e.stopPropagation()} className="card w-full max-w-[480px] p-6" role="dialog" aria-label="Ask for an endorsement">
        <div className="mb-1 flex items-start justify-between gap-3">
          <div className="font-display text-[18px] font-bold">Ask someone to confirm “{capability}”</div>
          <button type="button" onClick={onClose} aria-label="Close" className="border-none bg-transparent p-1 text-slate cursor-pointer"><X className="h-5 w-5" /></button>
        </div>
        <p className="mb-4 text-[13.5px] text-slate">Pick someone who saw you do it: a manager, colleague or client. They don’t need an account.</p>
        {!url ? (
          <>
            <Textarea value={message} onChange={e => setMessage(e.target.value)} maxLength={500} />
            {error && <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</div>}
            <Btn onClick={create} loading={loading} className="mt-4 w-full">Create my private link</Btn>
          </>
        ) : (
          <>
            <div className="rounded-xl border border-line bg-canvas p-3 text-[13px] break-all text-ink">{url}</div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <Btn size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(text); setCopied(true) }}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy'}</Btn>
              <a className="no-underline" href={`mailto:?subject=${encodeURIComponent('Could you confirm one of my skills?')}&body=${encodeURIComponent(text)}`}><Btn size="sm" variant="outline" className="w-full"><Mail className="h-4 w-4" /> Email</Btn></a>
              <a className="no-underline" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}><Btn size="sm" variant="outline" className="w-full"><MessageCircle className="h-4 w-4" /> WhatsApp</Btn></a>
            </div>
            <p className="mt-3 text-[12.5px] text-slate">When they reply, it appears on your profile automatically.</p>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}

/** Summary card for the top of the profile. */
export function EvidenceSummary({ capabilities }: { capabilities: string[] }) {
  const ctx = useEvidence()
  const levels = capabilities.map(c => evidenceFor(ctx, c).level)
  const counts = LEVELS.map((_, i) => levels.filter(l => l === i).length)
  const backed = levels.filter(l => l >= 1).length
  return (
    <div className="card mb-6 p-5" data-tour="evidence-summary">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-semibold">How well your capabilities are proven</div>
          <div className="text-[13px] text-slate">{backed} of {capabilities.length} backed by real evidence. Employers trust shown, proven and endorsed skills far more than claims.</div>
        </div>
      </div>
      <div className="flex h-3 overflow-hidden rounded-full bg-line">
        {counts.map((n, i) => n > 0 && (
          <motion.div key={i} initial={{ width: 0 }} animate={{ width: `${(n / Math.max(1, capabilities.length)) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.1 }}
            className={['bg-slate-300', 'bg-sky', 'bg-brand-600', 'bg-emerald-500'][i]} />
        ))}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-4 text-[12.5px] text-slate">
        {LEVELS.map((l, i) => <span key={l.label} className="inline-flex items-center gap-1.5"><span className={clsx('h-2.5 w-2.5 rounded-full', ['bg-slate-300', 'bg-sky', 'bg-brand-600', 'bg-emerald-500'][i])} />{l.label} {counts[i]}</span>)}
      </div>
      {!ctx.endorsementsReady && <p className="mt-2 text-[12px] text-amber-700">Endorsements will appear once database migration 008 is applied.</p>}
    </div>
  )
}
