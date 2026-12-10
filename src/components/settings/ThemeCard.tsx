'use client'
// Colour theme picker: every swatch is the real Youbility logo drawn in that theme,
// so people can match the site to the logo colour they like. Saved to their profile.
import { useEffect, useState } from 'react'
import { Check, Palette, Pipette } from 'lucide-react'
import { clsx } from 'clsx'
import { LogoMark, Wordmark } from '@/components/brand/Logo'
import { THEMES, buildPalette, customPreset, isHex, paletteCss, resolveTheme } from '@/lib/theme/themes'
import { useTheme } from '@/lib/theme/use-theme'
import { celebrate } from '@/components/motion/celebrate'

/** Inline CSS variables for a custom colour, so a preview can show it before it's chosen. */
function customVars(hex: string): React.CSSProperties {
  return Object.fromEntries(paletteCss(buildPalette(customPreset(hex))).split(';').map(d => d.split(':'))) as React.CSSProperties
}

export function ThemeCard({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme()
  const { custom } = resolveTheme(theme)
  const [pick, setPick] = useState(custom ?? '#0061F9')
  const [saved, setSaved] = useState(false)
  useEffect(() => { if (custom) setPick(custom) }, [custom])

  const choose = async (value: string, el?: Element | null) => {
    await setTheme(value)
    celebrate(el, 18)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1800)
  }
  const current = THEMES.find(t => t.id === theme)

  return (
    <div className="card mb-5 p-6" data-tour="theme">
      <div className="mb-1 flex items-center gap-2 font-semibold">
        <Palette className="h-5 w-5 text-brand-600" /> Your colours
        <span className={clsx('ml-auto text-[12px] font-semibold text-brand-600 transition-opacity', saved ? 'opacity-100' : 'opacity-0')} aria-live="polite">Saved to your profile ✓</span>
      </div>
      <p className="mb-5 text-[13px] text-slate">
        Pick the logo colour that feels like you and the whole of Youbility changes to match. It follows you to any device you sign in on.
      </p>

      {/* live preview in the current theme */}
      {!compact && (
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white/70 p-4">
          <span className="inline-flex items-center gap-2.5"><LogoMark size={40} /><Wordmark size={26} /></span>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-[12px] font-semibold text-brand-700">Badge</span>
            <span className="rounded-xl bg-brand-600 px-3.5 py-2 text-[13px] font-semibold text-white shadow-lift">Button</span>
            <span className="h-9 w-20 rounded-xl bg-brand-gradient" />
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5 md:grid-cols-7" role="radiogroup" aria-label="Colour theme">
        {THEMES.map(t => {
          const on = theme === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              data-theme={t.id}
              onClick={e => choose(t.id, e.currentTarget)}
              className={clsx(
                'group relative flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border bg-white px-1 pb-2 pt-3 transition-all hover:-translate-y-0.5 hover:shadow-lift',
                on ? 'border-brand-600 ring-2 ring-brand-600/30' : 'border-line',
              )}
            >
              <LogoMark size={40} className="transition-transform group-hover:scale-110 group-hover:-rotate-3" />
              <span className="text-center text-[11px] font-semibold leading-tight text-ink">{t.name}</span>
              {on && <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-brand-600 text-white"><Check className="h-3 w-3" strokeWidth={3} /></span>}
            </button>
          )
        })}
      </div>

      {/* custom colour, e.g. to match a brand */}
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-line p-3" style={customVars(pick)}>
        <Pipette className="h-5 w-5 text-brand-600" />
        <div className="min-w-[160px] flex-1">
          <div className="text-[13.5px] font-medium">Or use any colour</div>
          <div className="text-[12px] text-slate">We build a full, readable palette from it.</div>
        </div>
        <LogoMark size={32} />
        <input
          type="color"
          aria-label="Choose your own colour"
          value={pick}
          onChange={e => setPick(e.target.value.toUpperCase())}
          className="h-9 w-12 cursor-pointer rounded-lg border border-line bg-white p-0.5"
        />
        <button
          type="button"
          disabled={!isHex(pick) || custom === pick}
          onClick={e => choose(`custom:${pick}`, e.currentTarget)}
          className="cursor-pointer rounded-xl bg-brand-600 px-3.5 py-2 text-[13px] font-semibold text-white disabled:cursor-default disabled:opacity-50"
        >
          {custom === pick ? 'In use' : 'Use this'}
        </button>
      </div>
      {current && compact && <p className="mt-3 text-[12px] text-slate">Current: {current.name}</p>}
    </div>
  )
}
