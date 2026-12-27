import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'
import { ALL_TYPES } from '@/lib/personality/characters'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'
import { TOOLKIT_PAGES } from '@/lib/toolkit-pages'

/** Every public page, so search engines can find them. Private app pages are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  const now = new Date()
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] = 'weekly') =>
    ({ url: `${base}${path}`, lastModified: now, changeFrequency, priority })
  return [
    page('/', 1, 'weekly'),
    page('/assessment/quick', 0.9),
    ...(PERSONALITY_TYPES_ENABLED ? [page('/personalities', 0.9), ...ALL_TYPES.map(t => page(`/personalities/${t.toLowerCase()}`, 0.8, 'monthly'))] : []),
    page('/toolkit', 0.8),
    ...TOOLKIT_PAGES.map(t => page(`/toolkit/${t.slug}`, 0.6, 'monthly')),
    page('/transitions', 0.6),
    page('/privacy', 0.3, 'yearly'),
  ]
}
