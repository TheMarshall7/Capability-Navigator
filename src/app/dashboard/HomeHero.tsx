'use client'
// The top of the dashboard: a personal "prep space" in the person's colours. Who they are
// (type, Enneagram, character if they've switched it on), who they're becoming and how close
// they are, their streak, and today's focus and personality questions.
import { useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, CalendarCheck, Compass, Flame, MessageCircle, Target, Wand2 } from 'lucide-react'
import { clsx } from 'clsx'
import { LogoMark } from '@/components/brand/Logo'
import { CountUp } from '@/components/motion'
import { CharacterStage } from '@/components/personality/CharacterStage'
import { KnowYourType } from '@/components/personality/KnowYourType'
import { DailyQuestions } from '@/components/personality/DailyQuestions'
import { TypePill } from '@/components/personality/TypeIcon'
import { useMyCharacter } from '@/lib/personality/use-my-character'
import { useItems } from '@/lib/use-items'
import { useDaily } from '@/lib/daily'
import { STREAK_MILESTONES, Particles, firstNameOf, greeting, lineOfTheDay } from '@/components/welcome/DailyWelcome'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

const EASE = [0.22, 1, 0.36, 1] as const

export interface HomeHeroProps {
  name: string
  goal: { id: string; title: string; overlap: number } | null
  completionPct: number
  nextStep: { label: string; href: string } | null
  milestones: { done: number; total: number }
  readiness: { score: number; delta: number | null } | null
}

