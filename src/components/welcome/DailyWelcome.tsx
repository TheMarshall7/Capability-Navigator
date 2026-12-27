'use client'
// The daily welcome: the first time someone opens Youbility each day, they're greeted by name,
// in their colours, with how far they are toward who they're becoming, their check-in streak,
// and a few quick personality questions that sharpen their results. Shown once a day, skippable.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePathname, useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Flame, Palette, X } from 'lucide-react'
import { clsx } from 'clsx'
import { LogoMark } from '@/components/brand/Logo'
import { CountUp } from '@/components/motion'
import { celebrate } from '@/components/motion/celebrate'
import { CharacterStage } from '@/components/personality/CharacterStage'
import { DailyQuestions } from '@/components/personality/DailyQuestions'
import { useMyCharacter } from '@/lib/personality/use-my-character'
import { useUserBasics } from '@/lib/use-user-basics'
import { useItems } from '@/lib/use-items'
import { dayKey, useDaily } from '@/lib/daily'
import { isProtected } from '@/lib/routes'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

const SEEN_KEY = 'yb-welcome-day'
const SKIP_ROUTES = ['/generating', '/questionnaire', '/assessment']
export const STREAK_MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365]
const EASE = [0.22, 1, 0.36, 1] as const

export function greeting(h: number) {
  if (h < 5) return 'Still going strong'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const aOrAn = (s: string) => (/^[aeiou]/i.test(s) ? `an ${s}` : `a ${s}`)
// One line a day, picked by date so it changes daily but stays the same if they reload.
const LINES: ((goal: string) => string)[] = [
  g => `Every ${g} you admire started exactly where you are now.`,
  g => `Small steps, taken daily, are how people become ${aOrAn(g)}.`,
  () => `You don’t need to be ready. You need to be one step closer than yesterday.`,
  g => `Somewhere, a team needs ${aOrAn(g)} with your exact story.`,
  () => `What you’ve already done is proof of what you can do next.`,
  () => `Progress you can’t see yet is still progress.`,
  g => `Think like ${aOrAn(g)} for five minutes today. That’s practice.`,
  () => `Your experience isn’t a detour. It’s your advantage.`,
  () => `Consistency beats intensity. Showing up today counts.`,
  g => `The ${g} version of you is built one ordinary day at a time.`,
  () => `One conversation can open a door a hundred applications can’t.`,
  () => `You’re not starting over. You’re starting from experience.`,
  () => `Curiosity is a skill. Use it on purpose today.`,
  g => `Future-you, the ${g}, is going to be glad you came back today.`,
]
export function lineOfTheDay(goal: string, d = new Date()) {
  const doy = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 864e5)
  return LINES[doy % LINES.length](goal || 'person you’re becoming')
}

export const firstNameOf = (name: string) => {
  const f = (name || '').split(/[\s._-]/)[0]
  return f ? f[0].toUpperCase() + f.slice(1) : ''
}

export function DailyWelcome() {
  const pathname = usePathname()
  const router = useRouter()
  const eligible = isProtected(pathname) && !SKIP_ROUTES.some(r => pathname?.startsWith(r))
  const [seenToday, setSeenToday] = useState(true)
  useEffect(() => {
    try {
      setSeenToday(localStorage.getItem(SEEN_KEY) === dayKey())
    } catch {
      setSeenToday(false)
    }
  }, [])
  if (!eligible || seenToday) return null
  return (
    <Welcome
      onClose={href => {
        try { localStorage.setItem(SEEN_KEY, dayKey()) } catch { /* ignore */ }
        setSeenToday(true)
        if (href) router.push(href)
      }}
    />
  )
}

