'use client'
import { celebrate } from '@/components/motion/celebrate'
import { PageGuide } from '@/components/motion/PageGuide'
import { PageHeader } from '@/components/ui/PageHeader'
import { Star } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-browser'
import { Btn } from '@/components/ui/Btn'
import { Card } from '@/components/ui/Card'
import { Textarea } from '@/components/ui/Textarea'

export default function FeedbackPage() {
  const [accuracy, setAccuracy] = useState(0)
  const [revealed, setRevealed] = useState('')
  const [wouldShare, setWouldShare] = useState('')
  const [mostAccurate, setMostAccurate] = useState('')
  const [wrongOrMissing, setWrongOrMissing] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async () => {
    if (!accuracy) { return }
    setSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      await supabase.from('feedback').upsert({
        user_id: user.id,
        accuracy_score: accuracy,
        revealed_new_possibilities: revealed || null,
        would_share: wouldShare || null,
        most_accurate: mostAccurate || null,
        wrong_or_missing: wrongOrMissing || null,
      }, { onConflict: 'user_id' })
      setDone(true)
      celebrate(null, 30)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (done) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
      <div className="text-6xl mb-5">🙌</div>
      <h2 className="page-title mb-3">Thank you for your feedback</h2>
      <p className="text-yb-slate max-w-sm leading-relaxed mb-8">
        This genuinely helps us improve. The goal is for the profile to feel like a human read you, not an algorithm sorted you.
      </p>
      <div className="flex gap-3">
        <Btn onClick={() => router.push('/dashboard')}>Back to dashboard</Btn>
        <Btn variant="outline" onClick={() => router.push('/share')}>Share profile</Btn>
      </div>
    </div>
  )

  const pillStyle = (active: boolean) => ({
    padding: '10px 20px', border: `1.5px solid ${active ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-line))'}`,
    borderRadius: 99, cursor: 'pointer' as const,
    background: active ? 'rgb(var(--yb-50))' : '#fff',
    color: active ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-slate))',
    fontWeight: active ? 600 : 400, fontSize: 14, transition: 'all .15s',
  })

  return (
    <div className="page-shell-narrow max-w-[580px]">
      <PageHeader
        eyebrow={<><Star className="h-3.5 w-3.5" /> Your feedback</>}
        title="How did we do?"
        subtitle="We measure success by whether you feel understood, not by job applications. Your honest feedback shapes what gets better."
      />

      <div className="flex flex-col gap-8">
        {/* Accuracy */}
        <div>
          <label className="block font-medium text-[15px] mb-3">How accurately does this profile describe you?</label>
          <div className="flex gap-3">
            {[1, 2, 3, 4, 5].map(n => (
              <div key={n} onClick={() => setAccuracy(n)}
                className="w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer font-semibold text-base transition-all hover:-translate-y-0.5 hover:shadow-card"
                style={{ border: `1.5px solid ${accuracy === n ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-line))'}`, background: accuracy === n ? 'rgb(var(--yb-600))' : '#fff', color: accuracy === n ? '#fff' : 'rgb(var(--yb-slate))' }}>
                {n}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-yb-slate"><span>Not accurate</span><span>Very accurate</span></div>
        </div>

        {/* Revealed */}
        <div>
          <label className="block font-medium text-[15px] mb-3">Did this reveal strengths or possibilities you hadn't considered?</label>
          <div className="flex gap-2 flex-wrap">
            {['Yes', 'Somewhat', 'No'].map(o => (
              <div key={o} onClick={() => setRevealed(o)} style={pillStyle(revealed === o)}>{o}</div>
            ))}
          </div>
        </div>

        {/* Would share */}
        <div>
          <label className="block font-medium text-[15px] mb-3">Would you share this with a friend, colleague or mentor?</label>
          <div className="flex gap-2 flex-wrap">
            {['Yes', 'Maybe', 'No'].map(o => (
              <div key={o} onClick={() => setWouldShare(o)} style={pillStyle(wouldShare === o)}>{o}</div>
            ))}
          </div>
        </div>

        {/* Text */}
        <div>
          <label className="block font-medium text-[15px] mb-2">What felt most accurate?</label>
          <Textarea placeholder="Anything, even one sentence helps." value={mostAccurate} onChange={e => setMostAccurate(e.target.value)} />
        </div>
        <div>
          <label className="block font-medium text-[15px] mb-2">What felt wrong or missing?</label>
          <Textarea placeholder="Honest criticism makes the next version better." value={wrongOrMissing} onChange={e => setWrongOrMissing(e.target.value)} />
        </div>
      </div>

      <div className="flex gap-3 mt-8">
        <Btn variant="outline" onClick={() => router.push('/dashboard')}>Back</Btn>
        <Btn onClick={handleSubmit} loading={saving} disabled={!accuracy}>Submit feedback</Btn>
      </div>
    </div>
  )
}
