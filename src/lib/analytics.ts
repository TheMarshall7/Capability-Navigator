'use client'
// Anonymous product analytics: what people do in Youbility, never who they are.
//
// - No names, emails, user ids, typed text or anything else that identifies a person.
// - A random id per browser tab session only (forgotten when the tab closes), so events
//   from one visit can be grouped without following anyone across visits.
// - Optional coarse "segment" fields (16-type personality, Interest Code, People Style, country) so
//   patterns can be compared between groups, e.g. "which careers do INFJs save?".
// - People can switch it off in Settings; then nothing is sent.
// Pooled results (never individual events) feed the learning job and anonymous insights.

type Val = string | number | boolean | null | undefined
const OFF_KEY = 'yb-analytics'
const SEG_KEY = 'yb-segment'
let queue: { name: string; props: Record<string, Val>; at: string }[] = []
let timer: ReturnType<typeof setTimeout> | null = null

export const analyticsEnabled = () => {
  try { return typeof window !== 'undefined' && localStorage.getItem(OFF_KEY) !== 'off' } catch { return false }
}
export function setAnalyticsEnabled(on: boolean) {
  try { on ? localStorage.removeItem(OFF_KEY) : localStorage.setItem(OFF_KEY, 'off') } catch { /* ignore */ }
}

function sessionId() {
  try {
    let id = sessionStorage.getItem('yb-sid')
    if (!id) { id = Math.random().toString(36).slice(2, 12); sessionStorage.setItem('yb-sid', id) }
    return id
  } catch { return 'nosession' }
}

/** Coarse, non-identifying group labels added to every event (e.g. type: 'INFJ'). */
export function setAnalyticsSegment(seg: Record<string, string | undefined>) {
  try { sessionStorage.setItem(SEG_KEY, JSON.stringify(Object.fromEntries(Object.entries(seg).filter(([, v]) => v)))) } catch { /* ignore */ }
}
function segment(): Record<string, string> {
  try { return JSON.parse(sessionStorage.getItem(SEG_KEY) || '{}') } catch { return {} }
}

/** Only short labels and numbers pass: long or free text is dropped, never sent. */
function clean(props: Record<string, Val>) {
  const out: Record<string, Val> = {}
  for (const [k, v] of Object.entries(props).slice(0, 12)) {
    if (!/^[a-z][a-zA-Z0-9_]{0,30}$/.test(k)) continue
    if (typeof v === 'string') { if (v.length <= 60 && !/@|\d{6,}/.test(v)) out[k] = v }
    else if (typeof v === 'number' && Number.isFinite(v)) out[k] = Math.round(v * 100) / 100
    else if (typeof v === 'boolean' || v == null) out[k] = v
  }
  return out
}

function flush() {
  timer = null
  if (!queue.length) return
  const body = JSON.stringify({ sid: sessionId(), seg: segment(), events: queue.splice(0, 50) })
  try {
    if (navigator.sendBeacon) navigator.sendBeacon('/api/events', new Blob([body], { type: 'application/json' }))
    else fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {})
  } catch { /* ignore */ }
}

/** Record that something happened. Safe to call anywhere; does nothing when switched off. */
export function trackEvent(name: string, props: Record<string, Val> = {}) {
  if (!analyticsEnabled() || !/^[a-z][a-z0-9_]{1,40}$/.test(name)) return
  queue.push({ name, props: clean(props), at: new Date().toISOString() })
  if (queue.length >= 20) flush()
  else if (!timer) timer = setTimeout(flush, 4000)
}

if (typeof window !== 'undefined') window.addEventListener('pagehide', () => flush())
