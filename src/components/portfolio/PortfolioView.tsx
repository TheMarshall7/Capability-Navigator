import { Award, Compass, ExternalLink, Globe, Link2, Mail, MapPin, Quote, Sparkles } from 'lucide-react'
import type { PortfolioData, PortfolioProject } from '@/lib/portfolio'
import { safeImage, safeUrl, type PortfolioTheme } from '@/lib/portfolio-util'

const THEMES: Record<PortfolioTheme, { bg: string; accent: string; soft: string }> = {
  blue: { bg: 'linear-gradient(135deg,rgb(var(--yb-700)),rgb(var(--yb-600)) 50%,rgb(var(--yb-sky)))', accent: 'rgb(var(--yb-600))', soft: 'rgb(var(--yb-50))' },
  sky: { bg: 'linear-gradient(135deg,rgb(var(--yb-sky)),rgb(var(--yb-bright)) 60%,rgb(var(--yb-cyan)))', accent: 'rgb(var(--yb-sky))', soft: 'rgb(var(--yb-sky-light))' },
  navy: { bg: 'linear-gradient(135deg,rgb(var(--yb-ink-2)),rgb(var(--yb-800)) 60%,rgb(var(--yb-700)))', accent: 'rgb(var(--yb-800))', soft: 'rgb(var(--yb-slate-50))' },
  emerald: { bg: 'linear-gradient(135deg,#047857,#059669 55%,#10B981)', accent: '#059669', soft: '#E7F7F0' },
  violet: { bg: 'linear-gradient(135deg,#5B21B6,#7C3AED 55%,#A78BFA)', accent: '#7C3AED', soft: '#F0EAFE' },
  sunset: { bg: 'linear-gradient(135deg,#EA580C,#F97316 50%,#F43F5E)', accent: '#EA580C', soft: '#FFF0E6' },
  charcoal: { bg: 'linear-gradient(135deg,#111827,#1F2937 55%,#374151)', accent: '#374151', soft: '#F1F2F4' },
}

const STATUS = {
  open: { label: 'Open to opportunities', dot: '#16A34A' },
  freelance: { label: 'Available for freelance work', dot: '#F59E0B' },
} as const

export interface PortfolioEndorsement { id: string; capability: string; endorser_name: string; relationship: string; endorser_role: string; comment: string }

function ProjectImages({ images }: { images: string[] }) {
  if (!images.length) return null
  const [first, ...rest] = images
  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={first} alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
      {rest.length > 0 && (
        <div className="grid grid-cols-2 gap-px bg-white">
          {rest.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
          ))}
        </div>
      )}
    </div>
  )
}

