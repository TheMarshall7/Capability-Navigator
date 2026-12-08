import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase-server'
import { PortfolioView } from '@/components/portfolio/PortfolioView'
import { Logo } from '@/components/brand/Logo'
import type { PortfolioData } from '@/lib/portfolio'

export const dynamic = 'force-dynamic'

export default async function PublicPortfolio({ params }: { params: { slug: string } }) {
  if (!/^[a-z0-9-]{3,40}$/.test(params.slug)) notFound()
  const supabase = createClient()
  const { data: p } = await supabase.from('portfolios').select('user_id, data, published').eq('slug', params.slug).eq('published', true).maybeSingle()
  if (!p) notFound()
  const data = p.data as PortfolioData
  const { data: badges } = data.showBadges
    ? await supabase.from('badges').select('id, capability, score').eq('user_id', p.user_id).order('score', { ascending: false })
    : { data: [] }
  return (
    <div className="mx-auto max-w-[900px] px-4 py-10">
      <PortfolioView data={data} badges={badges || []} />
      <div className="mt-6 flex items-center justify-between text-[13px] text-slate">
        <span className="inline-flex items-center gap-2">Made with <Logo size={22} /></span>
        <Link href="/" className="font-semibold text-brand-600">Discover your own abilities →</Link>
      </div>
    </div>
  )
}
