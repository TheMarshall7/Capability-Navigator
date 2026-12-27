// Draws the shareable result card (1080×1350, the usual social portrait) on a canvas, in the
// person's colour theme. No name, email or scores: only type, character, careers and UK pay.
import { referencePayFor, isThin, PAY_SOURCE } from '@/lib/assessment/career-pay'
import { CHARACTERS, isTypeCode } from '@/lib/personality/characters'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

const W = 1080
const H = 1350

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
const theme = (key: string, fallback: string) => {
  const v = css(`--yb-${key}`)
  return v ? `rgb(${v.split(/\s+/).join(',')})` : fallback
}

/** "£38,000" typical UK pay, flagged when the official figure is only a rough guide. */
export function cardPay(title: string) {
  const p = referencePayFor(title)
  if (!p) return null
  const amount = `£${(Math.round(p.median / 500) * 500).toLocaleString('en-GB')}`
  return `${amount} typical UK pay${p.proxy || isThin(p) ? ' (rough guide)' : ''}`
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text
  let t = text
  while (t && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1)
  return `${t.trimEnd()}…`
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, maxLines: number) {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const next = lines.length ? `${lines[lines.length - 1]} ${word}` : word
    if (lines.length && ctx.measureText(next).width <= max) lines[lines.length - 1] = next
    else lines.push(word)
  }
  if (lines.length > maxLines) lines.splice(maxLines - 1, lines.length, lines.slice(maxLines - 1).join(' '))
  return lines.map(l => fit(ctx, l, max))
}

/** The character without the empty space around it, so it can sit right beside the text. */
function cutOut(src: HTMLCanvasElement) {
  const copy = document.createElement('canvas')
  copy.width = src.width
  copy.height = src.height
  const c = copy.getContext('2d', { willReadFrequently: true })!
  c.drawImage(src, 0, 0)
  const { data } = c.getImageData(0, 0, copy.width, copy.height)
  let left = copy.width, right = -1, top = copy.height, bottom = -1
  for (let y = 0; y < copy.height; y++) {
    for (let x = 0; x < copy.width; x++) {
      if (data[(y * copy.width + x) * 4 + 3] < 60) continue // skip the soft floor shadow
      if (x < left) left = x
      if (x > right) right = x
      if (y < top) top = y
      if (y > bottom) bottom = y
    }
  }
  return right < 0 ? null : { image: copy, x: left, y: top, w: right - left + 1, h: bottom - top + 1 }
}

export async function drawShareCard(opts: { type?: string | null; careers: string[]; character?: HTMLCanvasElement | null; site?: string }) {
  await document.fonts?.ready
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const family = css('--font-display') || 'system-ui, sans-serif'
  const setFont = (weight: number, size: number, spacing = 0) => {
    ctx.font = `${weight} ${size}px ${family}`
    // not every browser supports letter spacing on a canvas; without it the card still reads well
    ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${spacing}px`
  }
  const text = (value: string, x: number, y: number, weight: number, size: number, colour: string, spacing = 0) => {
    setFont(weight, size, spacing)
    ctx.fillStyle = colour
    ctx.fillText(value, x, y)
  }

  const M = 80
  const white = '#FFFFFF'
  const soft = 'rgba(255,255,255,0.76)'
  const quiet = 'rgba(255,255,255,0.55)'

  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, theme('deep', '#0B1733'))
  bg.addColorStop(1, theme('700', '#0050D6'))
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  const def = PERSONALITY_TYPES_ENABLED && isTypeCode(opts.type) ? CHARACTERS[opts.type] : null
  const figure = def && opts.character ? cutOut(opts.character) : null

  if (figure) { // a soft pool of light behind the character, no frame
    const glow = ctx.createRadialGradient(820, 440, 0, 820, 440, 440)
    glow.addColorStop(0, 'rgba(255,255,255,0.20)')
    glow.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, W, H)
  }

  ctx.textBaseline = 'alphabetic'
  text('Youbility', M, 112, 800, 38, white, -0.5)

  const column = figure ? 520 : W - M * 2
  if (def) {
    text(`I’m ${/^[AEIO]/.test(def.code) ? 'an' : 'a'}`, M, 282, 500, 44, soft)
    setFont(800, 170, -6)
    const size = Math.min(170, Math.floor((170 * column) / ctx.measureText(def.code).width))
    text(def.code, M - 6, 430, 800, size, white, -6)
    text(`The ${def.name}`, M, 502, 700, 46, white, -0.5)
    setFont(500, 31)
    wrap(ctx, def.tagline, column - 30, 3).forEach((line, i) => text(line, M, 570 + i * 46, 500, 31, soft))
  } else {
    setFont(800, 104, -3)
    wrap(ctx, 'What I could do next', column, 3).forEach((line, i) => text(line, M, 330 + i * 116, 800, 104, white, -3))
  }

  if (figure) {
    const scale = Math.min(620 / figure.h, 400 / figure.w)
    const w = figure.w * scale
    const h = figure.h * scale
    ctx.drawImage(figure.image, figure.x, figure.y, figure.w, figure.h, 820 - w / 2, 750 - h, w, h)
  }

  text('CAREERS WORTH A CLOSER LOOK', M, 826, 700, 24, quiet, 3)
  opts.careers.slice(0, 3).forEach((title, i) => {
    const y = 912 + i * 124
    if (i) { ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(M, y - 68, W - M * 2, 2) }
    setFont(700, 46, -0.5)
    text(fit(ctx, title, W - M * 2), M, y, 700, 46, white, -0.5)
    text(cardPay(title) ?? 'No official pay figure yet', M, y + 40, 500, 28, soft)
  })

  setFont(700, 32)
  text(fit(ctx, `Find yours in about 10 minutes${opts.site ? ` · ${opts.site}` : ''}`, W - M * 2), M, H - 82, 700, 32, white)
  text(`Pay: ONS ASHE ${PAY_SOURCE.edition}. A self-assessment, not a validated psychometric test.`, M, H - 42, 500, 20, quiet)
  return canvas
}
