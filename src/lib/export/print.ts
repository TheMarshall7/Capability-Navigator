'use client'

/** Escape user/AI text for safe insertion into generated HTML. */
export function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function paragraphs(text: string | undefined | null): string {
  return String(text ?? '')
    .split(/\n{2,}/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => `<p>${esc(p).replace(/\n/g, '<br/>')}</p>`)
    .join('')
}

/**
 * Render a full HTML document into a hidden iframe and open the browser's print dialog,
 * where the user picks "Save as PDF". Keeps text selectable and ATS-readable (no canvas images).
 */
export function printDocument(html: string, title: string) {
  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
  document.body.appendChild(iframe)
  const doc = iframe.contentDocument
  const win = iframe.contentWindow
  if (!doc || !win) {
    iframe.remove()
    return
  }
  doc.open()
  doc.write(html)
  doc.close()
  doc.title = title

  const go = () => {
    const prevTitle = document.title
    // Browsers use the top document title as the default PDF filename.
    document.title = title
    win.focus()
    win.print()
    setTimeout(() => {
      document.title = prevTitle
      iframe.remove()
    }, 1000)
  }
  // Wait for web fonts inside the iframe so the PDF uses them.
  const fonts = (doc as Document & { fonts?: FontFaceSet }).fonts
  if (fonts?.ready) fonts.ready.then(() => setTimeout(go, 150)).catch(go)
  else setTimeout(go, 400)
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function safeFilename(s: string) {
  return (s || 'document').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'document'
}

export const FONT_LINK =
  '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Nunito:wght@900&family=Plus+Jakarta+Sans:wght@600;700;800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&display=swap" rel="stylesheet">'

/** Youbility mark as inline SVG for exported documents. */
export const LOGO_MARK_SVG = (size = 30) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none"><defs><linearGradient id="ybb" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse"><stop stop-color="#0A63F2"/><stop offset=".55" stop-color="#0074F7"/><stop offset="1" stop-color="#0050F4"/></linearGradient><radialGradient id="ybc" cx="92" cy="6" r="62" gradientUnits="userSpaceOnUse"><stop stop-color="#05DCFE"/><stop offset="1" stop-color="#05DCFE" stop-opacity="0"/></radialGradient><radialGradient id="ybs" cx="6" cy="96" r="46" gradientUnits="userSpaceOnUse"><stop stop-color="#04B4FE" stop-opacity=".95"/><stop offset="1" stop-color="#04B4FE" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" rx="27" fill="url(#ybb)"/><rect width="100" height="100" rx="27" fill="url(#ybc)"/><rect width="100" height="100" rx="27" fill="url(#ybs)"/><path d="M22.5 33.5 L49.5 60.5" stroke="#CFE6FD" stroke-width="20.5" stroke-linecap="round"/><path d="M77.5 33.5 L55.5 55.5 Q50 61 50 69 V76" stroke="#fff" stroke-width="20.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="25" r="10.3" fill="#fff"/></svg>`

export const WORDMARK_HTML = (light = false) =>
  `<span style="font-family:'Nunito',sans-serif;font-weight:900;letter-spacing:-0.02em"><span style="color:${light ? '#fff' : '#072D6E'}">You</span><span style="color:${light ? '#7CC6FF' : '#0A7CF8'}">bility</span></span>`
