'use client'
// One page per 16-type personality: the character in 3D (drag to turn, play its action), a
// letter-by-letter breakdown, strengths, watch-outs, how it works best, growth and careers
// that suit how this type likes to work.
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { notFound, useParams } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Briefcase, Check, ChevronLeft, ChevronRight, Compass, Heart, MessageCircle, Play, RotateCcw, Sparkles, Sprout, TriangleAlert, Users, Zap } from 'lucide-react'
import { clsx } from 'clsx'
import { Btn } from '@/components/ui/Btn'
import { CharacterStage } from '@/components/personality/CharacterStage'
import { TypeIcon } from '@/components/personality/TypeIcon'
import { KnowYourType } from '@/components/personality/KnowYourType'
import { ALL_TYPES, CHARACTERS, GROUPS, isTypeCode, type TypeCode } from '@/lib/personality/characters'
import { LETTER_DETAIL, TYPE_PROFILES } from '@/lib/personality/type-profiles'
import { useMyCharacter } from '@/lib/personality/use-my-character'
import { careersForType } from '@/lib/personality/type-careers'
import { trackEvent } from '@/lib/analytics'

const an = (w: string) => `${/^[AEIOU]/.test(w) ? 'an' : 'a'} ${w}`
const OPP: Record<string, string> = { E: 'I', I: 'E', N: 'S', S: 'N', T: 'F', F: 'T', J: 'P', P: 'J' }
const TABS = [
  { id: 'strengths', label: 'Strengths', icon: <Sparkles className="h-4 w-4" /> },
  { id: 'watch', label: 'Watch for', icon: <TriangleAlert className="h-4 w-4" /> },
  { id: 'work', label: 'At work', icon: <Briefcase className="h-4 w-4" /> },
  { id: 'growth', label: 'Growing', icon: <Sprout className="h-4 w-4" /> },
] as const
type Tab = typeof TABS[number]['id']

export default function TypePage() {
  const params = useParams<{ code: string }>()
  const code = String(params.code || '').toUpperCase()
  if (!isTypeCode(code)) notFound()
  return <TypeView code={code as TypeCode} />
}

