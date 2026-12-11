// Public, indexable descriptions of every Youbility tool (/toolkit/[slug]), so people can
// find them in search. The tools themselves stay behind sign-in under /tools and the app.
import { ALL_FEATURES, type Feature } from '@/lib/features'
import { CATEGORY_META } from '@/lib/tools/types'

export interface ToolkitPage extends Feature { slug: string; categoryLabel: string }

const HIDDEN = new Set(['/dashboard', '/library', '/brain', '/momentum', '/checkin'])
const slugOf = (href: string) => (href.startsWith('/tools/') ? href.slice(7) : href.replace(/^\//, '').replace(/\//g, '-'))
const label = (c: Feature['category']) => (c === 'mastery' ? 'Practise & master' : c === 'core' ? 'Core' : CATEGORY_META[c]?.label ?? 'Toolkit')

export const TOOLKIT_PAGES: ToolkitPage[] = ALL_FEATURES.filter(f => !HIDDEN.has(f.href))
  .map(f => ({ ...f, slug: slugOf(f.href), categoryLabel: label(f.category) }))
  .filter((f, i, all) => all.findIndex(x => x.slug === f.slug) === i)

export const TOOLKIT_MAP: Record<string, ToolkitPage> = Object.fromEntries(TOOLKIT_PAGES.map(t => [t.slug, t]))

/** Where the "use it" button goes: straight in for the quick assessment, else sign up first. */
export const startHref = (t: ToolkitPage) => (t.href === '/assessment/quick' ? t.href : `/auth?next=${encodeURIComponent(t.href)}`)
