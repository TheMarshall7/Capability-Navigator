'use client'
// Customise your Youbility character. The type sets who they are; the person picks a few
// simple things (hat, skin, hair, clothes). The Enneagram and Big Five layers come from the
// assessment and are explained here so nothing feels random.
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { clsx } from 'clsx'
import { Check, Play, RotateCcw, Save, Sparkles } from 'lucide-react'
import { Btn } from '@/components/ui/Btn'
import { Reveal } from '@/components/motion'
import { CharacterStage } from '@/components/personality/CharacterStage'
import { TypeIcon, TypePill } from '@/components/personality/TypeIcon'
import {
  ALL_TYPES, CHARACTERS, CLOTHES_COLOURS, GROUPS, HAIR_COLOURS, HATS, HAT_COLOURS, SKIN_TONES, TROUSER_COLOURS,
  applyCustom, expressionWords, type Customisation, type TypeCode,
} from '@/lib/personality/characters'
import { useAnswerStore } from '@/lib/assessment/answer-store'
import { useMyCharacter } from '@/lib/personality/use-my-character'

export default function CharacterPage() {
  const me = useMyCharacter()
  const answerStore = useAnswerStore()
  const [draft, setDraft] = useState<Customisation>({})
  const [pickedType, setPickedType] = useState<TypeCode | undefined>()
  const [saved, setSaved] = useState(false)
  const [play, setPlay] = useState(false)
  const [yaw, setYaw] = useState(0)
  const drag = useRef<{ x: number; yaw: number } | null>(null)
  const init = useRef(false)

  useEffect(() => {
    if (me.loading || init.current) return
    init.current = true
    setDraft(me.custom)
    setPickedType(me.type)
  }, [me.loading, me.custom, me.type])

  const type = me.typeFromTest ? me.type : pickedType ?? me.type
  const def = type ? CHARACTERS[type] : undefined
  const g = def ? GROUPS[def.group] : undefined
  const look = def ? applyCustom(def.look, draft) : undefined
  const detail = draft.showDetail !== false && me.detailInfo ? me.detailInfo.detail : null
  const set = (patch: Customisation) => { setDraft(d => ({ ...d, ...patch })); setSaved(false) }

  // a type picked here counts everywhere (AI, matching), not just for the character
  const save = async () => { await me.save({ type, custom: draft }); if (!me.typeFromTest && type) await answerStore.save({ a_mbti: [type] }); setSaved(true) }

  if (me.loading) return <div className="page-shell-medium"><div className="h-[480px] animate-pulse rounded-3xl bg-white/60" /></div>

  return (
    <div className="page-shell-wide">
      <Reveal>
        <div className="eyebrow">Your character</div>
        <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-tight sm:text-[34px]">{def ? `Customise your ${def.name}` : 'Choose your character'}</h1>
        <p className="mt-1 max-w-[640px] text-[14.5px] text-slate">Your type decides who your character is. Your other results add small touches, and you choose the rest. It shows on your profile.</p>
      </Reveal>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        {/* Stage */}
        <div className="relative overflow-hidden rounded-3xl" style={{ background: g ? `radial-gradient(circle at 50% 35%, #fff, ${g.soft})` : 'rgb(var(--yb-canvas))' }}>
          {def && look ? (
            <>
              <div
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={e => { drag.current = { x: e.clientX, yaw }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId) }}
                onPointerMove={e => { if (drag.current) setYaw(drag.current.yaw + (e.clientX - drag.current.x) / 90) }}
                onPointerUp={() => { drag.current = null }}
                onPointerEnter={e => e.pointerType === 'mouse' && setPlay(true)}
                onPointerLeave={() => { setPlay(false); drag.current = null }}>
                <CharacterStage className="mx-auto aspect-[4/5] w-full max-w-[460px]" look={look} action={def.action} expression={me.expression} detail={detail} hovered={play} yaw={yaw} baseYaw={0.2} />
              </div>
              <div className="absolute left-4 top-4 flex items-center gap-2">
                <TypeIcon code={def.code} />
                <div><TypePill code={def.code} /><div className="mt-0.5 font-display text-[16px] font-bold" style={{ color: g!.deep }}>{def.name}</div></div>
              </div>
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                <Btn size="sm" variant="outline" onClick={() => setPlay(p => !p)}><Play className="h-4 w-4" /> {play ? 'Stop' : def.actionLabel}</Btn>
                <Btn size="sm" variant="ghost" onClick={() => setYaw(0)}>Face front</Btn>
              </div>
              <div className="pointer-events-none absolute right-4 top-4 text-[11.5px] font-semibold text-slate">Drag to turn</div>
            </>
          ) : (
            <div className="flex h-[420px] items-center justify-center p-6 text-center text-slate">Pick your type on the right if you know it, or <Link href="/assessment/quick" className="mx-1 font-semibold text-brand-600">take the 10-minute quick assessment</Link> to find it.</div>
          )}
        </div>

        {/* Controls */}
        <div className="space-y-4">
          {!me.typeFromTest && (
            <Panel title="Know your type? Pick it" sub="We’ll use it everywhere: your character, your coach and your matches. Not sure? The 10-minute quick assessment finds it.">
              <div className="grid grid-cols-4 gap-1.5">
                {ALL_TYPES.map(t => (
                  <button key={t} type="button" onClick={() => { setPickedType(t); setSaved(false) }}
                    className={clsx('flex flex-col items-center gap-1 rounded-xl p-1.5 text-[11.5px] font-bold ring-1 transition', type === t ? 'bg-white ring-2 ring-brand-500' : 'ring-line hover:bg-white')}>
                    <TypeIcon code={t} size="sm" />{t}
                  </button>
                ))}
              </div>
            </Panel>
          )}

          {def && <>
            <Panel title="Hat">
              <div className="flex flex-wrap gap-1.5">
                <Chip on={draft.hat === undefined} onClick={() => set({ hat: undefined, hatColor: undefined })}>{def.name}’s own</Chip>
                {HATS.map(h => <Chip key={h.id} on={draft.hat === h.id} onClick={() => set({ hat: h.id })}>{h.label}</Chip>)}
              </div>
              {look!.hat !== 'none' && <Swatches className="mt-3" colours={HAT_COLOURS} value={look!.hatColor} onPick={c => set({ hatColor: c })} label="Hat colour" />}
            </Panel>
            <Panel title="Skin"><Swatches colours={SKIN_TONES} value={look!.skin} onPick={c => set({ skin: c })} label="Skin colour" /></Panel>
            <Panel title="Hair colour"><Swatches colours={HAIR_COLOURS} value={look!.hair} onPick={c => set({ hair: c })} label="Hair colour" /></Panel>
            <Panel title="Clothes">
              <Swatches colours={CLOTHES_COLOURS} value={look!.top} onPick={c => set({ top: c })} label="Top colour" />
              <div className="mt-3 text-[12px] font-semibold text-slate">Trousers</div>
              <Swatches className="mt-1.5" colours={TROUSER_COLOURS} value={look!.bottom} onPick={c => set({ bottom: c })} label="Trouser colour" />
            </Panel>

            <Panel title="Personality layers" sub="These come from your results. They add detail, never change who your character is.">
              <Layer n="1" title={`Type: ${def.code} ${def.name}`} text={`Sets the face, hairstyle, outfit, signature prop and hover action (${def.actionLabel.toLowerCase()}).`} />
              {me.detailInfo ? (
                <Layer n="2" title={`Enneagram Type ${me.enneagram}: ${me.detailInfo.label}`} text={me.detailInfo.why}>
                  <label className="mt-1.5 inline-flex cursor-pointer items-center gap-2 text-[12px] font-semibold text-ink">
                    <input type="checkbox" className="accent-brand-600" checked={draft.showDetail !== false} onChange={e => set({ showDetail: e.target.checked })} /> Show it
                  </label>
                </Layer>
              ) : <Layer n="2" title="Enneagram" text="Finish the Enneagram part of the assessment to add a small accessory." muted />}
              {me.hasBigFive
                ? <Layer n="3" title="Big Five: how they move" text={expressionWords(me.expression).join(' · ')} />
                : <Layer n="3" title="Big Five" text="Finish the Big Five part to shape your character’s expression and movement." muted />}
            </Panel>

            <div className="flex flex-wrap gap-2">
              <Btn onClick={save}>{saved ? <><Check className="h-4 w-4" /> Saved</> : <><Save className="h-4 w-4" /> Save character</>}</Btn>
              <Btn variant="outline" onClick={() => set({ skin: undefined, hair: undefined, hat: undefined, hatColor: undefined, top: undefined, bottom: undefined })}><RotateCcw className="h-4 w-4" /> Reset to {def.name}</Btn>
              <Link href="/personalities"><Btn variant="ghost"><Sparkles className="h-4 w-4" /> See all 16</Btn></Link>
            </div>
          </>}
        </div>
      </div>
    </div>
  )
}

