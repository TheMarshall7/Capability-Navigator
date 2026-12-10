'use client'
import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { LayoutGrid, Search } from 'lucide-react'
import { clsx } from 'clsx'
import { HUB_CATEGORIES, TOOL_FEATURES, WORKSPACES, type Feature } from '@/lib/features'
import { PageHeader } from '@/components/ui/PageHeader'
import { FeatureTile } from '@/components/ui/FeatureTile'
import { ToolIcon } from '@/components/tools/icons'
import { PageGuide } from '@/components/motion/PageGuide'
import { Stagger, StaggerItem } from '@/components/motion'
import { Compass, MousePointerClick, Bookmark } from 'lucide-react'

const TONES = ['rgb(var(--yb-600))', 'rgb(var(--yb-sky))', 'rgb(var(--yb-500))', 'rgb(var(--yb-bright))', 'rgb(var(--yb-700))', 'rgb(var(--yb-bright))']

export default function ToolsHub() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<Feature['category'] | 'all'>('all')
  const all = useMemo(() => [...WORKSPACES.filter(w => w.category !== 'core'), ...TOOL_FEATURES], [])
  const filtered = all.filter(f => {
    const okCat = cat === 'all' || f.category === cat
    const s = q.trim().toLowerCase()
    const okQ = !s || `${f.title} ${f.tagline} ${f.help}`.toLowerCase().includes(s)
    return okCat && okQ
  })

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow={<><LayoutGrid className="h-3.5 w-3.5" /> Toolkit</>}
        title="Everything you need to make the move"
        subtitle={`${all.length} tools and workspaces, from proving skills without credentials to landing interviews and negotiating pay.`}
        className="!mb-6"
      />

      <PageGuide
        id="tools-hub"
        className="mb-6"
        title="Finding the right tool"
        encouragement="Not sure where to start? Try the Credential Bridge."
        steps={[
          { icon: <Search />, title: 'Search or pick a category', text: 'Type what you need, like “interview” or “salary”, or tap a category below.' },
          { icon: <MousePointerClick />, title: 'Open a tool', text: 'Each tool asks a few simple questions and uses your profile to personalise the answer.' },
          { icon: <Bookmark />, title: 'Save what helps', text: 'Save results to your library, download them as PDF, or copy the wording straight into applications.' },
          { icon: <Compass />, title: 'Come back weekly', text: 'Workspaces like the tracker, sprints and check-ins grow with you over time.' },
        ]}
      />

      <div className="sticky top-[72px] z-20 -mx-1 mb-6 rounded-2xl border border-line bg-white/85 p-3 shadow-card backdrop-blur" data-tour="tools-search">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="What do you need help with? e.g. interview, salary, LinkedIn"
            className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-4 text-[15px] outline-none focus:border-brand-500 focus:shadow-glow"
          />
        </div>
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {[{ id: 'all' as const, label: 'All' }, ...HUB_CATEGORIES].map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={clsx('relative flex-shrink-0 rounded-full border-none px-3.5 py-1.5 text-[13px] font-semibold cursor-pointer transition-colors', cat === c.id ? 'text-white' : 'bg-canvas text-slate hover:text-brand-700')}
            >
              {cat === c.id && <motion.span layoutId="hub-cat" className="absolute inset-0 rounded-full bg-brand-gradient" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span className="relative">{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {(cat === 'all' && !q ? HUB_CATEGORIES : [{ id: cat, label: '', blurb: '' }]).map(group => {
        const items = filtered.filter(f => cat !== 'all' || q || f.category === group.id)
        if (!items.length) return null
        return (
          <section key={String(group.id)} className="mb-9">
            {group.label && (
              <div className="mb-3">
                <h2 className="font-display text-[19px] font-bold text-ink">{group.label}</h2>
                <p className="text-[13.5px] text-slate">{group.blurb}</p>
              </div>
            )}
            <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((f, i) => (
                <StaggerItem key={f.href}>
                  <FeatureTile
                    href={f.href}
                    icon={<ToolIcon name={f.icon} />}
                    tone={TONES[i % TONES.length]}
                    title={f.title}
                    text={f.tagline}
                    cta={f.kind === 'workspace' ? 'Open' : 'Use tool'}
                    badge={f.kind === 'workspace' ? <span className="rounded-full bg-sky-light px-2 py-0.5 text-[11px] font-bold text-sky">Workspace</span> : undefined}
                  />
                </StaggerItem>
              ))}
            </Stagger>
          </section>
        )
      })}
      {!filtered.length && <p className="py-10 text-center text-slate">Nothing matches “{q}”. Try a simpler word, or ask the coach.</p>}
    </div>
  )
}
