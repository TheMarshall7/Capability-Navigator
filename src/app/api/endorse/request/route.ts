import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'node:crypto'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'

/** Create a private link asking someone to confirm one of your capabilities. */
export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  const rl = rateLimit(`endorse-req:${user.id}`, 30, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: 'Too many requests this hour.' }, { status: 429 })

  let body: { capability?: string; message?: string }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  const capability = String(body.capability || '').trim().slice(0, 120)
  if (capability.length < 2) return NextResponse.json({ error: 'Choose a capability.' }, { status: 400 })

  const { data: u } = await supabase.from('users').select('name').eq('id', user.id).maybeSingle()
  const token = randomBytes(18).toString('hex')
  const { error } = await supabase.from('endorsement_requests').insert({
    token, user_id: user.id, capability,
    requester_name: (u?.name || user.email?.split('@')[0] || '').slice(0, 80),
    message: String(body.message || '').slice(0, 500),
  })
  if (error) {
    const missing = error.code === '42P01' || error.code === 'PGRST205'
    return NextResponse.json({ error: missing ? 'Endorsements need database migration 008 to be applied.' : 'Could not create the link.' }, { status: missing ? 503 : 500 })
  }
  const origin = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin
  return NextResponse.json({ url: `${origin}/endorse/${token}` })
}
