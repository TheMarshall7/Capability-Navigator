'use client'
import { useEffect, useState } from 'react'
import { Check, Copy, Eye, Globe, ImagePlus, Layers, Palette, Plus, Trash2, UserRound, X } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Field } from '@/components/ui/Sheet'
import { PageGuide } from '@/components/motion/PageGuide'
import { PortfolioView } from '@/components/portfolio/PortfolioView'
import { celebrate } from '@/components/motion/celebrate'
import { compressImage, emptyPortfolio, loadPortfolio, savePortfolio, THEME_KEYS, type Portfolio, type PortfolioProject } from '@/lib/portfolio'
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
  const [imgErr, setImgErr] = useState('')
  const [skillInput, setSkillInput] = useState('')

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
  /** Picks a picture, shrinks it in the browser and stores it with the page. */
  const pickImage = (maxSide: number, then: (dataUrl: string) => void) => {
    const input = document.createElement('input')
    input.type = 'file'; input.accept = 'image/jpeg,image/png,image/webp'
    input.onchange = async () => {
      const f = input.files?.[0]
      if (!f) return
      setImgErr('')
      try { then(await compressImage(f, maxSide)) } catch (e) { setImgErr(e instanceof Error ? e.message : 'Could not use that picture.') }
    }
    input.click()
  }
  const addSkill = (v: string) => { const t = v.trim(); if (t && !(p.data.skills || []).includes(t) && (p.data.skills || []).length < 12) setData({ skills: [...(p.data.skills || []), t] }) }
  const fromReport = report ? [...report.dims.filter(d => d.score != null && d.status === 'demonstrated').sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 4).map(d => d.label), ...report.hidden.slice(0, 2).map(h => h.title)] : []
  const links = p.data.links || []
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
      <PageHeader eyebrow={<><Layers className="h-3.5 w-3.5" /> Portfolio builder</>} title="Show your work, not just your CV" subtitle="Build a public page with your photo, projects, pictures and verified strengths, then put the link on your CV and LinkedIn." className="!mb-6" />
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
          <div className="mb-5">
            <div className="relative h-28 overflow-hidden rounded-xl border border-dashed border-line bg-canvas">
              {p.data.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.data.cover} alt="" className="h-full w-full object-cover" />
              ) : (
                <button type="button" onClick={() => pickImage(1600, d => setData({ cover: d }))} className="flex h-full w-full flex-col items-center justify-center gap-1 border-none bg-transparent text-[13px] text-slate cursor-pointer"><ImagePlus className="h-5 w-5" /> Add a cover image</button>
              )}
              {p.data.cover && (
                <div className="absolute right-2 top-2 flex gap-1.5">
                  <button type="button" onClick={() => pickImage(1600, d => setData({ cover: d }))} className="rounded-lg border-none bg-white/90 px-2 py-1 text-[12px] font-semibold text-ink cursor-pointer">Change</button>
                  <button type="button" aria-label="Remove cover" onClick={() => setData({ cover: undefined })} className="rounded-lg border-none bg-white/90 px-2 py-1 text-ink cursor-pointer"><X className="h-3.5 w-3.5" /></button>
                </div>
              )}
            </div>
            <div className="-mt-8 ml-4 flex items-end gap-3">
              <button type="button" onClick={() => pickImage(480, d => setData({ photo: d }))} className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-full border-4 border-white bg-brand-50 p-0 shadow-card cursor-pointer" aria-label="Add or change profile photo">
                {p.data.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.data.photo} alt="" className="h-full w-full object-cover" />
                ) : <UserRound className="mx-auto h-7 w-7 text-brand-600" />}
              </button>
              <div className="pb-1 text-[12.5px] text-slate">{p.data.photo ? <button type="button" onClick={() => setData({ photo: undefined })} className="border-none bg-transparent p-0 text-slate underline cursor-pointer">Remove photo</button> : 'Click the circle to add a profile photo'}</div>
            </div>
            {imgErr && <p className="mt-2 text-[12.5px] font-medium text-red-600">{imgErr}</p>}
            <p className="mt-1 text-[11.5px] text-slate">Pictures are shrunk automatically and shown only on your public page if you publish it.</p>
          </div>
          <Field label="Name"><Input value={p.data.name} onChange={e => setData({ name: e.target.value })} /></Field>
          <Field label="Headline"><Input value={p.data.headline} onChange={e => setData({ headline: e.target.value })} placeholder="e.g. Learning Designer · 8 years designing learning" /></Field>
          <Field label="About"><Textarea value={p.data.about} onChange={e => setData({ about: e.target.value })} placeholder="2 to 4 sentences about what you do and what you’re moving towards" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Location"><Input value={p.data.location || ''} onChange={e => setData({ location: e.target.value })} /></Field>
            <Field label="Public contact" hint="Becomes a “Get in touch” button"><Input value={p.data.contact || ''} onChange={e => setData({ contact: e.target.value })} placeholder="email or a link" /></Field>
          </div>
          <Field label="Availability">
            <div className="flex flex-wrap gap-2">
              {([['none', 'Not shown'], ['open', 'Open to opportunities'], ['freelance', 'Freelance work']] as const).map(([v, l]) => (
                <button key={v} type="button" onClick={() => setData({ status: v })} className={clsx('rounded-full border px-3 py-1 text-[12.5px] font-semibold cursor-pointer', (p.data.status || 'none') === v ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line bg-white text-slate')}>{l}</button>
              ))}
            </div>
          </Field>
          <Field label="What I do" hint="Up to 12 short skills or services">
            <div className="flex flex-wrap gap-1.5">
              {(p.data.skills || []).map(sk => <button key={sk} type="button" onClick={() => setData({ skills: (p.data.skills || []).filter(x => x !== sk) })} className="rounded-full border-none bg-brand-50 px-2.5 py-1 text-[12.5px] font-medium text-brand-700 cursor-pointer">{sk} ×</button>)}
              <input value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput); setSkillInput('') } }} placeholder="+ add, press Enter" className="min-w-[130px] flex-1 rounded-md border border-dashed border-line px-2 py-1 text-[12.5px] outline-none" />
            </div>
            {fromReport.length > 0 && <div className="mt-2 text-[12px] text-slate">From your assessment: {fromReport.filter(x => !(p.data.skills || []).includes(x)).map(x => <button key={x} type="button" onClick={() => addSkill(x)} className="mr-1.5 border-none bg-transparent p-0 font-semibold text-brand-600 cursor-pointer">+ {x}</button>)}</div>}
          </Field>
          <Field label="Links" hint="LinkedIn, your website, music, GitHub, anything">
            <div className="space-y-2">
              {links.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <Input className="!w-28 !px-3" value={l.label} onChange={e => setData({ links: links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} placeholder="Label" />
                  <Input value={l.url} onChange={e => setData({ links: links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} placeholder="https://" />
                  <button type="button" aria-label="Remove link" onClick={() => setData({ links: links.filter((_, j) => j !== i) })} className="rounded-lg border-none bg-transparent px-1 text-slate hover:text-red-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              {links.length < 6 && <Btn size="sm" variant="outline" onClick={() => setData({ links: [...links, { label: '', url: '' }] })}><Plus className="h-4 w-4" /> Add link</Btn>}
            </div>
          </Field>
          <Field label="Colour theme">
            <div className="flex flex-wrap gap-2">
              {THEME_KEYS.map(t => (
                <button key={t} type="button" onClick={() => setData({ theme: t })} className={clsx('h-9 w-12 rounded-lg border-2 cursor-pointer', p.data.theme === t ? 'border-ink' : 'border-transparent')} style={{ background: ({ blue: 'rgb(var(--yb-600))', sky: 'rgb(var(--yb-bright))', navy: 'rgb(var(--yb-ink-2))', emerald: '#059669', violet: '#7C3AED', sunset: '#F97316', charcoal: '#1F2937' } as Record<string, string>)[t] }} aria-label={t} />
              ))}
            </div>
          </Field>
          <Field label="Project layout">
            <div className="flex gap-2">
              {([['grid', 'Grid of cards'], ['showcase', 'Large showcase']] as const).map(([v, l]) => (
                <button key={v} type="button" onClick={() => setData({ layout: v })} className={clsx('rounded-full border px-3 py-1 text-[12.5px] font-semibold cursor-pointer', (p.data.layout || 'grid') === v ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line bg-white text-slate')}>{l}</button>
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
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Input value={pr.role || ''} onChange={e => setProject(i, { role: e.target.value })} placeholder="Your role (optional)" />
                  <Input value={pr.year || ''} onChange={e => setProject(i, { year: e.target.value })} placeholder="Year (optional)" />
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(pr.images || []).map((im, k) => (
                    <div key={k} className="relative h-16 w-24 overflow-hidden rounded-lg border border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={im} alt="" className="h-full w-full object-cover" />
                      <button type="button" aria-label="Remove image" onClick={() => setProject(i, { images: (pr.images || []).filter((_, j) => j !== k) })} className="absolute right-0.5 top-0.5 rounded-full border-none bg-white/90 p-0.5 text-ink cursor-pointer"><X className="h-3 w-3" /></button>
                    </div>
                  ))}
                  {(pr.images || []).length < 3 && <button type="button" onClick={() => pickImage(1100, d => setProject(i, { images: [...(pr.images || []), d] }))} className="flex h-16 w-24 flex-col items-center justify-center gap-0.5 rounded-lg border border-dashed border-line bg-canvas text-[11.5px] text-slate cursor-pointer"><ImagePlus className="h-4 w-4" /> Add image</button>}
                </div>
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
