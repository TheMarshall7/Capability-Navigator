import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from '@/lib/rate-limit'
import { adminClient } from '@/lib/supabase-admin'

const RELATIONSHIPS = ['Manager', 'Colleague', 'Direct report', 'Client or customer', 'Teacher or mentor', 'Other']

async function findRequest(token: string) {
  const admin = adminClient()
  if (!admin || !/^[a-f0-9]{24,64}$/.test(token)) return { admin, request: null }
  const { data } = await admin.from('endorsement_requests').select('id, user_id, requester_name, capability, message, closed').eq('token', token).maybeSingle()
  return { admin, request: data }
}

/** Public: what is being asked (no account needed). */
export async function GET(_req: NextRequest, { params }: { params: { token: string } }) {
  const { admin, request } = await findRequest(params.token)
  if (!admin) return NextResponse.json({ error: 'Endorsements are not set up on this server yet.' }, { status: 503 })
  if (!request) return NextResponse.json({ error: 'This link is not valid.' }, { status: 404 })
  return NextResponse.json({ requesterName: request.requester_name, capability: request.capability, message: request.message, closed: request.closed, relationships: RELATIONSHIPS })
}

/** Public: submit an endorsement. */
export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const rl = rateLimit(`endorse:${ip}`, 10, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: 'Too many submissions. Please try later.' }, { status: 429 })

  const { admin, request } = await findRequest(params.token)
  if (!admin || !request) return NextResponse.json({ error: 'This link is not valid.' }, { status: 404 })
  if (request.closed) return NextResponse.json({ error: 'This request has been closed.' }, { status: 410 })

  let b: Record<string, unknown>
  try { b = await req.json() } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }) }
  const name = String(b.name || '').trim().slice(0, 80)
  const relationship = RELATIONSHIPS.includes(String(b.relationship)) ? String(b.relationship) : ''
  const comment = String(b.comment || '').trim().slice(0, 700)
  if (name.length < 2 || !relationship) return NextResponse.json({ error: 'Please add your name and how you know them.' }, { status: 400 })
  if (b.confirm !== true) return NextResponse.json({ error: 'Please confirm you have seen them do this.' }, { status: 400 })

  const { error } = await admin.from('endorsements').insert({
    request_id: request.id, user_id: request.user_id, capability: request.capability,
    endorser_name: name, relationship, endorser_role: String(b.role || '').trim().slice(0, 80), comment,
  })
  if (error) return NextResponse.json({ error: 'Could not save. Please try again.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
