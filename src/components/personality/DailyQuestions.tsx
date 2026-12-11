'use client'
// A few personality questions a day. They come from the assessment's own question bank
// (16-type personality pairs, Enneagram and Big Five statements, People Style word groups and the
// Holland interest activities) and only ones not yet answered anywhere. Every answer is
// saved straight into the person's assessment answers, so their results, the AI's notes
// and their pathway scores update with each one.
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Sparkles } from 'lucide-react'
import { clsx } from 'clsx'
import { useDaily, dayKey } from '@/lib/daily'
import { LIKES_ITEMS, LIKES_SCALE, HOLLAND, type Answers } from '@/lib/assessment/questions'
import { useAnswerStore } from '@/lib/assessment/answer-store'
import { BIG5_ITEMS, BIG5_SCALE, ENNEAGRAM_SCALE, ENNEAGRAM_SCREENS, TRAITS } from '@/lib/assessment/personality'
import { OPPOSITE, TYPE_SCREENS_CORE, TYPE_SCREENS_EXTRA } from '@/lib/assessment/type-items'
import { DISC_SCREENS, DISC_STYLES, type DiscWord } from '@/lib/assessment/disc'
import { trackEvent } from '@/lib/analytics'

type Q =
  | { kind: 'pair'; grid: string; id: string; a: string; b: string; letterA: string; letterB: string }
  | { kind: 'scale'; grid: string; id: string; label: string; scale: string[]; note: string }
  | { kind: 'disc'; grid: string; id: string; words: DiscWord[] }
  | { kind: 'like'; grid: string; id: string; label: string; note: string }

const LEAN: Record<string, string> = {
  E: 'you recharge around people', I: 'you recharge with quiet time', N: 'you’re drawn to ideas and patterns', S: 'you trust facts and detail',
  F: 'you weigh people and values', T: 'you weigh logic and fairness', J: 'you like a plan', P: 'you like keeping options open',
}

const grid = (a: Answers, g: string) => {
  const v = a[g]
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, string>) : {}
}
const chip = (v: unknown) => (Array.isArray(v) && typeof v[0] === 'string' ? v[0] : '')

const ALL_PAIRS = [...TYPE_SCREENS_CORE, ...TYPE_SCREENS_EXTRA].flatMap((items, i) =>
  items.map(t => ({ kind: 'pair' as const, grid: `p_type${i + 1}`, id: t.id, a: t.a, b: t.b, letterA: t.direction, letterB: OPPOSITE[t.direction] })),
)
const ALL_ENN = ENNEAGRAM_SCREENS.flatMap((items, i) =>
  items.map(t => ({ kind: 'scale' as const, grid: `p_enn${i + 1}`, id: t.id, label: t.label, scale: ENNEAGRAM_SCALE, note: 'Added to your Enneagram' })),
)
const ALL_B5 = BIG5_ITEMS.map((t, i) => ({ kind: 'scale' as const, grid: i < 10 ? 'p_b5a' : 'p_b5b', id: t.id, label: t.label, scale: BIG5_SCALE, note: `Part of your ${TRAITS[t.trait].name} score` }))
const ALL_DISC = DISC_SCREENS.flatMap((groups, i) => groups.map(g => ({ kind: 'disc' as const, grid: `p_disc${i + 1}`, id: g.id, words: g.words })))
const ALL_LIKES = LIKES_ITEMS.map(t => ({ kind: 'like' as const, grid: 'c_likes', id: t.id, label: t.label, note: `Added to your ${HOLLAND[t.interest].name} interest` }))
export const PERSONALITY_TOTAL = ALL_PAIRS.length + ALL_ENN.length + ALL_B5.length + ALL_DISC.length + ALL_LIKES.length

const discDone = (a: Answers, q: { grid: string; id: string }) => !!(grid(a, q.grid)[`${q.id}m`] && grid(a, q.grid)[`${q.id}l`])