function Welcome({ onClose }: { onClose: (href?: string) => void }) {
  const basics = useUserBasics()
  const me = useMyCharacter()
  const daily = useDaily()
  const prefs = useItems<{ showCharacter?: boolean }>('prefs')
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(true)
  const recorded = useRef(false)
  const nextHref = useRef<string | undefined>(undefined)

  const ready = basics.ready && !daily.loading && !prefs.loading
  const showCharacter = PERSONALITY_TYPES_ENABLED && prefs.items[0]?.data.showCharacter === true && !!me.def && !!me.look
  const goal = basics.topPathway || ''
  const overlap = basics.pathways[0]?.overlap ?? 0
  const prevOverlap = daily.record?.lastOverlap
  const gained = prevOverlap !== undefined && overlap > prevOverlap ? overlap - prevOverlap : 0
  const name = firstNameOf(basics.name)
  const isMilestone = STREAK_MILESTONES.includes(daily.streak)

  // Record today's visit once data has loaded.
  useEffect(() => {
    if (!ready || recorded.current || !basics.userId) return
    recorded.current = true
    daily.save({ lastOverlap: overlap || prevOverlap })
  }, [ready, basics.userId, overlap, prevOverlap, daily])

  // Confetti for streak milestones, once the counter has landed.
  useEffect(() => {
    if (!ready || !isMilestone || reduce) return
    const t = window.setTimeout(() => celebrate(document.getElementById('yb-streak'), 40), 1600)
    return () => window.clearTimeout(t)
  }, [ready, isMilestone, reduce])

  // Escape closes; the page behind doesn't scroll while it's open.
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', on)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', on)
      document.body.style.overflow = prev
    }
  }, [])

  if (!ready || !basics.userId) return null

  const go = (href?: string) => {
    nextHref.current = href
    setOpen(false)
  }
  const now = new Date()
  const t = (delay: number) => ({ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease: EASE })
  const words = `${greeting(now.getHours())}${name ? `, ${name}` : ''}`.split(' ')

  return createPortal(
    <AnimatePresence onExitComplete={() => onClose(nextHref.current)}>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Welcome back"
          className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
        >
          {/* backdrop */}
          <div className="absolute inset-0 bg-[rgb(var(--yb-deep)/0.72)] backdrop-blur-md" onClick={() => go()} />

          {/* card: never taller than the screen, scrolls inside itself if it must */}
          <motion.div
            className="relative flex max-h-full w-full max-w-[860px] flex-col overflow-hidden rounded-[28px] text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,.7)] ring-1 ring-white/15"
            initial={{ y: 40, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 20, scale: 0.97, filter: 'blur(4px)' }}
            transition={{ duration: reduce ? 0 : 0.55, ease: EASE }}
          >
            <div className="absolute inset-0 bg-ink-gradient" />
            {!reduce && <Particles />}

            <div className="relative min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-8">
              <button type="button" onClick={() => go()} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-white/10 text-white/85 ring-1 ring-white/20 hover:bg-white/20">
                <X className="h-4 w-4" />
              </button>

              {/* header */}
              <div className="flex items-center gap-4 pr-10">
                {showCharacter ? (
                  <motion.div className="relative -my-3 h-[112px] w-[92px] flex-shrink-0" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={t(0.1)}>
                    <div className="absolute inset-3 rounded-full bg-[rgb(var(--yb-glow)/0.45)] blur-2xl" />
                    <CharacterStage className="h-full w-full" look={me.look!} action={me.def!.action} expression={me.expression} detail={me.detail} hovered baseYaw={0.2} />
                  </motion.div>
                ) : (
                  <motion.div className="flex-shrink-0" initial={{ rotate: -14, scale: 0.4, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 12, delay: 0.1 }}>
                    <LogoMark size={64} className="drop-shadow-[0_14px_24px_rgba(0,0,0,.35)]" />
                  </motion.div>
                )}
                <div className="min-w-0">
                  <h1 className="font-display text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[34px]">
                    {words.map((w, i) => (
                      <motion.span key={i} className="mr-[0.25em] inline-block" initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={t(0.25 + i * 0.1)}>
                        {w}
                      </motion.span>
                    ))}
                  </h1>
                  <motion.p className="mt-1 text-[14.5px] leading-relaxed text-white/75" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={t(0.7)}>
                    {lineOfTheDay(goal)}
                  </motion.p>
                </div>
              </div>

              <div className={PERSONALITY_TYPES_ENABLED ? "mt-6 grid gap-4 md:grid-cols-[1fr_1.25fr]" : "mt-6 grid gap-4"}>
                {/* left: becoming + streak */}
                <div className="grid content-start gap-3">
                  <motion.div className="rounded-2xl bg-white/[0.1] p-4 ring-1 ring-white/20" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={t(0.85)}>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">You’re becoming</div>
                    {goal ? (
                      <>
                        <div className="mt-1 font-display text-[18px] font-bold leading-tight">{goal}</div>
                        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/15">
                          <motion.div className="h-full rounded-full bg-gradient-to-r from-white/70 to-white" initial={{ width: `${prevOverlap ?? 0}%` }} animate={{ width: `${overlap}%` }} transition={{ duration: reduce ? 0 : 1.4, delay: reduce ? 0 : 1.1, ease: EASE }} />
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-2 text-[12.5px] text-white/75">
                          <span><b className="text-white"><CountUp value={overlap} suffix="%" /></b> of the way there</span>
                          {gained > 0 && <span className="font-semibold text-white">+{gained}% since last time</span>}
                        </div>
                      </>
                    ) : (
                      <div className="mt-1 text-[14px] text-white/80">Upload your CV to discover the roles you’re closest to.</div>
                    )}
                  </motion.div>

                  <motion.div id="yb-streak" className="rounded-2xl bg-white/[0.1] p-4 ring-1 ring-white/20" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={t(1)}>
                    <div className="flex items-center gap-3">
                      <motion.span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl bg-gradient-to-b from-amber-300 to-orange-500 shadow-[0_6px_18px_-6px_rgba(249,115,22,.9)]" animate={reduce ? undefined : { scale: [1, 1.12, 1], rotate: [0, -6, 4, 0] }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.4 }}>
                        <Flame className="h-5 w-5 text-white" />
                      </motion.span>
                      <div className="min-w-0">
                        <div className="font-display text-[22px] font-extrabold leading-none"><CountUp value={daily.streak} /> day{daily.streak === 1 ? '' : 's'}</div>
                        <div className="text-[12px] text-white/65">{isMilestone ? 'Milestone streak! 🎉' : daily.streak > 1 ? 'in a row. Keep it alive' : 'Your streak starts today'}</div>
                      </div>
                      <div className="ml-auto flex gap-1.5">
                        {daily.week.map((d, i) => (
                          <div key={i} className="flex flex-col items-center gap-1">
                            <motion.span className={clsx('h-2.5 w-2.5 rounded-full', d.on ? 'bg-white' : 'bg-white/20', d.today && 'ring-2 ring-white/50 ring-offset-1 ring-offset-transparent')} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14, delay: reduce ? 0 : 1.1 + i * 0.06 }} />
                            <span className={clsx('text-[9px] font-semibold', d.today ? 'text-white' : 'text-white/45')}>{d.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* right: today's personality questions (archived with the 16 types) */}
                {PERSONALITY_TYPES_ENABLED && <motion.div className="rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/15" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={t(1.15)}>
                  <DailyQuestions tone="dark" />
                </motion.div>}
              </div>

              <motion.div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={t(1.35)}>
                <motion.button type="button" onClick={() => go()} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="flex cursor-pointer items-center gap-2 rounded-2xl bg-white px-6 py-3 text-[15px] font-bold text-brand-700 shadow-[0_18px_40px_-14px_rgba(0,0,0,.55)]">
                  Let’s go <ArrowRight className="h-4 w-4" />
                </motion.button>
                <button type="button" onClick={() => go('/settings')} className="flex cursor-pointer items-center gap-1.5 text-[12.5px] font-semibold text-white/70 hover:text-white">
                  <Palette className="h-4 w-4" /> Change your colours
                </button>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/** Soft motes of light drifting upward, tinted with the theme. */
export function Particles({ count = 22 }: { count?: number }) {
  const [motes] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      left: `${(i * 37) % 100}%`,
      size: 3 + ((i * 7) % 8),
      dur: 9 + ((i * 5) % 9),
      delay: -((i * 13) % 17),
      drift: ((i % 5) - 2) * 18,
      tone: i % 3 === 0 ? 'var(--yb-glow)' : i % 3 === 1 ? 'var(--yb-300)' : '255 255 255',
    })),
  )
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {motes.map((m, i) => (
        <motion.span
          key={i}
          className="absolute -bottom-5 rounded-full"
          style={{ left: m.left, width: m.size, height: m.size, background: `rgb(${m.tone} / .7)`, boxShadow: `0 0 ${m.size * 2}px rgb(${m.tone} / .8)` }}
          animate={{ y: [0, -900], x: [0, m.drift, 0], opacity: [0, 1, 0] }}
          transition={{ duration: m.dur, delay: m.delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </div>
  )
}