function Panel({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="font-display text-[14.5px] font-bold text-ink">{title}</div>
      {sub && <p className="mt-0.5 text-[12px] text-slate">{sub}</p>}
      <div className="mt-2.5">{children}</div>
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} className={clsx('rounded-full px-3 py-1 text-[12.5px] font-semibold ring-1 transition', on ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-ink ring-line hover:ring-brand-300')}>{children}</button>
}

function Swatches({ colours, value, onPick, label, className }: { colours: string[]; value: string; onPick: (c: string) => void; label: string; className?: string }) {
  return (
    <div className={clsx('flex flex-wrap gap-2', className)} role="radiogroup" aria-label={label}>
      {colours.map(c => {
        const on = c.toLowerCase() === value.toLowerCase()
        return <button key={c} type="button" role="radio" aria-checked={on} aria-label={`${label} ${c}`} onClick={() => onPick(c)}
          className={clsx('h-8 w-8 rounded-full ring-1 ring-black/10 transition hover:scale-110', on && 'ring-[3px] ring-brand-500 ring-offset-2')} style={{ background: c }} />
      })}
    </div>
  )
}

function Layer({ n, title, text, muted, children }: { n: string; title: string; text: string; muted?: boolean; children?: React.ReactNode }) {
  return (
    <div className={clsx('flex gap-2.5 border-t border-line py-2.5 first:border-0 first:pt-0', muted && 'opacity-60')}>
      <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11.5px] font-extrabold text-brand-700">{n}</span>
      <div><div className="text-[13px] font-bold text-ink">{title}</div><div className="text-[12px] text-slate">{text}</div>{children}</div>
    </div>
  )
}
