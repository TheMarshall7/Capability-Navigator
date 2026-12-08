'use client'
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, HandHeart, Inbox, MessageCircle, Search, UserRound, X } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Sheet, Field, EmptyState } from '@/components/ui/Sheet'
import { PageGuide } from '@/components/motion/PageGuide'
import { celebrate } from '@/components/motion/celebrate'
import { createClient } from '@/lib/supabase-browser'
import { useUserBasics } from '@/lib/use-user-basics'

interface Mentor { user_id: string; display_name: string; from_role: string; to_role: string; bio: string; available: boolean }
interface Req { id: string; from_user: string; to_user: string; from_name: string; message: string; status: string; created_at: string }

export default function MentorsPage() {
  const supabase = useMemo(() => createClient(), [])
  const basics = useUserBasics()
  const [ready, setReady] = useState<'loading' | 'ok' | 'off'>('loading')
  const [mentors, setMentors] = useState<Mentor[]>([])
  const [mine, setMine] = useState<Mentor | null>(null)
  const [requests, setRequests] = useState<Req[]>([])
  const [q, setQ] = useState('')
  const [asking, setAsking] = useState<Mentor | null>(null)
  const [msg, setMsg] = useState('')
  const [sent, setSent] = useState<string[]>([])
  const [listing, setListing] = useState(false)
  const [form, setForm] = useState({ display_name: '', from_role: '', to_role: '', bio: '' })

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return setReady('off')
    const [m, me, r] = await Promise.all([
      supabase.from('mentor_profiles').select('*').neq('user_id', user.id).limit(200),
      supabase.from('mentor_profiles').select('*').eq('user_id', user.id).maybeSingle(),
      supabase.from('mentor_requests').select('*').order('created_at', { ascending: false }),
    ])
    if (m.error) return setReady('off')
    setMentors(m.data as Mentor[]); setMine((me.data as Mentor) || null); setRequests((r.data as Req[]) || [])
    setReady('ok')
  }
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const shown = mentors.filter(m => !q || `${m.from_role} ${m.to_role} ${m.bio}`.toLowerCase().includes(q.toLowerCase()))
  const myId = basics.userId
  const inbox = requests.filter(r => r.to_user === myId)

  const sendReq = async () => {
    if (!asking || !msg.trim() || !myId) return
    const { error } = await supabase.from('mentor_requests').insert({ from_user: myId, to_user: asking.user_id, from_name: basics.name, message: msg })
    if (!error) { setSent(s => [...s, asking.user_id]); setAsking(null); setMsg(''); celebrate(null, 20) }
  }
  const saveListing = async () => {
    if (!myId) return
    const { error } = await supabase.from('mentor_profiles').upsert({ user_id: myId, ...form, available: true })
    if (!error) { setListing(false); load(); celebrate(null, 30) }
  }
  const answer = async (id: string, status: 'accepted' | 'declined') => {
    await supabase.from('mentor_requests').update({ status }).eq('id', id)
    setRequests(rs => rs.map(r => (r.id === id ? { ...r, status } : r)))
  }

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow={<><UserRound className="h-3.5 w-3.5" /> Mentor directory</>}
        title="Talk to someone who’s done it"
        subtitle="People who made a career change and offer short calls to help the next person."
        aside={ready === 'ok' ? <Btn onClick={() => { setForm({ display_name: mine?.display_name || basics.name, from_role: mine?.from_role || basics.role, to_role: mine?.to_role || '', bio: mine?.bio || '' }); setListing(true) }} className="!bg-white !from-white !to-white !text-brand-700"><HandHeart className="h-4 w-4" /> {mine ? 'Edit my listing' : 'Offer to mentor'}</Btn> : undefined}
        className="!mb-6"
      />
      <PageGuide
        id="mentors"
        className="mb-6"
        title="Finding a mentor"
        encouragement="Most people are happy to help, just be specific."
        steps={[
          { icon: <Search />, title: 'Search by move', text: 'Type a role you want, like “learning designer”, to find people who made that move.' },
          { icon: <MessageCircle />, title: 'Send a short request', text: 'Say who you are, what you’re aiming for and one specific question.' },
          { icon: <Inbox />, title: 'Check your requests', text: 'Replies and incoming requests appear in the inbox on this page.' },
          { icon: <HandHeart />, title: 'Pay it forward', text: 'Once you’ve made your move, list yourself to help others.' },
        ]}
      />

      {ready === 'off' && <EmptyState icon={<UserRound />} title="The mentor community is coming soon" text="This feature switches on once the community database is set up. Meanwhile, use the Networking tracker to reach people on LinkedIn." />}

      {ready === 'ok' && (
        <>
          {inbox.length > 0 && (
            <div className="card mb-6 p-5">
              <div className="mb-3 flex items-center gap-2 font-display text-[16px] font-bold"><Inbox className="h-4 w-4" /> Requests to you</div>
              {inbox.map(r => (
                <div key={r.id} className="mb-2 rounded-xl border border-line p-3">
                  <div className="text-[13px] font-semibold">{r.from_name || 'A member'}</div>
                  <p className="m-0 mt-1 text-[13.5px] text-slate">{r.message}</p>
                  {r.status === 'pending' ? (
                    <div className="mt-2 flex gap-2"><Btn size="sm" onClick={() => answer(r.id, 'accepted')}><Check className="h-4 w-4" /> Happy to help</Btn><Btn size="sm" variant="ghost" onClick={() => answer(r.id, 'declined')}><X className="h-4 w-4" /> Not now</Btn></div>
                  ) : <div className="mt-1 text-[12px] font-semibold text-brand-700">{r.status}</div>}
                </div>
              ))}
            </div>
          )}
          <div className="relative mb-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by role, e.g. product manager" className="!pl-10" />
          </div>
          {!shown.length ? (
            <EmptyState icon={<UserRound />} title="No mentors listed yet" text="Be one of the first, once you’ve made your move, offer a 15-minute call to help others." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {shown.map((m, i) => {
                const already = sent.includes(m.user_id) || requests.some(r => r.to_user === m.user_id)
                return (
                  <motion.div key={m.user_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card card-hover p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient text-[18px] font-bold text-white">{m.display_name[0]?.toUpperCase()}</div>
                      <div><div className="font-display text-[16px] font-bold">{m.display_name}</div><div className="flex items-center gap-1.5 text-[13px] text-slate">{m.from_role} <ArrowRight className="h-3 w-3" /> <b className="text-brand-700">{m.to_role}</b></div></div>
                    </div>
                    {m.bio && <p className="mt-3 text-[13.5px] leading-relaxed text-slate">{m.bio}</p>}
                    <Btn size="sm" className="mt-3" disabled={already} onClick={() => { setAsking(m); setMsg(`Hi ${m.display_name.split(' ')[0]}, I’m moving from ${basics.role || 'my current role'} into ${m.to_role}. Would you be open to a 15-minute chat about how you made the switch?`) }}>
                      {already ? <><Check className="h-4 w-4" /> Request sent</> : <><MessageCircle className="h-4 w-4" /> Ask for a chat</>}
                    </Btn>
                  </motion.div>
                )
              })}
            </div>
          )}
        </>
      )}

      <Sheet open={!!asking} onClose={() => setAsking(null)} title={`Message ${asking?.display_name || ''}`}>
        <Field label="Your message" hint="Short and specific works best."><Textarea value={msg} onChange={e => setMsg(e.target.value)} className="min-h-[160px]" /></Field>
        <Btn onClick={sendReq}>Send request</Btn>
      </Sheet>
      <Sheet open={listing} onClose={() => setListing(false)} title="Offer to mentor">
        <Field label="Display name"><Input value={form.display_name} onChange={e => setForm({ ...form, display_name: e.target.value })} /></Field>
        <Field label="I moved from"><Input value={form.from_role} onChange={e => setForm({ ...form, from_role: e.target.value })} placeholder="e.g. Teacher" /></Field>
        <Field label="Into"><Input value={form.to_role} onChange={e => setForm({ ...form, to_role: e.target.value })} placeholder="e.g. Learning Designer" /></Field>
        <Field label="Short bio" hint="What you can help with."><Textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} /></Field>
        <Btn onClick={saveListing} disabled={!form.display_name || !form.from_role || !form.to_role}>Save listing</Btn>
      </Sheet>
    </div>
  )
}
