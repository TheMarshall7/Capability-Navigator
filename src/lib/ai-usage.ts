import 'server-only'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Lightweight counter of every Gemini call (no extra AI calls, no content stored).
 * Aggregated per day and model. Persisted to .ai-usage.json when the filesystem
 * is writable (local / self-hosted); on serverless hosts it is in-memory only.
 */
export type UsageBucket = { calls: number; failed: number; inTokens: number; outTokens: number }
export type UsageStore = { days: Record<string, Record<string, UsageBucket>> }

const FILE = path.join(process.cwd(), '.ai-usage.json')
const KEEP_DAYS = 31
let store: UsageStore | null = null

function load(): UsageStore {
  if (store) return store
  store = { days: {} }
  try {
    const parsed = JSON.parse(fs.readFileSync(FILE, 'utf8')) as UsageStore
    if (parsed && typeof parsed.days === 'object') store = parsed
  } catch { /* first run or read-only: start empty */ }
  return store
}

function persist(s: UsageStore) {
  if (process.env.VERCEL) return
  try { fs.writeFileSync(FILE, JSON.stringify(s)) } catch { /* read-only filesystem */ }
}

const dayKey = (d = new Date()) => d.toISOString().slice(0, 10)

export function recordAiCall(model: string, ok: boolean, inTokens = 0, outTokens = 0) {
  const s = load()
  const day = (s.days[dayKey()] ??= {})
  const b = (day[model] ??= { calls: 0, failed: 0, inTokens: 0, outTokens: 0 })
  b.calls++
  if (!ok) b.failed++
  b.inTokens += inTokens
  b.outTokens += outTokens
  const keys = Object.keys(s.days).sort()
  for (const k of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete s.days[k]
  persist(s)
}

export function getAiUsage(): UsageStore {
  return load()
}
