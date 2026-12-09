'use client'
import { createClient } from '@/lib/supabase-browser'

export interface PortfolioProject {
  title: string; summary: string; skills: string[]; link?: string; outcome?: string
  /** What you did on it, e.g. "Lead designer" */
  role?: string
  year?: string
  /** Up to 3 images, stored as small compressed data URLs */
  images?: string[]
}
import type { PortfolioTheme } from '@/lib/portfolio-util'
export { THEME_KEYS, safeUrl, safeImage, compressImage } from '@/lib/portfolio-util'
export interface PortfolioLink { label: string; url: string }
export interface PortfolioData {
  name: string
  headline: string
  about: string
  location?: string
  contact?: string
  projects: PortfolioProject[]
  showBadges: boolean
  /** Optional snapshot of the Career Discovery results the user chose to publish (never their written answers). */
  discovery?: PortfolioDiscovery
  theme: PortfolioTheme
  /** Profile photo and wide cover image, as small compressed data URLs */
  photo?: string
  cover?: string
  /** Availability badge shown under the name */
  status?: 'open' | 'freelance' | 'none'
  skills?: string[]
  links?: PortfolioLink[]
  layout?: 'grid' | 'showcase'
}
export interface PortfolioDiscovery {
  capabilities: { name: string; score: number; status: 'demonstrated' | 'self-reported' }[]
  style: string[]
  strengths: string[]
  careers: string[]
  savedAt: string
}
export interface Portfolio { slug: string; published: boolean; data: PortfolioData }

const LOCAL = 'yb-portfolio'

export const emptyPortfolio = (name = ''): Portfolio => ({
  slug: '',
  published: false,
  data: { name, headline: '', about: '', projects: [], showBadges: true, theme: 'blue', status: 'none', skills: [], links: [], layout: 'grid' },
})

export async function loadPortfolio(): Promise<{ p: Portfolio | null; cloud: boolean }> {
  const supabase = createClient()
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error()
    const { data, error } = await supabase.from('portfolios').select('slug, published, data').eq('user_id', user.id).maybeSingle()
    if (error) throw error
    return { p: (data as Portfolio) || null, cloud: true }
  } catch {
    try { return { p: JSON.parse(localStorage.getItem(LOCAL) || 'null'), cloud: false } } catch { return { p: null, cloud: false } }
  }
}

export async function savePortfolio(p: Portfolio): Promise<{ ok: boolean; error?: string; cloud: boolean }> {
  const supabase = createClient()
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('local')
    const { error } = await supabase.from('portfolios').upsert({ user_id: user.id, slug: p.slug, published: p.published, data: p.data, updated_at: new Date().toISOString() })
    if (error) {
      if (error.code === '23505') return { ok: false, error: 'That web address is taken, try another.', cloud: true }
      if (error.code === '23514') return { ok: false, error: 'Use 3 to 40 lowercase letters, numbers or dashes.', cloud: true }
      throw error
    }
    return { ok: true, cloud: true }
  } catch {
    try { localStorage.setItem(LOCAL, JSON.stringify(p)) } catch { /* ignore */ }
    return { ok: true, cloud: false }
  }
}
