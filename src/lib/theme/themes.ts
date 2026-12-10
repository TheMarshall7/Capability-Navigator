// Site-wide colour themes. Every brand colour in the app reads from a CSS variable
// (`--yb-*`, as "r g b" channels), so switching theme re-colours the whole site, logo included.
// The presets mirror the Youbility logo colour pack; "custom" builds a palette from any colour.

export const THEME_KEYS = [
  '50', '100', '200', '300', '400', '500', '600', '700', '800', '900',
  'cyan', 'cyan-light', 'glow', 'bright', 'sky', 'sky-light',
  'ink', 'ink-2', 'deep',
  'slate', 'slate-700', 'slate-400', 'slate-300', 'slate-50',
  'line', 'line-2', 'canvas', 'bg', 'surface',
  'fig', 'fig-2',
] as const
export type ThemeKey = (typeof THEME_KEYS)[number]
export type Palette = Record<ThemeKey, string> // hex values

export interface ThemePreset {
  id: string
  name: string
  /** Main brand colour (buttons, links). Darkened automatically if white text would be hard to read on it. */
  primary: string
  /** Glow / highlight colour (the light corner of the logo tile, gradients). */
  accent: string
  /** Colour of the person figure in the logo. Defaults to white. */
  figure?: string
  /** Rainbow-style themes get a multi-colour logo and gradients. */
  rainbow?: boolean
}

export const DEFAULT_THEME = 'electric-blue'

// The original Youbility palette, kept exactly so the default theme looks unchanged.
const ELECTRIC_BLUE: Palette = {
  '50': '#EAF3FF', '100': '#D4E8FF', '200': '#A9D2FF', '300': '#74B6FE', '400': '#3A98FC',
  '500': '#1A7CFA', '600': '#0061F9', '700': '#0050D6', '800': '#0042AD', '900': '#00358A',
  cyan: '#05C8FE', 'cyan-light': '#E0F8FF', glow: '#05DCFE', bright: '#0A9BFA', sky: '#0A8FE8', 'sky-light': '#E3F4FE',
  ink: '#0A2257', 'ink-2': '#072D6E', deep: '#0B1733',
  slate: '#5B6B85', 'slate-700': '#3F4F6B', 'slate-400': '#8A98B0', 'slate-300': '#B6C2D6', 'slate-50': '#F4F7FB',
  line: '#DCE6F5', 'line-2': '#D3E0F5', canvas: '#F3F8FE', bg: '#EEF5FE', surface: '#F5F8FD',
  fig: '#FFFFFF', 'fig-2': '#D6EAFD',
}

export const THEMES: ThemePreset[] = [
  { id: 'electric-blue', name: 'Electric Blue', primary: '#0061F9', accent: '#05DCFE' },
  { id: 'classic-blue', name: 'Classic Blue', primary: '#0A2FB8', accent: '#3D7BFF' },
  { id: 'indigo', name: 'Indigo', primary: '#3B1FD6', accent: '#7C8CFF' },
  { id: 'violet', name: 'Violet', primary: '#6A1FD0', accent: '#B07CFF' },
  { id: 'purple', name: 'Purple', primary: '#8E2BC9', accent: '#D27CFF' },
  { id: 'magenta', name: 'Magenta', primary: '#C2007A', accent: '#FF4FC3' },
  { id: 'pink-coral', name: 'Pink Coral', primary: '#E8466A', accent: '#FF9A8A' },
  { id: 'red', name: 'Red', primary: '#D9142C', accent: '#FF6B5B' },
  { id: 'orange', name: 'Orange', primary: '#E85A00', accent: '#FFB347' },
  { id: 'amber', name: 'Amber', primary: '#E89A00', accent: '#FFD84D' },
  { id: 'lime', name: 'Lime', primary: '#3DA600', accent: '#B6F03C' },
  { id: 'emerald', name: 'Emerald', primary: '#00875A', accent: '#3DE0A0' },
  { id: 'teal', name: 'Teal', primary: '#008C8C', accent: '#19E6E6', figure: '#EAFBFB' },
  { id: 'cyan', name: 'Cyan', primary: '#0098B8', accent: '#3DF0FF' },
  { id: 'bronze', name: 'Bronze', primary: '#8F4A1C', accent: '#E8A86A', figure: '#F6E3CF' },
  { id: 'graphite', name: 'Graphite', primary: '#2B2F38', accent: '#7D8696' },
  { id: 'silver', name: 'Silver', primary: '#5E6880', accent: '#B4BCCC' },
  { id: 'navy-gold', name: 'Navy & Gold', primary: '#0B2A6E', accent: '#2F5BC4', figure: '#FFC81E' },
  { id: 'ivory-navy', name: 'Ivory & Navy', primary: '#0C3278', accent: '#7FA2E0', figure: '#F4ECD6' },
  { id: 'rainbow', name: 'Rainbow', primary: '#6A2FE8', accent: '#FF4FA3', rainbow: true },
]

export const themeById = (id?: string | null) => THEMES.find(t => t.id === id)

// ── colour maths ────────────────────────────────────────────────────────────
type RGB = [number, number, number]
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))

