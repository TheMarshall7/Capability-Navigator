'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-browser'
import { AnimatedBar, CountUp, LiveBadge } from '@/components/motion'
import { CheckCircle2 } from 'lucide-react'

interface VelocityData {
  pathwayTitle: string
  pathwayId: string
  completed: number
  total: number
  pct: number
  recentlyCompleted: string[]
}

export default function CareerVelocity() {
  const [data, setData] = useState<VelocityData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const supabase = createClient()

  useEffect(() => {
    const load = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // Get top pathway
        const { data: pathway, error: pathwayError } = await supabase
          .from('career_pathways')
          .select('id, title')
          .eq('user_id', user.id)
          .order('capability_overlap', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (pathwayError) throw pathwayError
        if (!pathway) { setLoading(false); return }

        // Get milestones for that pathway
        const { data: milestones, error: milestoneError } = await supabase
          .from('milestones')
          .select('label, completed, completed_at')
          .eq('user_id', user.id)
          .eq('pathway_id', pathway.id)
          .order('completed_at', { ascending: false })

        if (milestoneError) throw milestoneError
        if (!milestones || milestones.length === 0) { setLoading(false); return }

        const completed = milestones.filter(m => m.completed).length
        const total = milestones.length
        const pct = total > 0 ? Math.round((completed / total) * 100) : 0
        const recentlyCompleted = milestones
          .filter(m => m.completed)
          .slice(0, 2)
          .map(m => m.label)

        setData({ pathwayTitle: pathway.title, pathwayId: pathway.id, completed, total, pct, recentlyCompleted })
      } catch (err: any) {
        setError(err.message || 'Failed to load progress')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return (
    <div className="card p-5">
      <div className="h-4 shimmer rounded w-48 mb-3" />
      <div className="h-2 shimmer rounded-full mb-2" />
      <div className="h-3 shimmer rounded w-32" />
    </div>
  )

  // Don't render if no milestones seeded yet
  if (!data) return null

  const { pathwayTitle, pathwayId, completed, total, pct, recentlyCompleted } = data

  return (
    <div className="card h-full p-5">
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="mb-1 flex items-center gap-2"><span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-600">Career velocity</span><LiveBadge label="Tracking" /></div>
          <div className="font-semibold text-[15px]">Toward {pathwayTitle}</div>
        </div>
        <div className="text-right">
          <div className="font-display text-[28px] font-extrabold text-brand-600"><CountUp value={pct} suffix="%" /></div>
          <div className="text-xs text-yb-slate">{completed}/{total} done</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-yb-line rounded-full h-2 mb-3 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: pct === 100 ? 'rgb(var(--yb-sky))' : 'linear-gradient(90deg, rgb(var(--yb-600)), rgb(var(--yb-700)))' }} />
      </div>

      {/* Recently completed */}
      {recentlyCompleted.length > 0 && (
        <div className="mb-3">
          <div className="text-xs text-yb-slate mb-1.5">Recently completed</div>
          {recentlyCompleted.map(label => (
            <div key={label} className="flex items-center gap-2 text-xs text-yb-sky py-0.5">
              <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{label}</span>
            </div>
          ))}
        </div>
      )}

      {pct === 100 ? (
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-yb-sky">🎉 All milestones complete!</span>
          <Link href="/outcome" className="text-xs text-yb-600 font-medium no-underline hover:underline">
            Log your outcome →
          </Link>
        </div>
      ) : (
        <Link href={`/roadmap/${pathwayId}`}
          className="text-sm text-yb-600 font-medium no-underline hover:underline">
          Continue roadmap →
        </Link>
      )}

      {error && <div className="text-xs text-[#DC2626] mt-2">{error}</div>}
    </div>
  )
}
