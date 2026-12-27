import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { promises as fs } from 'fs'
import path from 'path'
import { getSupabaseUrl } from '@/lib/supabase-env'
import { sendEmail } from '@/lib/email'
import { reportError } from '@/lib/report-error'
import { resultsEmail } from '@/lib/results-email'
import { rateLimit } from '@/lib/rate-limit'

/**
 * Saves the name and email someone leaves after the quick start. No sign-in needed.
 * Stores only what they typed plus their top career titles (no answers). Uses the service role
 * server-side (never in client code). In local development with no service key it falls back to
 * a git-ignored file; if nothing can store it, it says so instead of pretending.
 */
const hits = new Map<string, { n: number; t: number }>()
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max) : '')
const strs = (v: unknown, n: number, max: number) => (Array.isArray(v) ? v.slice(0, n).map(x => clean(x, max)).filter(Boolean) : [])

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  const h = hits.get(ip)
  const now = Date.now()
  if (h && now - h.t < 3600_000 && h.n >= 8) return NextResponse.json({ error: 'Too many tries. Please try again later.' }, { status: 429 })
  hits.set(ip, h && now - h.t < 3600_000 ? { n: h.n + 1, t: h.t } : { n: 1, t: now })

  const body = await req.json().catch(() => ({}))
  if (body.website) return NextResponse.json({ ok: true }) // honeypot: silently ignore bots
  const name = clean(body.name, 80)
  const email = clean(body.email, 120).toLowerCase()
  const role = clean(body.currentRole, 100)
  if (!name) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  if (body.consent !== true) return NextResponse.json({ error: 'Please tick the box to say we can keep your details.' }, { status: 400 })

  const row = { name, email, job_title: role || null, consent: true, top_careers: strs(body.topCareers, 5, 80), style: strs(body.style, 6, 40) }

  // Their results by email, once saved. At most two a day to any address, so the form can't be used to pester someone.
  const saved = async () => {
    const msg = resultsEmail({ name, careers: row.top_careers, type: clean(body.type, 4), appUrl: process.env.NEXT_PUBLIC_APP_URL || '' })
    const emailed = !!msg && rateLimit(`results-email:${email}`, 2, 86_400_000).allowed && await sendEmail({ to: email, ...msg })
    return NextResponse.json({ ok: true, emailed })
  }

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (key) {
    const admin = createClient(getSupabaseUrl(), key, { auth: { persistSession: false } })
    const { error } = await admin.from('quick_start_leads').upsert(row, { onConflict: 'email' })
    if (!error) return saved()
    console.error('quick-start save failed:', error.message)
    await reportError('saving quick results')
  }
  if (process.env.NODE_ENV !== 'production') {
    try {
      const file = path.join(process.cwd(), '.quick-start-leads.json')
      const cur = JSON.parse(await fs.readFile(file, 'utf8').catch(() => '[]')) as typeof row[]
      await fs.writeFile(file, JSON.stringify([...cur.filter(x => x.email !== email), { ...row, at: new Date().toISOString() }], null, 2))
      return saved()
    } catch { /* fall through */ }
  }
  return NextResponse.json({ error: 'We couldn’t save your details just now. Your results are still on this page.' }, { status: 503 })
}