export function hexToRgb(hex: string): RGB {
  let h = hex.replace('#', '').trim()
  if (h.length === 3) h = h.split('').map(c => c + c).join('')
  const n = parseInt(h.slice(0, 6), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const rgbToHex = ([r, g, b]: RGB) => '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase()
const mix = (a: string, b: string, t: number) => {
  const A = hexToRgb(a), B = hexToRgb(b)
  return rgbToHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t])
}

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}
function hsl(h: number, s: number, l: number): string {
  s = clamp(s); l = clamp(l)
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return rgbToHex([f(0) * 255, f(8) * 255, f(4) * 255])
}

function luminance(hex: string) {
  const c = hexToRgb(hex).map(v => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

/** Darken until white text on it passes WCAG AA (4.5:1). */
function readableOnWhite(hex: string) {
  let c = hex
  for (let i = 0; i < 20 && contrast(c, '#FFFFFF') < 4.5; i++) c = mix(c, '#000000', 0.08)
  return c
}

/** Build a full palette from a preset (or a custom primary colour). */
export function buildPalette(t: Pick<ThemePreset, 'primary' | 'accent' | 'figure' | 'id'>): Palette {
  if (t.id === DEFAULT_THEME) return ELECTRIC_BLUE
  const p = readableOnWhite(t.primary)
  const accent = t.accent
  const [h, s] = rgbToHsl(hexToRgb(p))
  const ns = Math.min(s, 0.55) // tint strength for neutrals
  const fig = t.figure ?? '#FFFFFF'
  const sky = readableOnWhite(mix(p, accent, 0.35))
  return {
    '50': mix(p, '#FFFFFF', 0.92), '100': mix(p, '#FFFFFF', 0.84), '200': mix(p, '#FFFFFF', 0.67),
    '300': mix(p, '#FFFFFF', 0.48), '400': mix(p, '#FFFFFF', 0.26), '500': mix(p, '#FFFFFF', 0.12),
    '600': p, '700': mix(p, '#000000', 0.16), '800': mix(p, '#000000', 0.32), '900': mix(p, '#000000', 0.45),
    cyan: accent, 'cyan-light': mix(accent, '#FFFFFF', 0.88), glow: mix(accent, '#FFFFFF', 0.12),
    bright: mix(p, accent, 0.55), sky, 'sky-light': mix(sky, '#FFFFFF', 0.9),
    ink: hsl(h, Math.min(s, 0.72), 0.17), 'ink-2': hsl(h, Math.min(s, 0.8), 0.22), deep: hsl(h, Math.min(s, 0.6), 0.11),
    slate: hsl(h, Math.min(s, 0.16), 0.44), 'slate-700': hsl(h, Math.min(s, 0.2), 0.33),
    'slate-400': hsl(h, Math.min(s, 0.15), 0.62), 'slate-300': hsl(h, Math.min(s, 0.24), 0.78), 'slate-50': hsl(h, ns * 0.6, 0.97),
    line: hsl(h, ns, 0.91), 'line-2': hsl(h, ns, 0.89), canvas: hsl(h, ns * 1.4, 0.975), bg: hsl(h, ns * 1.4, 0.955), surface: hsl(h, ns, 0.975),
    fig, 'fig-2': mix(fig, p, 0.14),
  }
}

export const channels = (hex: string) => hexToRgb(hex).join(' ')

/** CSS declarations (`--yb-600: 0 97 249; …`) for a palette. */
export function paletteCss(p: Palette) {
  return THEME_KEYS.map(k => `--yb-${k}:${channels(p[k])}`).join(';')
}

/** Every preset as `[data-theme="id"]{…}` rules, rendered once into the page head. */
export function allThemesCss() {
  return THEMES.map(t => {
    const sel = t.id === DEFAULT_THEME ? `:root,[data-theme="${t.id}"]` : `[data-theme="${t.id}"]`
    return `${sel}{${paletteCss(buildPalette(t))}}`
  }).join('\n')
}

export const isHex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)

/** A saved theme value: a preset id, or "custom:#RRGGBB". */
export function resolveTheme(value?: string | null): { preset?: ThemePreset; custom?: string } {
  if (value?.startsWith('custom:') && isHex(value.slice(7))) return { custom: value.slice(7) }
  return { preset: themeById(value) ?? themeById(DEFAULT_THEME)! }
}

export function customPreset(hex: string): ThemePreset {
  const [h, s, l] = rgbToHsl(hexToRgb(hex))
  return { id: 'custom', name: 'Your colour', primary: hex, accent: hsl(h + 25, Math.max(s, 0.6), Math.max(l, 0.62)) }
}

export const THEME_STORAGE_KEY = 'yb-theme'
export const THEME_VARS_KEY = 'yb-theme-vars'

/** Runs in <head> before first paint (see layout.tsx). Keep it tiny and dependency-free. */
export const THEME_BOOTSTRAP = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}')||'${DEFAULT_THEME}';var d=document.documentElement;if(t.indexOf('custom:')===0){d.setAttribute('data-theme','custom');var v=localStorage.getItem('${THEME_VARS_KEY}');if(v)d.style.cssText+=v}else d.setAttribute('data-theme',t)}catch(e){}})()`
