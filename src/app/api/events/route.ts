import { NextRequest, NextResponse } from 'next/server'
import { adminClient } from '@/lib/supabase-admin'
import { rateLimit } from '@/lib/rate-limit'

/**
 * Anonymous usage events (see lib/analytics.ts). Stores event name, short props, coarse
 * segment labels, a per-tab session id and the country from the hosting edge, never a user
 * id, IP address or free text. Written with the service role into public.events (migration
 * 011); does nothing when that isn't set up.
 */
const ok = (v: unknown) => v == null || typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && v.length <= 60)

export async function POST(req: NextRequest) {
  const admin = adminClient()
  if (!admin) return new NextResponse(null, { status: 204 })
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!rateLimit(`events:${ip}`, 120, 60_000).allowed) return new NextResponse(null, { status: 429 })
  let body: { sid?: string; seg?: Record<string, unknown>; events?: { name?: string; props?: Record<string, unknown>; at?: string }[] }
  try { body = await req.json() } catch { return new NextResponse(null, { status: 400 }) }
  const sid = typeof body.sid === 'string' ? body.sid.slice(0, 16) : null
  const seg = Object.fromEntries(Object.entries(body.seg ?? {}).filter(([k, v]) => /^[a-z]{1,12}$/.test(k) && typeof v === 'string' && v.length <= 12).slice(0, 6))
  const country = req.headers.get('x-vercel-ip-country') || null
  const rows = (body.events ?? []).slice(0, 50).filter(e => typeof e.name === 'string' && /^[a-z][a-z0-9_]{1,40}$/.test(e.name)).map(e => ({
    name: e.name!,
    props: Object.fromEntries(Object.entries(e.props ?? {}).filter(([k, v]) => /^[a-z][a-zA-Z0-9_]{0,30}$/.test(k) && ok(v)).slice(0, 12)),
    segment: seg,
    session: sid,
    country,
    created_at: typeof e.at === 'string' && !Number.isNaN(Date.parse(e.at)) ? e.at : new Date().toISOString(),
  }))
  if (rows.length) await admin.from('events').insert(rows)
  return new NextResponse(null, { status: 204 })
}
