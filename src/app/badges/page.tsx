'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Award, Check, Copy, ExternalLink, Linkedin, Play, Share2, ShieldCheck } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { EmptyState } from '@/components/ui/Sheet'
import { PageGuide } from '@/components/motion/PageGuide'
import { listBadges, type Badge } from '@/lib/badges'

function BadgeMedal({ score, size = 76 }: { score: number; size?: number }) {
  const tier = score >= 90 ? ['#F59E0B', '#FCD34D', 'Gold'] : score >= 80 ? ['rgb(var(--yb-slate-400))', 'rgb(var(--yb-line))', 'Silver'] : ['rgb(var(--yb-600))', 'rgb(var(--yb-300))', 'Verified']
  return (
    <motion.div whileHover={{ rotate: [0, -6, 6, 0], scale: 1.06 }} className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 80 80" width={size} height={size}>
        <defs><linearGradient id={`m${score}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={tier[1]} /><stop offset="1" stopColor={tier[0]} /></linearGradient></defs>
        <path d="M40 4l9 6 11-1 4 10 10 5-1 11 6 9-6 9 1 11-10 5-4 10-11-1-9 6-9-6-11 1-4-10-10-5 1-11-6-9 6-9-1-11 10-5 4-10 11 1z" fill={`url(#m${score})`} />
        <circle cx="40" cy="40" r="22" fill="white" opacity=".95" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <Award className="h-5 w-5" style={{ color: tier[0] }} />
        <span className="text-[11px] font-extrabold" style={{ color: tier[0] }}>{score}</span>
      </div>
    </motion.div>
  )
}

export default function BadgesPage() {
  const [badges, setBadges] = useState<Badge[] | null>(null)
  const [copied, setCopied] = useState('')
  useEffect(() => { listBadges().then(setBadges) }, [])
  const base = typeof window !== 'undefined' ? window.location.origin : ''

  const linkedin = (b: Badge) => {
    const d = new Date(b.issued_at)
    const p = new URLSearchParams({ startTask: 'CERTIFICATION_NAME', name: `${b.capability}, Youbility Verified Capability`, organizationName: 'Youbility', issueYear: String(d.getFullYear()), issueMonth: String(d.getMonth() + 1), certUrl: `${base}/badge/${b.id}`, certId: b.id })
    return `https://www.linkedin.com/profile/add?${p}`
  }

  return (
    <div className="page-shell">
      <PageHeader eyebrow={<><Award className="h-3.5 w-3.5" /> Capability badges</>} title="Proof of skill, not just paper" subtitle="Each badge is earned by passing a realistic job simulation. Share the link, anyone can verify it." className="!mb-6" />
      <PageGuide
        id="badges"
        className="mb-6"
        title="Using your badges"
        encouragement="A badge is evidence you can point to in any application."
        steps={[
          { icon: <Play />, title: 'Earn one', text: 'Pass a simulation with 70 or more on the Practise page.' },
          { icon: <Share2 />, title: 'Share the link', text: 'Each badge has a public page showing the task you passed and your score.' },
          { icon: <Linkedin />, title: 'Add it to LinkedIn', text: 'One click adds it to the “Licences & certifications” section of your profile.' },
        ]}
      />
      {badges && !badges.length && (
        <EmptyState icon={<Award />} title="No badges yet" text="Pass a job simulation with a score of 70+ to earn your first verifiable badge." action={<Link href="/practice"><Btn><Play className="h-4 w-4" /> Try a simulation</Btn></Link>} />
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {badges?.map((b, i) => (
          <motion.div key={b.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card card-hover p-5">
            <div className="flex gap-4">
              <BadgeMedal score={b.score} />
              <div className="min-w-0">
                <div className="font-display text-[17px] font-bold text-ink">{b.capability}</div>
                <div className="text-[13px] text-slate">{b.pathway} · {new Date(b.issued_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                {b.evidence?.title && <div className="mt-1 text-[13px] text-ink/80">Passed: {b.evidence.title}</div>}
                {b.local ? (
                  <div className="mt-2 text-[12px] text-amber-700">Saved on this device, a public link appears once cloud saving is on.</div>
                ) : (
                  <div className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-700"><ShieldCheck className="h-3.5 w-3.5" /> Publicly verifiable</div>
                )}
              </div>
            </div>
            {!b.local && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/badge/${b.id}`} target="_blank"><Btn size="sm" variant="outline"><ExternalLink className="h-4 w-4" /> View</Btn></Link>
                <Btn size="sm" variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(`${base}/badge/${b.id}`); setCopied(b.id); setTimeout(() => setCopied(''), 1500) } catch { /* blocked */ } }}>
                  {copied === b.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copy link
                </Btn>
                <a href={linkedin(b)} target="_blank" rel="noreferrer"><Btn size="sm"><Linkedin className="h-4 w-4" /> Add to LinkedIn</Btn></a>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