/** The next unanswered question. Rotates between kinds so a day feels varied. */
function nextQuestion(a: Answers, turn: number): Q | undefined {
  const open = <T extends { grid: string; id: string }>(list: T[]) => list.filter(q => !grid(a, q.grid)[q.id])
  const lists: Q[][] = [
    chip(a.a_mbti) ? [] : open(ALL_PAIRS),
    chip(a.a_disc) ? [] : ALL_DISC.filter(q => !discDone(a, q)),
    chip(a.a_enneagram) ? [] : open(ALL_ENN),
    open(ALL_B5),
    open(ALL_LIKES),
  ]
  for (let k = 0; k < lists.length; k++) {
    const l = lists[(turn + k) % lists.length]
    if (l.length) return l[0]
  }
  return undefined
}
const dayIndex = (d = new Date()) => Math.floor(d.getTime() / 864e5)

function answeredCount(a: Answers) {
  return [...ALL_PAIRS, ...ALL_ENN, ...ALL_B5, ...ALL_LIKES].filter(q => grid(a, q.grid)[q.id]).length + ALL_DISC.filter(q => discDone(a, q)).length
}

export function DailyQuestions({ tone = 'light', perDay = 3, className }: { tone?: 'light' | 'dark'; perDay?: number; className?: string }) {
  const store = useAnswerStore()
  const daily = useDaily()
  const answers = store.answers
  const [flash, setFlash] = useState<string | null>(null)
  const [most, setMost] = useState<string | null>(null)
  const loading = store.loading || daily.loading
  const dark = tone === 'dark'
  const depth = Math.round((answeredCount(answers) / PERSONALITY_TOTAL) * 100)
  const doneToday = daily.answeredToday

  if (loading) return <div className={clsx('h-[168px]', className)} />

  /** Saves into the assessment answers, so results and pathway scores update straight away. */
  const answer = async (q: Q, values: Record<string, string>, note: string) => {
    const today = dayKey()
    const answered = { ...(daily.record?.answered ?? {}), [today]: (daily.record?.answered?.[today] ?? 0) + 1 }
    setFlash(note)
    setMost(null)
    window.setTimeout(() => setFlash(null), 900)
    trackEvent('daily_answer', { kind: q.kind })
    await store.save({ [q.grid]: { ...grid(answers, q.grid), ...values } })
    await daily.save({ answered })
  }

  const q = doneToday < perDay ? nextQuestion(answers, dayIndex() + doneToday) : undefined
  const done = !q
  const muted = dark ? 'text-white/65' : 'text-slate'

  return (
    <div className={className}>
      <div className="mb-2 flex items-center gap-2">
        <Sparkles className={clsx('h-4 w-4', dark ? 'text-white/80' : 'text-brand-600')} />
        <span className={clsx('text-[13px] font-semibold', dark ? 'text-white/90' : 'text-ink')}>Get to know yourself</span>
        {!done && !flash && <span className={clsx('ml-auto text-[11.5px] font-semibold', muted)}>{doneToday + 1} of {perDay} today</span>}
      </div>

      <AnimatePresence mode="wait">
        {flash ? (
          <motion.div key="flash" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className={clsx('flex min-h-[112px] items-center justify-center gap-2 rounded-2xl text-[14px] font-semibold', dark ? 'bg-white/10 text-white' : 'bg-brand-50 text-brand-700')}>
            <Check className="h-4 w-4" strokeWidth={3} /> {flash}
          </motion.div>
        ) : done ? (
          <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={clsx('rounded-2xl p-4', dark ? 'bg-white/10' : 'bg-brand-50/70')}>
            <div className={clsx('text-[14px] font-semibold', dark ? 'text-white' : 'text-ink')}>
              {doneToday ? 'That’s today’s questions done ✓' : depth >= 100 ? 'You’ve answered every personality question ✓' : 'Today’s questions are done ✓'}
            </div>
            <div className={clsx('mt-1 text-[12.5px]', muted)}>New ones tomorrow. Each answer sharpens your personality results.</div>
            <Depth depth={depth} dark={dark} />
          </motion.div>
        ) : q.kind === 'pair' ? (
          <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
            <div className={clsx('mb-2 text-[12.5px]', muted)}>Which sounds more like you?</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {([['a', q.a, q.letterA], ['b', q.b, q.letterB]] as const).map(([v, text, letter]) => (
                <motion.button
                  key={v}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => answer(q, { [q.id]: v }, `Noted: ${LEAN[letter] ?? letter}`)}
                  className={clsx('cursor-pointer rounded-2xl px-4 py-3 text-left text-[14px] font-medium leading-snug ring-1 transition-colors', dark ? 'bg-white/10 text-white ring-white/25 hover:bg-white/20' : 'bg-white text-ink ring-line hover:ring-brand-300 hover:bg-brand-50/50')}
                >
                  {text}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : q.kind === 'disc' ? (
          <motion.div key={`${q.grid}${q.id}${most ? 'l' : 'm'}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
            <div className={clsx('mb-2 text-[12.5px]', muted)}>{most ? <>And which is <b className={dark ? 'text-white' : 'text-ink'}>least</b> like you at work?</> : <>Which word is <b className={dark ? 'text-white' : 'text-ink'}>most</b> like you at work?</>}</div>
            <div className="grid grid-cols-2 gap-2">
              {q.words.map((w, i) => {
                const picked = most === w.letter
                return (
                  <motion.button key={w.letter} type="button" disabled={picked}
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: picked ? 0.45 : 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    whileHover={picked ? undefined : { y: -2 }} whileTap={picked ? undefined : { scale: 0.96 }}
                    onClick={() => most ? answer(q, { [`${q.id}m`]: most, [`${q.id}l`]: w.letter }, `Noted: you’re ${DISC_STYLES[most as keyof typeof DISC_STYLES].word.split(',')[0]}`) : setMost(w.letter)}
                    className={clsx('rounded-2xl px-3 py-2.5 text-left text-[14px] font-medium leading-snug ring-1 transition-colors', picked ? 'cursor-default' : 'cursor-pointer',
                      picked ? (dark ? 'bg-white/25 text-white ring-white/40' : 'bg-brand-50 text-brand-800 ring-brand-300') : dark ? 'bg-white/10 text-white ring-white/25 hover:bg-white/20' : 'bg-white text-ink ring-line hover:ring-brand-300 hover:bg-brand-50/50')}>
                    {picked && <span className="mr-1 font-bold">+</span>}{w.label}
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        ) : q.kind === 'like' ? (
          <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
            <div className={clsx('mb-1 text-[12.5px]', muted)}>How would you feel about doing this at work?</div>
            <div className={clsx('mb-2.5 text-[15px] font-semibold leading-snug', dark ? 'text-white' : 'text-ink')}>{q.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {LIKES_SCALE.map(s => (
                <motion.button key={s.id} type="button" whileTap={{ scale: 0.95 }} onClick={() => answer(q, { [q.id]: s.id }, q.note)}
                  className={clsx('cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold ring-1 transition-colors', dark ? 'bg-white/10 text-white ring-white/25 hover:bg-white/25' : 'bg-white text-ink ring-line hover:bg-brand-50 hover:ring-brand-300')}>
                  {s.label}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
            <div className={clsx('mb-2.5 text-[15px] font-semibold leading-snug', dark ? 'text-white' : 'text-ink')}>“{q.label}”</div>
            <div className="flex flex-wrap gap-1.5">
              {q.scale.map((s, n) => (
                <motion.button
                  key={s}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => answer(q, { [q.id]: String(n + 1) }, q.note)}
                  className={clsx('cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-semibold ring-1 transition-colors', dark ? 'bg-white/10 text-white ring-white/25 hover:bg-white/25' : 'bg-white text-ink ring-line hover:bg-brand-50 hover:ring-brand-300')}
                >
                  {s}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Depth({ depth, dark }: { depth: number; dark: boolean }) {
  return (
    <div className="mt-3">
      <div className={clsx('mb-1 flex justify-between text-[11.5px] font-semibold', dark ? 'text-white/70' : 'text-slate')}>
        <span>How well Youbility knows you</span><span>{depth}%</span>
      </div>
      <div className={clsx('h-1.5 overflow-hidden rounded-full', dark ? 'bg-white/15' : 'bg-brand-100')}>
        <motion.div className={clsx('h-full rounded-full', dark ? 'bg-white' : 'bg-brand-600')} initial={{ width: 0 }} animate={{ width: `${depth}%` }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} />
      </div>
    </div>
  )
}
