'use client'
import { celebrate } from '@/components/motion/celebrate'
import { PageGuide } from '@/components/motion/PageGuide'
import { PageHeader } from '@/components/ui/PageHeader'
import { Check, Copy, Link2, Linkedin, Lock, Mail, MessageCircle, MessageSquareHeart, Send, Share2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-browser'
import { Btn } from '@/components/ui/Btn'
import { Card } from '@/components/ui/Card'

type Visibility = 'private' | 'shareable' | 'mentor'

export default function SharePage() {
  const [visibility, setVisibility] = useState<Visibility>('mentor')
  const [shareToken, setShareToken] = useState<string | null>(null)
  const [shareId, setShareId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const shareUrl = shareToken ? `${typeof window !== 'undefined' ? window.location.origin : ''}/p/${shareToken}` : null

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('share_links').select('id, token, visibility').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle()
      if (data) {
        setShareToken(data.token)
        setShareId(data.id)
        setVisibility(data.visibility as Visibility)
      }
      setLoading(false)
    }
    load()
  }, [])

  const createOrUpdate = async (newVis: Visibility) => {
    setSaving(true)
    setError('')
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data: report } = await supabase.from('capability_reports').select('id').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle()

      if (shareId) {
        const { error: updateError } = await supabase.from('share_links').update({ visibility: newVis }).eq('id', shareId)
        if (updateError) throw updateError
        setVisibility(newVis)
      } else {
        const { data, error: insertError } = await supabase.from('share_links').insert({ user_id: user.id, report_id: report?.id || null, visibility: newVis }).select('id, token').single()
        if (insertError) throw insertError
        if (data) { setShareToken(data.token); setShareId(data.id); setVisibility(newVis) }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update sharing settings. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const copy = () => {
    if (shareUrl) navigator.clipboard?.writeText(shareUrl).catch(() => {})
    setCopied(true)
    celebrate(null, 18)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) return <div className="flex items-center justify-center min-h-[50vh] text-yb-slate">Loading...</div>

  const visOptions: { key: Visibility; label: string; desc: string }[] = [
    { key: 'private', label: '🔒 Private', desc: 'Only you can see this' },
    { key: 'shareable', label: '🔗 Anyone with link', desc: 'Share read-only' },
    { key: 'mentor', label: '💬 Mentor review', desc: 'Reviewers can leave feedback' },
  ]

  return (
    <div className="page-shell-narrow">
      <PageHeader
        eyebrow={<><Share2 className="h-3.5 w-3.5" /> Share & validate</>}
        title="Share your profile"
        subtitle="Send it to a friend, colleague or mentor who knows your work. Outside validation is one of the most useful things you can collect when exploring a career change."
        className="!mb-6"
      />
      <PageGuide
        id="share"
        className="mb-6"
        title="Getting a second opinion"
        encouragement="People who know you often see strengths you don’t."
        steps={[
          { icon: <Lock />, title: 'Choose who can see it', text: 'Keep it private, make it view-only, or turn on mentor review so people can leave feedback.' },
          { icon: <Link2 />, title: 'Copy your link', text: 'Your link is unique and can be changed or switched off at any time.' },
          { icon: <Send />, title: 'Send it to 2 to 3 people', text: 'Email, WhatsApp or LinkedIn, pick people who’ve seen you at your best.' },
          { icon: <MessageSquareHeart />, title: 'Read their validation', text: 'Mentor responses appear on your profile, no account needed for them.' },
        ]}
      />

      {error && (
        <div className="mb-4 text-sm text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Visibility */}
      <Card className="mb-5">
        <div className="font-semibold mb-4">Privacy setting</div>
        <div className="flex flex-col gap-3">
          {visOptions.map(v => (
            <label key={v.key} onClick={() => createOrUpdate(v.key)}
              className="flex items-center gap-3 px-4 py-3 border rounded-xl cursor-pointer transition-all"
              style={{ borderColor: visibility === v.key ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-line))', background: visibility === v.key ? 'rgb(var(--yb-50))' : '#fff' }}>
              <input type="radio" checked={visibility === v.key} onChange={() => {}} style={{ accentColor: 'rgb(var(--yb-600))' }} />
              <div>
                <div className="font-medium text-sm">{v.label}</div>
                <div className="text-xs text-yb-slate">{v.desc}</div>
              </div>
              {saving && visibility === v.key && <div className="ml-auto w-4 h-4 border-2 border-yb-600 border-t-transparent rounded-full animate-spin" />}
            </label>
          ))}
        </div>
      </Card>

      {/* Link */}
      {shareToken ? (
        <Card className="mb-5">
          <div className="font-semibold mb-3">Your share link</div>
          <div className="flex gap-2 mb-4">
            <div className="flex-1 px-4 py-3 bg-yb-surface rounded-xl text-sm text-yb-slate border border-yb-line break-all">{shareUrl}</div>
            <Btn size="sm" onClick={copy}>{copied ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> Copy</>}</Btn>
          </div>
          <div className="flex gap-2 flex-wrap">
            <a href={`mailto:?subject=My Youbility profile&body=Take a look at my profile: ${shareUrl}`}>
              <Btn variant="outline" size="sm"><Mail className="h-4 w-4" /> Email</Btn>
            </a>
            <a href={`https://wa.me/?text=Take a look at my capability profile: ${shareUrl}`} target="_blank" rel="noopener noreferrer">
              <Btn variant="outline" size="sm"><MessageCircle className="h-4 w-4" /> WhatsApp</Btn>
            </a>
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl || '')}`} target="_blank" rel="noopener noreferrer">
              <Btn variant="outline" size="sm"><Linkedin className="h-4 w-4" /> LinkedIn</Btn>
            </a>
          </div>
        </Card>
      ) : (
        <Card className="mb-5 text-center py-10">
          <p className="text-yb-slate mb-4">No share link yet. Choose a visibility setting above to create one.</p>
          <Btn onClick={() => createOrUpdate('mentor')} loading={saving}>Create share link</Btn>
        </Card>
      )}

      {/* Mentor info */}
      {visibility === 'mentor' && shareToken && (
        <Card className="mb-5" style={{ background: 'rgb(var(--yb-sky-light))', border: '1px solid rgb(var(--yb-sky))' }}>
          <div className="font-semibold text-yb-sky mb-2">💬 Mentor review enabled</div>
          <p className="text-sm text-yb-slate leading-relaxed">
            Anyone with your link can leave validation feedback without creating an account. You'll see their responses on your profile.
          </p>
        </Card>
      )}

      <Btn variant="outline" onClick={() => router.push('/dashboard')}>← Back to dashboard</Btn>
    </div>
  )
}
