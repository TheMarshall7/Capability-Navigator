'use client'
// Applies and saves the person's colour theme. The choice is stored on their profile
// (the `prefs` record in user_items, which follows them across devices) and cached in this
// browser so the page paints in their colours straight away.
import { useCallback, useEffect, useState } from 'react'
import { useItems } from '@/lib/use-items'
import { DEFAULT_THEME, THEME_STORAGE_KEY as KEY, THEME_VARS_KEY as VARS_KEY, buildPalette, customPreset, paletteCss, resolveTheme } from './themes'

const EVENT = 'yb-theme-change'

export function readLocalTheme(): string {
  try {
    return localStorage.getItem(KEY) || DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

/** Switch the page to a theme value (preset id or "custom:#RRGGBB") and cache it locally. */
export function applyTheme(value: string, { animate = true } = {}) {
  const root = document.documentElement
  const { preset, custom } = resolveTheme(value)
  if (animate) {
    root.classList.add('yb-theme-switching')
    window.setTimeout(() => root.classList.remove('yb-theme-switching'), 600)
  }
  // clear any previous custom variables
  for (const prop of Array.from(root.style)) if (prop.startsWith('--yb-')) root.style.removeProperty(prop)
  try {
    if (custom) {
      const css = paletteCss(buildPalette(customPreset(custom)))
      root.setAttribute('data-theme', 'custom')
      root.style.cssText += css
      localStorage.setItem(VARS_KEY, css)
    } else {
      root.setAttribute('data-theme', preset!.id)
      localStorage.removeItem(VARS_KEY)
    }
    localStorage.setItem(KEY, custom ? `custom:${custom}` : preset!.id)
  } catch {
    /* storage blocked: the theme still applies for this visit */
  }
  const meta = document.querySelector('meta[name="theme-color"]')
  const deep = getComputedStyle(root).getPropertyValue('--yb-deep').trim()
  if (meta && deep) meta.setAttribute('content', `rgb(${deep.split(' ').join(',')})`)
  window.dispatchEvent(new CustomEvent(EVENT, { detail: value }))
}

type Prefs = { emailNudges?: boolean; country?: string; theme?: string }

/** Current theme + a setter that applies it and saves it to the person's profile. */
export function useTheme() {
  const prefs = useItems<Prefs>('prefs')
  const [theme, setThemeState] = useState<string>(DEFAULT_THEME)

  useEffect(() => {
    setThemeState(readLocalTheme())
    const on = (e: Event) => setThemeState((e as CustomEvent<string>).detail)
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])

  const setTheme = useCallback(
    async (value: string) => {
      applyTheme(value)
      const rec = prefs.items[0]
      if (rec) await prefs.update(rec.id, { ...rec.data, theme: value })
      else await prefs.add({ emailNudges: true, theme: value })
    },
    [prefs],
  )

  return { theme, setTheme, saving: prefs.loading }
}

/** Mounted once in the layout: when the profile's saved theme differs from this browser's, the profile wins. */
export function ThemeSync() {
  const prefs = useItems<Prefs>('prefs')
  const saved = prefs.items[0]?.data.theme
  useEffect(() => {
    if (prefs.loading || !saved) return
    if (saved !== readLocalTheme()) applyTheme(saved, { animate: false })
  }, [prefs.loading, saved])
  return null
}
