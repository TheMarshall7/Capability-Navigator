'use client'
// "Know your type?": for people who already know their 16-type personality (and, optionally,
// their Enneagram type and People Style) from a test they've done before. Saved into the
// assessment answers, so the character, the AI, matching and the report all use it, and the
// matching tests are skipped everywhere.
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { clsx } from 'clsx'
import { Sheet } from '@/components/ui/Sheet'
import { Btn } from '@/components/ui/Btn'
import { celebrate } from '@/components/motion/celebrate'
import { useAnswerStore } from '@/lib/assessment/answer-store'
import { DISC_CHOICES } from '@/lib/assessment/disc'
import { ALL_TYPES, CHARACTERS, GROUPS, type TypeCode } from '@/lib/personality/characters'
import { TypeIcon } from './TypeIcon'
import { trackEvent } from '@/lib/analytics'

const chip = (v: unknown) => (Array.isArray(v) && typeof v[0] === 'string' ? v[0] : '')

export function KnowYourType({ open, onClose, preset }: { open: boolean; onClose: () => void; preset?: TypeCode }) {
  const store = useAnswerStore()
  const [type, setType] = useState<string>(preset ?? chip(store.answers.a_mbti))
  const [enn, setEnn] = useState<string>(chip(store.answers.a_enneagram))
  const [disc, setDisc] = useState<string>(chip(store.answers.a_disc))
  const [busy, setBusy] = useState(false)

  const save = async () => {
    setBusy(true)
    trackEvent('type_entered', { type: type || undefined, disc: disc || undefined, enn: enn || undefined })
    await store.save({ ...(type ? { a_mbti: [type] } : {}), ...(enn ? { a_enneagram: [enn] } : {}), ...(disc ? { a_disc: [disc] } : {}) })
    setBusy(false)
    celebrate(null, 40)
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title="Know your type?" wide>
      <p className="text-[13.5px] text-slate">If you’ve done a personality test before, pick your results. Youbility will use them everywhere (your character, your coach and your matches) and skip those tests. You can change them any time.</p>

      <div className="mt-4 text-[13px] font-bold text-ink">16-type personality</div>
      <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
        {ALL_TYPES.map((t, i) => {
          const on = type === t
          return (
            <motion.button key={t} type="button" onClick={() => setType(on ? '' : t)} whileTap={{ scale: 0.92 }}
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
              className={clsx('relative flex flex-col items-center gap-1 rounded-xl p-1.5 text-[11.5px] font-bold ring-1 transition', on ? 'bg-white ring-2' : 'ring-line hover:bg-canvas')}
              style={on ? { boxShadow: `0 0 0 2px ${GROUPS[CHARACTERS[t].group].color}` } : undefined} aria-pressed={on} title={CHARACTERS[t].name}>
              <TypeIcon code={t} size="sm" />{t}
              {on && <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full text-white" style={{ background: GROUPS[CHARACTERS[t].group].color }}><Check className="h-3 w-3" /></span>}
            </motion.button>
          )
        })}
      </div>
      {type && <p className="mt-2 text-[12.5px] font-semibold" style={{ color: GROUPS[CHARACTERS[type as TypeCode].group].deep }}>{CHARACTERS[type as TypeCode].name}: {CHARACTERS[type as TypeCode].tagline}</p>}

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <div className="text-[13px] font-bold text-ink">Enneagram type <span className="font-normal text-slate">(optional)</span></div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Array.from({ length: 9 }, (_, i) => String(i + 1)).map(n => (
              <button key={n} type="button" onClick={() => setEnn(enn === n ? '' : n)} aria-pressed={enn === n}
                className={clsx('h-9 w-9 rounded-full text-[13px] font-bold ring-1 transition', enn === n ? 'bg-violet-600 text-white ring-violet-600' : 'bg-white text-ink ring-line hover:ring-violet-300')}>{n}</button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-[13px] font-bold text-ink">People Style <span className="font-normal text-slate">(optional)</span></div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {DISC_CHOICES.map(d => (
              <button key={d.id} type="button" onClick={() => setDisc(disc === d.id ? '' : d.id)} aria-pressed={disc === d.id}
                className={clsx('rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 transition', disc === d.id ? 'bg-ink text-white ring-ink' : 'bg-white text-ink ring-line hover:ring-slate-400')}>{d.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Btn onClick={save} loading={busy} disabled={!type && !enn && !disc}>Save my types</Btn>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
      </div>
      <p className="mt-3 text-[11.5px] text-slate">Not sure? The 10-minute quick assessment measures all of these for you.</p>
    </Sheet>
  )
}