function ProjectCard({ p, theme, wide }: { p: PortfolioProject; theme: (typeof THEMES)[PortfolioTheme]; wide: boolean }) {
  const images = (p.images || []).map(safeImage).filter(Boolean) as string[]
  const link = safeUrl(p.link)
  return (
    <div className={`overflow-hidden rounded-2xl border border-line bg-white ${wide && images.length ? 'md:grid md:grid-cols-[1.1fr_1fr]' : ''}`}>
      {images.length > 0 && <ProjectImages images={images} />}
      <div className="p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <div className="font-display text-[17px] font-bold text-ink">{p.title}</div>
          {p.year && <span className="text-[12.5px] text-slate">{p.year}</span>}
        </div>
        {p.role && <div className="text-[13px] font-semibold" style={{ color: theme.accent }}>{p.role}</div>}
        <p className="mt-1.5 whitespace-pre-line text-[14px] leading-relaxed text-slate">{p.summary}</p>
        {p.outcome && <p className="mt-2 rounded-lg px-3 py-2 text-[13.5px] font-medium" style={{ background: theme.soft, color: theme.accent }}>Outcome: {p.outcome}</p>}
        {p.skills.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{p.skills.map(s => <span key={s} className="rounded-full px-2.5 py-0.5 text-[12px] font-medium" style={{ background: theme.soft, color: theme.accent }}>{s}</span>)}</div>}
        {link && <a href={link} target="_blank" rel="noreferrer noopener" className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold no-underline" style={{ color: theme.accent }}>View project <ExternalLink className="h-3.5 w-3.5" /></a>}
      </div>
    </div>
  )
}

export function PortfolioView({ data, badges = [], endorsements = [] }: { data: PortfolioData; badges?: { id: string; capability: string; score: number }[]; endorsements?: PortfolioEndorsement[] }) {
  const t = THEMES[data.theme] || THEMES.blue
  const photo = safeImage(data.photo)
  const cover = safeImage(data.cover)
  const status = data.status && data.status !== 'none' ? STATUS[data.status] : null
  const links = (data.links || []).map(l => ({ label: l.label, url: safeUrl(l.url) })).filter((l): l is { label: string; url: string } => !!l.url && !!l.label)
  const contact = data.contact?.trim()
  const contactHref = contact ? (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ? `mailto:${contact}` : safeUrl(contact)) : null
  const wide = data.layout === 'showcase'

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-lift ring-1 ring-line">
      <div className="relative h-40 sm:h-56" style={cover ? undefined : { background: t.bg }}>
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="h-full w-full object-cover" />
        )}
        {!cover && <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/20 blur-3xl" />}
      </div>

      <div className="px-6 pb-2 sm:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="-mt-12 h-24 w-24 flex-shrink-0 overflow-hidden rounded-full bg-white shadow-lift ring-4 ring-white sm:-mt-14 sm:h-28 sm:w-28">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={data.name || 'Profile photo'} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-display text-[34px] font-extrabold text-white" style={{ background: t.bg }}>{(data.name || '?').trim().charAt(0).toUpperCase()}</div>
            )}
          </div>
          <div className="min-w-0 flex-1 pt-3 sm:pb-1 sm:pt-4">
            <h1 className="font-display text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-[34px]">{data.name || 'Your name'}</h1>
            <p className="text-[16.5px] text-slate">{data.headline || 'Your headline'}</p>
          </div>
          {contactHref && (
            <a href={contactHref} target={contactHref.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer noopener" className="inline-flex items-center justify-center gap-2 self-start rounded-xl px-5 py-2.5 text-[14px] font-semibold text-white no-underline shadow-md sm:mt-4 sm:self-auto" style={{ background: t.bg }}>
              <Mail className="h-4 w-4" /> Get in touch
            </a>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13.5px] text-slate">
          {status && <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 font-semibold text-ink"><span className="h-2 w-2 rounded-full" style={{ background: status.dot }} />{status.label}</span>}
          {data.location && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{data.location}</span>}
          {links.map(l => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 font-semibold no-underline" style={{ color: t.accent }}>
              {/linkedin|github|behance|dribbble|instagram|youtube|soundcloud|bandcamp|x\.com|twitter/i.test(l.url) ? <Link2 className="h-4 w-4" /> : <Globe className="h-4 w-4" />} {l.label}
            </a>
          ))}
        </div>
      </div>

      <div className="space-y-9 p-6 pt-6 sm:p-10 sm:pt-8">
        {data.about && (
          <section>
            <h2 className="mb-2 font-display text-[18px] font-bold text-ink">About</h2>
            <p className="whitespace-pre-line text-[15.5px] leading-relaxed text-ink/90">{data.about}</p>
          </section>
        )}

        {(data.skills?.length ?? 0) > 0 && (
          <section>
            <h2 className="mb-3 font-display text-[18px] font-bold text-ink">What I do</h2>
            <div className="flex flex-wrap gap-2">{data.skills!.map(s => <span key={s} className="rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold" style={{ background: t.soft, color: t.accent }}>{s}</span>)}</div>
          </section>
        )}

        {data.projects.length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-[18px] font-bold text-ink">Selected work</h2>
            <div className={wide ? 'space-y-5' : 'grid gap-5 sm:grid-cols-2'}>
              {data.projects.map((p, i) => <ProjectCard key={i} p={p} theme={t} wide={wide} />)}
            </div>
          </section>
        )}

        {endorsements.length > 0 && (
          <section>
            <h2 className="mb-3 flex items-center gap-2 font-display text-[18px] font-bold text-ink"><Quote className="h-5 w-5" style={{ color: t.accent }} /> What people say</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {endorsements.map(e => (
                <figure key={e.id} className="rounded-2xl border border-line p-5">
                  {e.comment && <blockquote className="text-[14.5px] leading-relaxed text-ink/90">“{e.comment}”</blockquote>}
                  <figcaption className="mt-3 text-[13px] text-slate"><b className="text-ink">{e.endorser_name}</b>{e.endorser_role ? `, ${e.endorser_role}` : ''} · {e.relationship}<br />Confirmed their strength in <b>{e.capability}</b></figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {data.showBadges && badges.length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-[18px] font-bold text-ink">Verified capabilities</h2>
            <div className="flex flex-wrap gap-2">
              {badges.map(b => (
                <a key={b.id} href={`/badge/${b.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-[13px] font-semibold text-amber-800 no-underline ring-1 ring-amber-200">
                  <Award className="h-4 w-4" /> {b.capability} · {b.score}
                </a>
              ))}
            </div>
          </section>
        )}

        {data.discovery && (data.discovery.capabilities.length > 0 || data.discovery.careers.length > 0) && (
          <section>
            <h2 className="mb-3 flex items-center gap-2 font-display text-[18px] font-bold text-ink"><Compass className="h-5 w-5" style={{ color: t.accent }} /> Career discovery</h2>
            {data.discovery.capabilities.length > 0 && (
              <div className="mb-4">
                <div className="mb-2 text-[13px] font-semibold text-slate">Capabilities</div>
                <div className="space-y-2">
                  {data.discovery.capabilities.map(c => (
                    <div key={c.name} className="flex items-center gap-3">
                      <span className="w-40 flex-shrink-0 text-[13.5px] text-ink">{c.name}</span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full" style={{ width: `${c.score}%`, background: t.accent }} /></span>
                      <span className="w-28 text-right text-[11.5px] text-slate">{c.status === 'demonstrated' ? 'Shown by examples' : 'Self-rated'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {data.discovery.style.length > 0 && <div className="mb-3 flex flex-wrap gap-1.5">{data.discovery.style.map(s => <span key={s} className="rounded-full px-2.5 py-0.5 text-[12px] font-medium" style={{ background: t.soft, color: t.accent }}>{s}</span>)}</div>}
            {data.discovery.strengths.length > 0 && <p className="mb-2 text-[14px] text-ink/90"><b>Strengths:</b> {data.discovery.strengths.join(', ')}</p>}
            {data.discovery.careers.length > 0 && <p className="text-[14px] text-ink/90"><b>Exploring:</b> {data.discovery.careers.join(', ')}</p>}
            <p className="mt-2 text-[11.5px] text-slate">From a career discovery assessment, not a validated psychometric test. It does not predict career success.</p>
          </section>
        )}

        {!data.about && !data.projects.length && !(data.skills?.length) && (
          <div className="rounded-2xl border border-dashed border-line p-8 text-center text-[14px] text-slate"><Sparkles className="mx-auto mb-2 h-5 w-5" />Your page fills in as you add details on the left.</div>
        )}
      </div>
    </div>
  )
}