function TypeView({ code }: { code: TypeCode }) {
  const c = CHARACTERS[code]
  const g = GROUPS[c.group]
  const p = TYPE_PROFILES[code]
  const me = useMyCharacter()
  const reduce = useReducedMotion()
  const mine = me.type === code
  const [play, setPlay] = useState(false)
  const [yaw, setYaw] = useState(0)
  const [tab, setTab] = useState<Tab>('strengths')
  const [letter, setLetter] = useState<number | null>(null)
  const [knowOpen, setKnowOpen] = useState(false)
  const drag = useRef<{ x: number; yaw: number } | null>(null)

  // play the signature action once when the page opens
  useEffect(() => {
    setPlay(false); setYaw(0); setTab('strengths'); setLetter(null)
    if (reduce) return
    const a = setTimeout(() => setPlay(true), 900), b = setTimeout(() => setPlay(false), 4200)
    trackEvent('type_page_view', { type: code })
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [code, reduce])

  // careers whose expected working personality suits this type
  const careers = useMemo(() => careersForType(code, 8), [code])

  const idx = ALL_TYPES.indexOf(code)
  const prev = ALL_TYPES[(idx + 15) % 16], next = ALL_TYPES[(idx + 1) % 16]
  const opposite = code.split('').map(l => OPP[l]).join('') as TypeCode
  const look = mine && me.look ? me.look : c.look

  return (
    <div className="pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: `radial-gradient(ellipse at 30% 20%, #fff, ${g.soft} 60%)` }}>
        <div aria-hidden className="pointer-events-none absolute -right-6 top-4 select-none font-display text-[90px] font-extrabold leading-none tracking-tight text-white/70 sm:text-[180px]">{code}</div>
        <div className="page-shell-wide relative grid items-center gap-4 pb-6 pt-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="order-2 md:order-1">
            <Link href="/personalities" className="inline-flex items-center gap-1 text-[13px] font-semibold no-underline" style={{ color: g.deep }}><ArrowLeft className="h-4 w-4" /> All 16 characters</Link>
            <div className="mt-3 flex items-center gap-2">
              <TypeIcon code={code} />
              <span className="rounded-full px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-wider text-white" style={{ background: g.color }}>{g.name}</span>
              {mine && <span className="rounded-full bg-ink px-2.5 py-0.5 text-[12px] font-bold text-white">Your type</span>}
            </div>
            <motion.h1 key={code} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-2 font-display text-[38px] font-extrabold leading-[1.05] tracking-tight sm:text-[54px]" style={{ color: g.deep }}>
              The {c.name}
            </motion.h1>
            <p className="mt-1 text-[15px] font-semibold text-ink">{c.tagline}</p>
            <p className="mt-3 max-w-[560px] text-[15px] leading-relaxed text-ink/85">{p.summary}</p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-[13px] font-semibold text-ink shadow-sm"><Heart className="h-4 w-4" style={{ color: g.color }} /> Driven by: {p.core}</div>

            {/* letters */}
            <div className="mt-5 flex gap-2">
              {code.split('').map((l, i) => (
                <motion.button key={l + i} type="button" onMouseEnter={() => setLetter(i)} onFocus={() => setLetter(i)} onClick={() => setLetter(letter === i ? null : i)}
                  initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.12, type: 'spring', stiffness: 200, damping: 16 }}
                  whileHover={{ y: -3 }} style={{ transformPerspective: 400, background: letter === i ? g.deep : g.color }}
                  className="flex h-14 w-12 cursor-pointer items-center justify-center rounded-xl font-display text-[28px] font-extrabold text-white shadow-md sm:h-16 sm:w-14" aria-label={`${l}: ${LETTER_DETAIL[l].name}`}>{l}</motion.button>
              ))}
            </div>
            <div className="mt-2 min-h-[72px]">
              <AnimatePresence mode="wait">
                {letter != null ? (
                  <motion.div key={letter} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-[520px] rounded-xl bg-white/85 p-3 text-[13px] shadow-sm">
                    {(() => { const l = code[letter], o = OPP[l]; return <>
                      <div className="font-bold text-ink">{LETTER_DETAIL[l].axis}: {LETTER_DETAIL[l].name} <span className="font-normal text-slate">rather than {LETTER_DETAIL[o].name}</span></div>
                      <div className="mt-0.5 text-slate">{LETTER_DETAIL[l].body} <span className="text-slate/80">({o}: {LETTER_DETAIL[o].body.toLowerCase()})</span></div>
                    </> })()}
                  </motion.div>
                ) : <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-1 text-[12px] text-slate">Tap a letter to see what it means.</motion.p>}
              </AnimatePresence>
            </div>
          </div>

          {/* 3D character */}
          <div className="relative order-1 md:order-2">
            <div className="cursor-grab touch-pan-y active:cursor-grabbing"
              onPointerDown={e => { drag.current = { x: e.clientX, yaw }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId) }}
              onPointerMove={e => { if (drag.current) setYaw(drag.current.yaw + (e.clientX - drag.current.x) / 90) }}
              onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}>
              <CharacterStage className="mx-auto aspect-[4/5] w-full max-w-[420px]" look={look} action={c.action} expression={mine ? me.expression : undefined} detail={mine ? me.detail : undefined} hovered={play} yaw={yaw} baseYaw={0.25} />
            </div>
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-2">
              <Btn size="sm" variant="outline" onClick={() => { setPlay(v => !v); trackEvent('type_action_play', { type: code }) }}><Play className="h-4 w-4" /> {play ? 'Stop' : c.actionLabel}</Btn>
              {yaw !== 0 && <Btn size="sm" variant="ghost" onClick={() => setYaw(0)}><RotateCcw className="h-4 w-4" /> Face front</Btn>}
            </div>
            <div className="pointer-events-none absolute right-2 top-2 rounded-full bg-white/70 px-2 py-0.5 text-[11px] font-semibold text-slate">Drag to turn</div>
          </div>
        </div>
      </section>

      <div className="page-shell-wide">
        {/* Tabs */}
        <div className="mt-6 flex gap-1 overflow-x-auto rounded-2xl bg-canvas p-1" role="tablist">
          {TABS.map(t => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => setTab(t.id)}
              className={clsx('relative flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-colors', tab === t.id ? 'text-white' : 'text-slate hover:text-ink')}>
              {tab === t.id && <motion.span layoutId="type-tab" className="absolute inset-0 rounded-xl" style={{ background: g.color }} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative flex items-center gap-1.5">{t.icon}{t.label}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }} className="mt-4">
            {tab === 'strengths' && <Cards items={p.strengths} colour={g.color} icon={<Check className="h-4 w-4" />} />}
            {tab === 'watch' && <Cards items={p.watch} colour="#D97706" icon={<TriangleAlert className="h-4 w-4" />} />}
            {tab === 'work' && (
              <div className="grid gap-3 md:grid-cols-2">
                <Panel title="How you work best" icon={<Briefcase className="h-4 w-4" />} colour={g.color}><p>{p.atWork}</p><p className="mt-2"><b>In a team:</b> {p.teamRole}</p></Panel>
                <Panel title="Communication" icon={<MessageCircle className="h-4 w-4" />} colour={g.color}><p>{p.communicates}</p><p className="mt-2"><b>Under pressure:</b> {p.underPressure}</p></Panel>
                <Panel title="Where you thrive" icon={<Sparkles className="h-4 w-4" />} colour={g.color}><List items={p.thrives} dot={g.color} /></Panel>
                <Panel title="What drains you" icon={<Zap className="h-4 w-4" />} colour="#94A3B8"><List items={p.drains} dot="#94A3B8" /></Panel>
              </div>
            )}
            {tab === 'growth' && (
              <div className="grid gap-3 md:grid-cols-2">
                <Panel title="Ways to grow" icon={<Sprout className="h-4 w-4" />} colour={g.color}>
                  <ol className="space-y-2 pl-0">{p.growth.map((x, i) => (
                    <motion.li key={x} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="flex list-none gap-2.5">
                      <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white" style={{ background: g.color }}>{i + 1}</span>{x}
                    </motion.li>))}</ol>
                </Panel>
                <Panel title={`Changing careers as ${an(c.name)}`} icon={<Compass className="h-4 w-4" />} colour={g.color}><p>{p.changing}</p></Panel>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Careers */}
        <section className="mt-10">
          <h2 className="font-display text-[22px] font-bold text-ink">Careers that suit how {c.name}s like to work</h2>
          <p className="mt-1 text-[13.5px] text-slate">Matched on the working personality each role leans on (from O*NET job data where we have it). Your type is one input: your interests, skills and values matter more, so take the assessment for your real matches.</p>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {careers.map(({ career: cr, score, why }, i) => (
              <motion.div key={cr.id} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Link href={`/jobs?what=${encodeURIComponent(cr.title)}`} onClick={() => trackEvent('type_career_click', { type: code, career: cr.id })} className="group block rounded-2xl border border-line bg-white p-3.5 no-underline transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink">{cr.title}</span>
                    <span className="text-[12.5px] font-bold" style={{ color: g.deep }}>{score}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <motion.div className="h-full rounded-full" style={{ background: g.color }} initial={{ width: 0 }} whileInView={{ width: `${score}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1 + i * 0.05 }} />
                  </div>
                  <div className="mt-1.5 text-[12px] text-slate">{cr.industry}{why.length ? ` · suits people who are ${why.join(' and ')}` : ''}</div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Is this you? */}
        <section className="mt-10 overflow-hidden rounded-3xl p-6 text-white sm:p-8" style={{ background: `linear-gradient(135deg, ${g.color}, ${g.deep})` }}>
          <div className="grid items-center gap-4 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="font-display text-[24px] font-bold">{mine ? `You’re ${an(c.name)}` : 'Is this you?'}</h2>
              <p className="mt-1 max-w-[560px] text-[14px] text-white/85">{mine ? 'Customise your character, or sharpen your results with the full assessment.' : 'If you already know you’re an ' + code + ', set it now and Youbility will use it everywhere. Not sure? The quick assessment tells you in about 10 minutes.'}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {mine
                ? <Link href="/character"><Btn className="!bg-white !text-ink">Customise my character</Btn></Link>
                : <Btn className="!bg-white !text-ink" onClick={() => setKnowOpen(true)}>I’m an {code}</Btn>}
              <Link href="/assessment/quick"><Btn variant="outline" className="!border-white/40 !bg-white/10 !text-white">Take the quick assessment</Btn></Link>
            </div>
          </div>
        </section>

        {/* Related */}
        <section className="mt-10">
          <h2 className="font-display text-[20px] font-bold text-ink">Other {g.name}</h2>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {g.types.filter(t => t !== code).map(t => <MiniType key={t} code={t} />)}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
            <Link href={`/personalities/${prev.toLowerCase()}`} className="inline-flex items-center gap-1 font-semibold text-slate no-underline hover:text-ink"><ChevronLeft className="h-4 w-4" /> {prev} {CHARACTERS[prev].name}</Link>
            <Link href={`/personalities/${opposite.toLowerCase()}`} className="inline-flex items-center gap-1 font-semibold no-underline" style={{ color: g.deep }}><Users className="h-4 w-4" /> Your opposite: {opposite} {CHARACTERS[opposite].name}</Link>
            <Link href={`/personalities/${next.toLowerCase()}`} className="inline-flex items-center gap-1 font-semibold text-slate no-underline hover:text-ink">{next} {CHARACTERS[next].name} <ChevronRight className="h-4 w-4" /></Link>
          </div>
        </section>
        <p className="mt-8 text-center text-[11.5px] text-slate">Types describe preferences, not ability. No type is better than another, and anyone can do any job.</p>
      </div>
      <KnowYourType open={knowOpen} onClose={() => setKnowOpen(false)} preset={code} />
    </div>
  )
}

function Cards({ items, colour, icon }: { items: { title: string; body: string }[]; colour: string; icon: React.ReactNode }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((s, i) => (
        <motion.div key={s.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -2 }} className="card p-4">
          <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg text-white" style={{ background: colour }}>{icon}</span><span className="font-display text-[16px] font-bold text-ink">{s.title}</span></div>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate">{s.body}</p>
        </motion.div>
      ))}
    </div>
  )
}

function Panel({ title, icon, colour, children }: { title: string; icon: React.ReactNode; colour: string; children: React.ReactNode }) {
  return (
    <div className="card p-4 text-[13.5px] leading-relaxed text-ink/85">
      <div className="mb-2 flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg text-white" style={{ background: colour }}>{icon}</span><span className="font-display text-[16px] font-bold text-ink">{title}</span></div>
      {children}
    </div>
  )
}

function List({ items, dot }: { items: string[]; dot: string }) {
  return <ul className="space-y-1.5 pl-0">{items.map(x => <li key={x} className="flex list-none items-start gap-2"><span className="mt-[7px] h-1.5 w-1.5 flex-shrink-0 rounded-full" style={{ background: dot }} />{x}</li>)}</ul>
}

function MiniType({ code }: { code: TypeCode }) {
  const c = CHARACTERS[code], g = GROUPS[c.group]
  const [h, setH] = useState(false)
  return (
    <Link href={`/personalities/${code.toLowerCase()}`} onPointerEnter={() => setH(true)} onPointerLeave={() => setH(false)}
      className="group flex flex-col items-center rounded-2xl bg-white p-2 text-center no-underline ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-md">
      <CharacterStage className="aspect-[4/5] w-full max-w-[150px]" look={c.look} action={c.action} hovered={h} />
      <span className="font-display text-[15px] font-bold" style={{ color: g.color }}>{c.name}</span>
      <span className="text-[11.5px] font-bold text-ink">{code}</span>
      <span className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-semibold text-slate opacity-0 transition group-hover:opacity-100">Read more <ArrowRight className="h-3 w-3" /></span>
    </Link>
  )
}
