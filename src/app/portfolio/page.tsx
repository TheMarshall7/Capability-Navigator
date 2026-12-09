'use client'
import { useEffect, useState } from 'react'
import { Check, Copy, Eye, Globe, Layers, Palette, Plus, Trash2, UserRound } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Field } from '@/components/ui/Sheet'
import { PageGuide } from '@/components/motion/PageGuide'
import { PortfolioView } from '@/components/portfolio/PortfolioView'
import { celebrate } from '@/components/motion/celebrate'
import { emptyPortfolio, loadPortfolio, savePortfolio, type Portfolio, type PortfolioProject } from '@/lib/portfolio'
import { listBadges, type Badge } from '@/lib/badges'
import { useUserBasics } from '@/lib/use-user-basics'
import { useItems } from '@/lib/use-items'
import type { AssessmentRecord } from '@/lib/assessment/report-types'
import type { PortfolioDiscovery } from '@/lib/portfolio'

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)

export default function PortfolioPage() {
  const basics = useUserBasics()
  const assessment = useItems<AssessmentRecord>('assessment')
  const [p, setP] = useState<Portfolio | null>(null)
  const [cloud, setCloud] = useState(true)
  const [badges, setBadges] = useState<Badge[]>([])
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [skillDraft, setSkillDraft] = useState<Record<number, string>>({})

  useEffect(() => {
    loadPortfolio().then(({ p: loaded, cloud }) => { setCloud(cloud); setP(loaded || emptyPortfolio()) })
    listBadges().then(b => setBadges(b.filter(x => !x.local)))
  }, [])
  useEffect(() => {
    if (!p || !basics.ready) return
    if (!p.data.name && basics.name) setP({ ...p, slug: p.slug || slugify(basics.name), data: { ...p.data, name: basics.name, headline: p.data.headline || (basics.topPathway ? `Aspiring ${basics.topPathway}` : '') } })
  }, [basics.ready]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!p) return <div className="page-shell"><div className="card h-64 shimmer" /></div>
  const setData = (patch: Partial<Portfolio['data']>) => setP({ ...p, data: { ...p.data, ...patch } })
  const report = assessment.items[0]?.data.profile
  /** Only what the person chooses to share: scores, style words and titles. Never their written answers or quotes. */
  const snapshot = (): PortfolioDiscovery | null => {
    if (!report) return null
    const caps = report.dims.filter(d => d.score != null && d.status !== 'unknown').sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 5)
      .map(d => ({ name: d.label, score: Math.round(d.score ?? 0), status: d.status as 'demonstrated' | 'self-reported' }))
    const careers = (assessment.items[0]?.data.careers || []).slice(0, 3).map(c => c.title)
    return {
      capabilities: caps,
      style: report.workStyle.axes.map(a => (Math.abs(a.value) < 0.25 ? 'Balanced' : a.value < 0 ? a.left : a.right)),
      strengths: report.hidden.slice(0, 3).map(h => h.title),
      careers,
      savedAt: new Date().toISOString(),
    }
  }
  const setProject = (i: number, patch: Partial<PortfolioProject>) => setData({ projects: p.data.projects.map((x, j) => (j === i ? { ...x, ...patch } : x)) })
  const url = typeof window !== 'undefined' && p.slug ? `${window.location.origin}/u/${p.slug}` : ''

  const save = async (publish?: boolean) => {
    setSaving(true); setErr(''); setMsg('')
    const next = { ...p, published: publish ?? p.published }
    if (next.published && !/^[a-z0-9-]{3,40}$/.test(next.slug)) { setErr('Choose a web address of 3 to 40 lowercase letters, numbers or dashes.'); setSaving(false); return }
    const r = await savePortfolio(next)
    setSaving(false)
    setCloud(r.cloud)
    if (!r.ok) { setErr(r.error || 'Could not save'); return }
    setP(next)
    setMsg(next.published && r.cloud ? 'Published! Your page is live.' : 'Saved.')
    if (publish) celebrate(null, 40)
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader eyebrow={<><Layers className="h-3.5 w-3.5" /> Portfolio builder</>} title="Show your work, not just your CV" subtitle="Build a clean public page of your projects and verified badges, then put the link on your CV and LinkedIn." className="!mb-6" />
      <PageGuide
        id="portfolio"
        className="mb-6"
        title="Building your portfolio page"
        encouragement="Two or three good projects is plenty."
        steps={[
          { icon: <UserRound />, title: 'Add your intro', text: 'Your name, a one-line headline and a short paragraph about the work you want to do.' },
          { icon: <Plus />, title: 'Add projects', text: 'Sprint projects, simulations, volunteer work or side projects, anything that shows the skill.' },
          { icon: <Palette />, title: 'Pick a style', text: 'Choose a colour theme. Your preview on the right updates as you type.' },
          { icon: <Globe />, title: 'Publish', text: 'Choose your web address and press Publish. Share the link anywhere.' },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="card h-fit p-5" data-tour="portfolio-editor">
          <Field label="Name"><Input value={p.data.name} onChange={e => setData({ name: e.target.value })} /></Field>
          <Field label="Headline"><Input value={p.data.headline} onChange={e => setData({ headline: e.target.value })} placeholder="e.g. Learning Designer · 8 years designing learning" /></Field>
          <Field label="About"><Textarea value={p.data.about} onChange={e => setData({ about: e.target.value })} placeholder="2 to 4 sentences about what you do and what you’re moving towards" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Location"><Input value={p.data.location || ''} onChange={e => setData({ location: e.target.value })} /></Field>
            <Field label="Public contact"><Input value={p.data.contact || ''} onChange={e => setData({ contact: e.target.value })} placeholder="email or LinkedIn" /></Field>
          </div>
          <Field label="Colour theme">
            <div className="flex gap-2">
              {(['blue', 'sky', 'navy'] as const).map(t => (
                <button key={t} type="button" onClick={() => setData({ theme: t })} className={clsx('h-9 w-14 rounded-lg border-2 cursor-pointer', p.data.theme === t ? 'border-ink' : 'border-transparent')} style={{ background: t === 'blue' ? '#0061F9' : t === 'sky' ? '#05B4F0' : '#072D6E' }} aria-label={t} />
              ))}
            </div>
          </Field>
          <div className="mb-4 rounded-xl border border-line p-3">
            <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" checked={!!p.data.discovery} disabled={!report} onChange={e => setData({ discovery: e.target.checked ? snapshot() ?? undefined : undefined })} /> Show my career discovery results</label>
            <p className="mt-1 text-[12.5px] text-slate">{report ? 'Adds your top capabilities, working style, strengths and the careers you are exploring. Never your written answers or examples. It is a snapshot: tick again after a new report to update it.' : 'Finish the Career Discovery Assessment first, then you can choose to show your results here.'}</p>
            {p.data.discovery && report && <button type="button" onClick={() => setData({ discovery: snapshot() ?? undefined })} className="mt-1 border-none bg-transparent p-0 text-[12.5px] font-semibold text-brand-600 cursor-pointer">Update from my latest report</button>}
          </div>
          <label className="mb-4 flex items-center gap-2 text-[14px]"><input type="checkbox" checked={p.data.showBadges} onChange={e => setData({ showBadges: e.target.checked })} /> Show my verified badges ({badges.length})</label>

          <div className="mb-2 flex items-center justify-between"><span className="text-[14px] font-semibold">Projects</span><Btn size="sm" variant="outline" onClick={() => setData({ projects: [...p.data.projects, { title: '', summary: '', skills: [] }] })}><Plus className="h-4 w-4" /> Add</Btn></div>
          <div className="space-y-3">
            {p.data.projects.map((pr, i) => (
              <div key={i} className="rounded-xl border border-line p-3">
                <div className="flex gap-2"><Input value={pr.title} onChange={e => setProject(i, { title: e.target.value })} placeholder="Project title" /><button type="button" aria-label="Remove project" onClick={() => setData({ projects: p.data.projects.filter((_, j) => j !== i) })} className="rounded-lg border-none bg-transparent px-2 text-slate hover:text-red-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button></div>
                <Textarea className="mt-2 !min-h-[70px]" value={pr.summary} onChange={e => setProject(i, { summary: e.target.value })} placeholder="What you did and why it matters" />
                <Input className="mt-2" value={pr.outcome || ''} onChange={e => setProject(i, { outcome: e.target.value })} placeholder="Outcome (optional)" />
                <Input className="mt-2" value={pr.link || ''} onChange={e => setProject(i, { link: e.target.value })} placeholder="Link (optional)" />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {pr.skills.map(s => <button key={s} type="button" onClick={() => setProject(i, { skills: pr.skills.filter(x => x !== s) })} className="rounded-full border-none bg-brand-50 px-2 py-0.5 text-[12px] text-brand-700 cursor-pointer">{s} ×</button>)}
                  <input value={skillDraft[i] || ''} onChange={e => setSkillDraft({ ...skillDraft, [i]: e.target.value })} onKeyDown={e => { if (e.key === 'Enter' && skillDraft[i]?.trim()) { e.preventDefault(); setProject(i, { skills: [...pr.skills, skillDraft[i].trim()] }); setSkillDraft({ ...skillDraft, [i]: '' }) } }} placeholder="+ skill, press Enter" className="min-w-[120px] flex-1 rounded-md border border-dashed border-line px-2 py-0.5 text-[12px] outline-none" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <Field label="Your web address" hint={cloud ? undefined : 'Publishing needs cloud saving to be switched on.'}>
              <div className="flex items-center rounded-xl border border-line bg-canvas pl-3 text-[13px] text-slate">/u/<input value={p.slug} onChange={e => setP({ ...p, slug: slugify(e.target.value) })} className="flex-1 rounded-r-xl border-none bg-white px-2 py-2.5 text-[14px] text-ink outline-none" /></div>
            </Field>
            {err && <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{err}</div>}
            {msg && <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{msg}</div>}
            <div className="flex flex-wrap gap-2">
              <Btn size="sm" variant="outline" onClick={() => save()} loading={saving}>Save draft</Btn>
              <Btn size="sm" onClick={() => save(!p.published)} loading={saving} disabled={!cloud}>{p.published ? 'Unpublish' : <><Globe className="h-4 w-4" /> Publish</>}</Btn>
            </div>
            {p.published && cloud && url && (
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={url} target="_blank" rel="noreferrer"><Btn size="sm" variant="ghost"><Eye className="h-4 w-4" /> View live</Btn></a>
                <Btn size="sm" variant="ghost" onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* blocked */ } }}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copy link</Btn>
              </div>
            )}
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-slate"><Eye className="h-3.5 w-3.5" /> Live preview</div>
          <PortfolioView data={p.data} badges={badges} />
        </div>
      </div>
    </div>
  )
}
