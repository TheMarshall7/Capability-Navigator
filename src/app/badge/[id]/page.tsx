import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Award, CalendarDays, ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase-server'
import { Logo } from '@/components/brand/Logo'

export const dynamic = 'force-dynamic'

export default async function PublicBadge({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound()
  const supabase = createClient()
  const { data: b } = await supabase.from('badges').select('id, holder_name, capability, pathway, score, evidence, issued_at').eq('id', params.id).maybeSingle()
  if (!b) notFound()
  const tier = b.score >= 90 ? 'Gold' : b.score >= 80 ? 'Silver' : 'Verified'
  return (
    <div className="mx-auto max-w-[640px] px-4 py-12">
      <div className="card overflow-hidden">
        <div className="relative bg-ink-gradient px-6 py-10 text-center text-white">
          <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-white/15 ring-4 ring-white/25">
            <Award className="h-12 w-12" />
          </div>
          <div className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/80">{tier} capability badge</div>
          <h1 className="mt-2 font-display text-[30px] font-extrabold">{b.capability}</h1>
          <p className="mt-1 text-white/85">Awarded to <b>{b.holder_name || 'a Youbility member'}</b>{b.pathway ? ` · ${b.pathway}` : ''}</p>
        </div>
        <div className="space-y-4 p-6">
          <div className="flex flex-wrap gap-3 text-[13.5px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700"><ShieldCheck className="h-4 w-4" /> Verified by Youbility</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">Score {b.score}/100</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 text-slate"><CalendarDays className="h-4 w-4" /> {new Date(b.issued_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
          {b.evidence?.title && (
            <div>
              <div className="text-[12px] font-bold uppercase tracking-wider text-slate">Simulation passed</div>
              <div className="font-semibold">{b.evidence.title}</div>
              {b.evidence.task && <p className="mt-1 text-[14px] text-slate">{b.evidence.task}</p>}
            </div>
          )}
          <p className="text-[13px] leading-relaxed text-slate">This badge was earned by completing a realistic, AI-assessed work simulation scored against employer criteria. Scores of 70+ indicate the holder would perform the task well in a real role.</p>
          <div className="flex items-center justify-between border-t border-line pt-4">
            <Logo size={26} />
            <Link href="/" className="text-[13px] font-semibold text-brand-600">Discover your abilities →</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
