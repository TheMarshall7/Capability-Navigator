'use client'
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, MessageSquareText, Send, Trash2, Users } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Textarea } from '@/components/ui/Textarea'
import { EmptyState } from '@/components/ui/Sheet'
import { PageGuide } from '@/components/motion/PageGuide'
import { createClient } from '@/lib/supabase-browser'
import { useUserBasics } from '@/lib/use-user-basics'

interface Post { id: string; user_id: string; display_name: string; body: string; created_at: string; cohort_key: string }
const keyOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'general'

const PROMPTS = ['🎉 A win this week:', '❓ Question for the group:', '💡 Something that helped me:', '🤝 Looking for an accountability buddy for:']

export default function CohortPage() {
  const supabase = useMemo(() => createClient(), [])
  const basics = useUserBasics()
  const [room, setRoom] = useState('')
  const [posts, setPosts] = useState<Post[]>([])
  const [state, setState] = useState<'loading' | 'ok' | 'off'>('loading')
  const [body, setBody] = useState('')

  useEffect(() => { if (basics.ready && !room) setRoom(basics.topPathway || 'General') }, [basics.ready]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!room) return
    let active = true
    const key = keyOf(room)
    supabase.from('cohort_posts').select('*').eq('cohort_key', key).order('created_at', { ascending: false }).limit(100).then(({ data, error }) => {
      if (!active) return
      if (error) setState('off'); else { setPosts(data as Post[]); setState('ok') }
    })
    const channel = supabase
      .channel(`cohort-${key}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cohort_posts', filter: `cohort_key=eq.${key}` }, payload => {
        setPosts(p => (p.some(x => x.id === (payload.new as Post).id) ? p : [payload.new as Post, ...p]))
      })
      .subscribe()
    return () => { active = false; supabase.removeChannel(channel) }
  }, [room, supabase])

  const post = async () => {
    if (!body.trim() || !basics.userId) return
    const { data, error } = await supabase.from('cohort_posts').insert({ user_id: basics.userId, cohort_key: keyOf(room), display_name: basics.name.split(' ')[0] || 'Member', body }).select('*').single()
    if (!error && data) { setPosts(p => [data as Post, ...p.filter(x => x.id !== (data as Post).id)]); setBody('') }
  }
  const del = async (id: string) => { await supabase.from('cohort_posts').delete().eq('id', id); setPosts(p => p.filter(x => x.id !== id)) }

  const rooms = Array.from(new Set([...(basics.pathways.map(p => p.title)), 'General']))

  return (
    <div className="page-shell-medium">
      <PageHeader eyebrow={<><Users className="h-3.5 w-3.5" /> Peer cohort</>} title="You’re not doing this alone" subtitle="A friendly board for people making the same kind of move. Share wins, ask questions, keep each other going." className="!mb-6" />
      <PageGuide
        id="cohort"
        className="mb-6"
        title="Using your cohort"
        encouragement="Celebrate other people’s wins, it comes back around."
        steps={[
          { icon: <Users />, title: 'Pick your room', text: 'Each room is for people targeting a similar role. Yours is picked from your pathways.' },
          { icon: <MessageSquareText />, title: 'Post something small', text: 'Use a prompt, a win, a question, a tip. Posts appear for everyone instantly.' },
          { icon: <Heart />, title: 'Be kind', text: 'Everyone here is in the middle of a big change. Encouragement goes a long way.' },
        ]}
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {rooms.map(r => (
          <button key={r} type="button" onClick={() => setRoom(r)} className={clsx('rounded-full border px-3.5 py-1.5 text-[13px] font-semibold cursor-pointer', room === r ? 'border-brand-500 bg-brand-600 text-white' : 'border-line bg-white text-ink')}>{r}</button>
        ))}
      </div>

      {state === 'off' && <EmptyState icon={<Users />} title="Cohorts are coming soon" text="This switches on once the community database is set up." />}
      {state === 'ok' && (
        <>
          <div className="card mb-5 p-4" data-tour="cohort-post">
            <div className="mb-2 flex flex-wrap gap-1.5">{PROMPTS.map(p => <button key={p} type="button" onClick={() => setBody(p + ' ')} className="rounded-full border-none bg-canvas px-2.5 py-1 text-[12px] text-slate cursor-pointer hover:text-brand-700">{p}</button>)}</div>
            <Textarea value={body} onChange={e => setBody(e.target.value)} placeholder={`Share with the ${room} cohort…`} className="!min-h-[80px]" />
            <div className="mt-2 flex justify-end"><Btn size="sm" onClick={post} disabled={!body.trim()}><Send className="h-4 w-4" /> Post</Btn></div>
          </div>
          {!posts.length && <EmptyState icon={<MessageSquareText />} title="Be the first to post" text="Say hello and share what you’re working towards." />}
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {posts.map(p => (
                <motion.div key={p.id} layout initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card p-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-[13px] font-bold text-white">{p.display_name[0]?.toUpperCase()}</div>
                    <div className="flex-1"><b className="text-[13.5px]">{p.display_name}</b> <span className="text-[12px] text-slate">· {new Date(p.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span></div>
                    {p.user_id === basics.userId && <button type="button" aria-label="Delete post" onClick={() => del(p.id)} className="rounded-md border-none bg-transparent p-1 text-slate hover:text-red-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button>}
                  </div>
                  <p className="m-0 mt-2 whitespace-pre-line text-[14px] leading-relaxed">{p.body}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  )
}
