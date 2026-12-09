// Pure helpers shared by the editor (browser) and the public page (server). No 'use client' here on purpose.
export const THEME_KEYS = ['blue', 'sky', 'navy', 'emerald', 'violet', 'sunset', 'charcoal'] as const
export type PortfolioTheme = (typeof THEME_KEYS)[number]
/** Only http(s) and mailto links are ever rendered, so a saved page can't carry a script link. */
export function safeUrl(u?: string): string | null {
  if (!u) return null
  const t = u.trim()
  if (/^(https?:\/\/|mailto:)/i.test(t)) return t
  if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(t)) return `https://${t}`
  return null
}
export const safeImage = (u?: string) => (u && /^data:image\/(jpeg|png|webp);base64,/.test(u) ? u : undefined)

/** Shrinks a chosen picture in the browser so it is small enough to store with the page (about 60 to 200 KB). */
export async function compressImage(file: File, maxSide: number, quality = 0.78): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error('Please choose a JPG, PNG or WebP picture.')
  if (file.size > 12 * 1024 * 1024) throw new Error('That picture is over 12 MB. Please choose a smaller one.')
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const w = Math.max(1, Math.round(bitmap.width * scale)), h = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h)
  ctx.drawImage(bitmap, 0, 0, w, h)
  let q = quality
  let out = canvas.toDataURL('image/jpeg', q)
  while (out.length > 260_000 && q > 0.45) { q -= 0.08; out = canvas.toDataURL('image/jpeg', q) }
  return out
}

