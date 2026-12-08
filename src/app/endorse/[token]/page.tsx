'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, ShieldCheck } from 'lucide-react'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Field } from '@/components/ui/Sheet'
import { celebrate } from '@/components/motion/celebrate'

interface Req { requesterName: string; capability: string; message: string; closed: boolean; relationships: string[] }

/** Public page: a colleague confirms someone's capability. No account needed. */
export default function EndorsePage({ params }: { params: { token: string } }) {
  const [req, setReq] = useState<Req | null>(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', role: '', relationship: '', comment: '', confirm: false })
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    fetch(`/api/endorse/${params.token}`).then(async r => {
      const j = await r.json()
      if (!r.ok) setError(j.error || 'This link is not valid.')
      else setReq(j)
    }).catch(() => setError('Could not load this request.'))
  }, [params.token])

  const submit = async () => {
    setSending(true)
    setError('')
    try {
      const r = await fetch(`/api/endorse/${params.token}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error)
      setDone(true)
      celebrate(null, 30)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send.')
    } finally {
      setSending(false)
    }
  }

  const first = req?.requesterName?.split(' ')[0] || 'They'

  return (
    <div className="mx-auto max-w-[560px] px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card overflow-clip">
        <div className="bg-ink-gradient px-6 py-7 text-white">
          <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-200"><ShieldCheck className="h-4 w-4" /> Capability endorsement</div>
          {req ? (
            <h1 className="mt-2 font-display text-[24px] font-extrabold leading-tight">
              Can you confirm {req.requesterName || 'this person'} is good at <span className="text-cyan">{req.capability}</span>?
            </h1>
          ) : (
            <h1 className="mt-2 font-display text-[24px] font-extrabold">{error ? 'Link not available' : 'Loading…'}</h1>
          )}
          {req?.message && <p className="mt-3 rounded-xl bg-white/10 p-3 text-[14px] leading-relaxed text-white/90">“{req.message}”</p>}
        </div>

        <div className="p-6">
          {done ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
              <div className="mt-3 font-display text-[20px] font-bold">Thank you!</div>
              <p className="mt-1 text-[14.5px] text-slate">Your endorsement has been added to {first}’s Youbility profile. It really helps people changing careers.</p>
            </div>
          ) : req?.closed ? (
            <p className="text-slate">This request has been closed.</p>
          ) : req ? (
            <div className="space-y-4">
              <p className="text-[14px] text-slate">It takes about a minute. {first} will see your name, how you know them and your comment.</p>
              <Field label="Your name"><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} maxLength={80} /></Field>
              <Field label="Your job title (optional)"><Input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} maxLength={80} placeholder="e.g. Care Home Manager" /></Field>
              <Field label="How do you know them?">
                <div className="flex flex-wrap gap-1.5">
                  {req.relationships.map(r => (
                    <button key={r} type="button" onClick={() => setForm({ ...form, relationship: r })}
                      className={`rounded-full border px-3 py-1.5 text-[13px] font-medium cursor-pointer ${form.relationship === r ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink hover:border-brand-300'}`}>{r}</button>
                  ))}
                </div>
              </Field>
              <Field label={`What did you see ${first} do? (optional, but it makes the endorsement much stronger)`}>
                <Textarea value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })} maxLength={700} placeholder="e.g. She rebuilt our medication audit process before our CQC inspection and trained the night team on it." />
              </Field>
              <label className="flex cursor-pointer items-start gap-2.5 text-[14px] text-ink">
                <input type="checkbox" checked={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.checked })} className="mt-1 h-4 w-4 accent-[#0061F9]" />
                I have seen {first} use this capability in real work.
              </label>
              {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
              <Btn onClick={submit} loading={sending} disabled={!form.name.trim() || !form.relationship || !form.confirm} className="w-full">Confirm and send</Btn>
            </div>
          ) : (
            <p className="text-slate">{error || 'One moment…'}</p>
          )}
        </div>
      </motion.div>
      <p className="mt-4 text-center text-[12px] text-slate">Youbility helps people prove what they can do, not just what their job title was.</p>
    </div>
  )
}
