import { Award, Compass, ExternalLink, Mail, MapPin } from 'lucide-react'
import type { PortfolioData } from '@/lib/portfolio'

const THEMES = {
  blue: 'linear-gradient(135deg,#0055F2,#0066FA 50%,#0A84F8)',
  sky: 'linear-gradient(135deg,#0A84F8,#05B4F0 60%,#05C8FE)',
  navy: 'linear-gradient(135deg,#072D6E,#0A3E95 60%,#0050D6)',
}

export function PortfolioView({ data, badges = [] }: { data: PortfolioData; badges?: { id: string; capability: string; score: number }[] }) {
  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-lift ring-1 ring-line">
      <div className="relative px-6 py-10 text-white sm:px-10" style={{ background: THEMES[data.theme] || THEMES.blue }}>
        <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-[#05DCFE]/30 blur-3xl" />
        <div className="relative">
          <h1 className="font-display text-[30px] font-extrabold tracking-tight sm:text-[38px]">{data.name || 'Your name'}</h1>
          <p className="mt-1 text-[17px] text-white/90">{data.headline || 'Your headline'}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-[13.5px] text-white/85">
            {data.location && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{data.location}</span>}
            {data.contact && <span className="inline-flex items-center gap-1"><Mail className="h-4 w-4" />{data.contact}</span>}
          </div>
        </div>
      </div>
      <div className="space-y-8 p-6 sm:p-10">
        {data.about && <p className="whitespace-pre-line text-[15.5px] leading-relaxed text-ink/90">{data.about}</p>}
        {data.showBadges && badges.length > 0 && (
          <div>
            <h2 className="mb-3 font-display text-[18px] font-bold text-ink">Verified capabilities</h2>
            <div className="flex flex-wrap gap-2">
              {badges.map(b => (
                <a key={b.id} href={`/badge/${b.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-[13px] font-semibold text-amber-800 no-underline ring-1 ring-amber-200">
                  <Award className="h-4 w-4" /> {b.capability} · {b.score}
                </a>
              ))}
            </div>
          </div>
        )}
        {data.discovery && (data.discovery.capabilities.length > 0 || data.discovery.careers.length > 0) && (
          <div>
            <h2 className="mb-3 flex items-center gap-2 font-display text-[18px] font-bold text-ink"><Compass className="h-5 w-5 text-brand-600" /> Career discovery</h2>
            {data.discovery.capabilities.length > 0 && (
              <div className="mb-4">
                <div className="mb-2 text-[13px] font-semibold text-slate">Capabilities</div>
                <div className="space-y-2">
                  {data.discovery.capabilities.map(c => (
                    <div key={c.name} className="flex items-center gap-3">
                      <span className="w-40 flex-shrink-0 text-[13.5px] text-ink">{c.name}</span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-brand-600" style={{ width: `${c.score}%` }} /></span>
                      <span className="w-28 text-right text-[11.5px] text-slate">{c.status === 'demonstrated' ? 'Shown by examples' : 'Self-rated'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {data.discovery.style.length > 0 && <div className="mb-3 flex flex-wrap gap-1.5">{data.discovery.style.map(s => <span key={s} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[12px] font-medium text-brand-700">{s}</span>)}</div>}
            {data.discovery.strengths.length > 0 && <p className="mb-2 text-[14px] text-ink/90"><b>Strengths:</b> {data.discovery.strengths.join(', ')}</p>}
            {data.discovery.careers.length > 0 && <p className="text-[14px] text-ink/90"><b>Exploring:</b> {data.discovery.careers.join(', ')}</p>}
            <p className="mt-2 text-[11.5px] text-slate">From a career discovery assessment, not a validated psychometric test. It does not predict career success.</p>
          </div>
        )}
        {data.projects.length > 0 && (
          <div>
            <h2 className="mb-3 font-display text-[18px] font-bold text-ink">Projects & work samples</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {data.projects.map((p, i) => (
                <div key={i} className="rounded-2xl border border-line p-5">
                  <div className="font-display text-[16px] font-bold text-ink">{p.title}</div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-slate">{p.summary}</p>
                  {p.outcome && <p className="mt-2 text-[13.5px] font-medium text-brand-700">Outcome: {p.outcome}</p>}
                  {p.skills.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{p.skills.map(s => <span key={s} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[12px] font-medium text-brand-700">{s}</span>)}</div>}
                  {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-brand-600">View <ExternalLink className="h-3.5 w-3.5" /></a>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