export default function HomeHero({ name, goal, completionPct, nextStep, milestones, readiness }: HomeHeroProps) {
  const reduce = useReducedMotion()
  const me = useMyCharacter()
  const daily = useDaily()
  const prefs = useItems<{ showCharacter?: boolean }>('prefs')
  const wantsCharacter = PERSONALITY_TYPES_ENABLED && prefs.items[0]?.data.showCharacter === true
  const showCharacter = wantsCharacter && !!me.def && !!me.look
  const [knowOpen, setKnowOpen] = useState(false)
  const first = firstNameOf(name)
  const now = new Date()
  const date = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
  const t = (delay: number) => ({ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease: EASE })
  const focus = nextStep
    ? { label: nextStep.label, href: nextStep.href, why: 'The next step on your journey. Small and doable.' }
    : goal
      ? { label: `Work on your ${goal.title} roadmap`, href: `/roadmap/${goal.id}`, why: milestones.total ? `${milestones.done} of ${milestones.total} milestones done.` : 'Turn your pathway into weekly steps.' }
      : { label: 'Talk to your coach', href: '/coach', why: 'Ask anything about your next move.' }

  return (
    <div className="mb-6">
      {/* ── banner ─────────────────────────────────────────── */}
      <motion.section
        className="relative overflow-hidden rounded-[28px] text-white shadow-[0_30px_70px_-34px_rgb(var(--yb-ink)/.75)]"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={t(0)}
      >
        <div className="absolute inset-0 bg-ink-gradient" />
        <motion.div aria-hidden="true" className="absolute -right-24 -top-24 h-[360px] w-[360px] rounded-full bg-[rgb(var(--yb-glow)/0.35)] blur-3xl" animate={reduce ? undefined : { scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div aria-hidden="true" className="absolute -bottom-32 left-1/4 h-[300px] w-[300px] rounded-full bg-[rgb(var(--yb-bright)/0.35)] blur-3xl" animate={reduce ? undefined : { x: [0, 40, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(rgba(255,255,255,.9)_1px,transparent_1px)] [background-size:18px_18px]" />
        {!reduce && <Particles count={14} />}

        <div className="relative grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <motion.div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-white/80 ring-1 ring-white/15" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={t(0.1)}>
              <LogoMark size={16} /> Your prep space · {date}
            </motion.div>
            <motion.h1 className="mt-3 font-display text-[30px] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[40px]" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={t(0.15)}>
              {greeting(now.getHours())}{first ? `, ${first}` : ''}
            </motion.h1>
            <motion.p className="mt-2 max-w-[540px] text-[15px] leading-relaxed text-white/75" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={t(0.3)}>
              {lineOfTheDay(goal?.title ?? '')}
            </motion.p>

            {/* who you are */}
            <motion.div className="mt-4 flex flex-wrap items-center gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={t(0.4)}>
              {!PERSONALITY_TYPES_ENABLED ? null : me.def ? (
                <Link href={`/personalities/${me.def.code.toLowerCase()}`} className="inline-flex items-center gap-2 rounded-full bg-white/[0.12] py-1 pl-1 pr-3 text-[12.5px] font-semibold text-white no-underline ring-1 ring-white/20 hover:bg-white/20">
                  <TypePill code={me.def.code} /> {me.def.name}
                </Link>
              ) : (
                <Link href="/assessment/quick" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-semibold text-white no-underline ring-1 ring-white/20 hover:bg-white/20">
                  <Wand2 className="h-3.5 w-3.5" /> Discover your personality type
                </Link>
              )}
              {me.disc && <span className="rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-semibold ring-1 ring-white/20">People Style {me.disc}</span>}
              {me.enneagram && <span className="rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-semibold ring-1 ring-white/20">Enneagram {me.enneagram}</span>}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-semibold ring-1 ring-white/20">
                <Flame className="h-3.5 w-3.5 text-amber-300" /> {daily.streak}-day streak
              </span>
            </motion.div>

            {/* becoming (inline when the character takes the right-hand side) */}
            {showCharacter && goal && <Becoming goal={goal} className="mt-5 max-w-[460px]" reduce={!!reduce} />}

            <motion.div className="mt-6 flex flex-wrap gap-2.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={t(0.55)}>
              <Link href={focus.href} data-tour="next-step" className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[14px] font-semibold text-brand-700 no-underline shadow-lg transition-transform hover:-translate-y-0.5">
                {nextStep ? `Next up: ${nextStep.label}` : focus.label} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/coach" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-[14px] font-semibold text-white no-underline ring-1 ring-white/25 hover:bg-white/20">
                <MessageCircle className="h-4 w-4" /> Ask your coach
              </Link>
            </motion.div>
          </div>

          {/* right: character, or the "becoming" ring */}
          <motion.div className="justify-self-center" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={t(0.25)}>
            {showCharacter ? (
              <div className="relative w-[200px] sm:w-[230px]">
                <div className="absolute inset-6 rounded-full bg-[rgb(var(--yb-glow)/0.45)] blur-3xl" />
                <CharacterStage className="aspect-[4/5] w-full" look={me.look!} action={me.def!.action} expression={me.expression} detail={me.detail} baseYaw={0.25} />
              </div>
            ) : wantsCharacter && !me.loading ? (
              // they switched the character on but don't have a type yet
              <div className="flex w-[220px] flex-col items-center rounded-3xl bg-white/10 p-5 text-center ring-1 ring-white/20">
                <Wand2 className="h-8 w-8 text-white/80" />
                <div className="mt-2 font-display text-[16px] font-bold">Your character is waiting</div>
                <p className="mt-1 text-[12.5px] text-white/75">It’s based on your 16-type personality.</p>
                <button type="button" onClick={() => setKnowOpen(true)} className="mt-3 w-full cursor-pointer rounded-xl border-none bg-white px-3 py-2 text-[13px] font-semibold text-brand-700">I know my type</button>
                <Link href="/assessment/quick" className="mt-2 text-[12.5px] font-semibold text-white no-underline hover:underline">Find it in 10 minutes</Link>
              </div>
            ) : (
              <BecomingRing goal={goal} completionPct={completionPct} reduce={!!reduce} />
            )}
          </motion.div>
        </div>
      </motion.section>

      <KnowYourType open={knowOpen} onClose={() => setKnowOpen(false)} />

      {/* ── today ──────────────────────────────────────────── */}
      <div className={PERSONALITY_TYPES_ENABLED ? "mt-4 grid gap-4 md:grid-cols-[1fr_1.5fr_1fr]" : "mt-4 grid gap-4 md:grid-cols-[1.5fr_1fr]"}>
        <motion.div className="card flex flex-col p-5" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={t(0.5)}>
          <div className="flex items-center gap-2 text-[13px] font-semibold text-ink"><Target className="h-4 w-4 text-brand-600" /> Today’s focus</div>
          <div className="mt-3 font-display text-[17px] font-bold leading-snug text-ink">{focus.label}</div>
          <p className="mt-1 text-[13px] leading-relaxed text-slate">{focus.why}</p>
          <Link href={focus.href} className="mt-auto inline-flex items-center gap-1 pt-4 text-[13.5px] font-semibold text-brand-600 no-underline hover:underline">Start <ArrowRight className="h-3.5 w-3.5" /></Link>
        </motion.div>

        {PERSONALITY_TYPES_ENABLED && <motion.div className="card p-5" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={t(0.6)}>
          <DailyQuestions />
        </motion.div>}

        <motion.div className="card p-5" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={t(0.7)}>
          <div className="flex items-center gap-2 text-[13px] font-semibold text-ink"><CalendarCheck className="h-4 w-4 text-brand-600" /> Your momentum</div>
          <div className="mt-3 flex items-end gap-2">
            <span className="font-display text-[34px] font-extrabold leading-none text-ink"><CountUp value={daily.streak} /></span>
            <span className="pb-1 text-[13px] font-semibold text-slate">day streak{STREAK_MILESTONES.includes(daily.streak) ? ' 🎉' : ''}</span>
          </div>
          <div className="mt-3 flex justify-between">
            {daily.week.map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className={clsx('h-3 w-3 rounded-full', d.on ? 'bg-brand-600' : 'bg-brand-100', d.today && 'ring-2 ring-brand-300 ring-offset-2')} />
                <span className={clsx('text-[10px] font-semibold', d.today ? 'text-brand-700' : 'text-slate')}>{d.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-brand-50/70 py-2">
              <div className="font-display text-[18px] font-bold text-ink">{readiness ? readiness.score : completionPct}<span className="text-[12px]">%</span></div>
              <div className="text-[11px] font-semibold text-slate">{readiness ? 'Ready' : 'Set up'}{readiness?.delta ? ` (${readiness.delta > 0 ? '+' : ''}${readiness.delta})` : ''}</div>
            </div>
            <div className="rounded-xl bg-brand-50/70 py-2">
              <div className="font-display text-[18px] font-bold text-ink">{milestones.done}<span className="text-[12px] text-slate">/{milestones.total || '–'}</span></div>
              <div className="text-[11px] font-semibold text-slate">Milestones</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function Becoming({ goal, className, reduce }: { goal: NonNullable<HomeHeroProps['goal']>; className?: string; reduce: boolean }) {
  return (
    <div className={clsx('rounded-2xl bg-white/10 p-4 ring-1 ring-white/15', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">Becoming</span>
        <span className="text-[13px] font-bold"><CountUp value={goal.overlap} suffix="%" /></span>
      </div>
      <div className="mt-0.5 font-display text-[17px] font-bold">{goal.title}</div>
      <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/15">
        <motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${goal.overlap}%` }} transition={{ duration: reduce ? 0 : 1.4, delay: reduce ? 0 : 0.6, ease: EASE }} />
      </div>
    </div>
  )
}

function BecomingRing({ goal, completionPct, reduce }: { goal: HomeHeroProps['goal']; completionPct: number; reduce: boolean }) {
  const value = goal ? goal.overlap : completionPct
  const size = 200, stroke = 12, r = size / 2 - stroke, c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <div className="absolute inset-4 rounded-full bg-white/[0.06] ring-1 ring-white/10" />
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth={stroke} />
          <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="white" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: reduce ? 0 : 1.6, delay: reduce ? 0 : 0.4, ease: EASE }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          <span className="font-display text-[40px] font-extrabold leading-none"><CountUp value={value} suffix="%" /></span>
          <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/65">{goal ? 'of the way there' : 'set up'}</span>
        </div>
      </div>
      <div className="mt-2 max-w-[220px] text-center">
        {goal ? (
          <>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">Becoming</div>
            <div className="font-display text-[16px] font-bold leading-tight">{goal.title}</div>
          </>
        ) : (
          <Link href="/cv-upload" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-white/85 no-underline hover:text-white"><Compass className="h-4 w-4" /> Find who you’re becoming</Link>
        )}
      </div>
    </div>
  )
}
