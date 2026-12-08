import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getSupabaseUrl } from '@/lib/supabase-env'

/**
 * Weekly email nudge: reminds users who haven't checked in for 7+ days.
 * Optional — runs only when CRON_SECRET, RESEND_API_KEY, NUDGE_FROM_EMAIL and
 * SUPABASE_SERVICE_ROLE_KEY are set. Call weekly from a scheduler with
 * header `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const resend = process.env.RESEND_API_KEY
  const from = process.env.NUDGE_FROM_EMAIL
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!resend || !from || !service) return NextResponse.json({ skipped: 'Email nudges not configured' })

  const admin = createClient(getSupabaseUrl(), service, { auth: { persistSession: false } })
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || ''
  const since = new Date(Date.now() - 7 * 864e5).toISOString()
  let sent = 0
  let page = 1

  for (;;) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 })
    if (error || !data.users.length) break
    for (const u of data.users) {
      if (!u.email || !u.email_confirmed_at) continue
      const { count } = await admin.from('user_items').select('id', { count: 'exact', head: true }).eq('user_id', u.id).eq('kind', 'checkin').gte('created_at', since)
      if (count) continue
      const { data: prefs } = await admin.from('user_items').select('data').eq('user_id', u.id).eq('kind', 'prefs').maybeSingle()
      if ((prefs?.data as { emailNudges?: boolean } | null)?.emailNudges === false) continue
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resend}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from,
          to: u.email,
          subject: 'Your Youbility check-in (2 minutes)',
          html: `<div style="font-family:Arial,sans-serif;max-width:520px;color:#0A2257"><h2 style="color:#0061F9">How’s the move going?</h2><p>A quick weekly check-in keeps your plan on track. Tell your coach how you’re feeling and get three small actions for the week.</p><p><a href="${appUrl}/checkin" style="display:inline-block;background:#0061F9;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Check in now</a></p><p style="color:#5B6B85;font-size:13px">You’re receiving this because you have a Youbility account. You can turn these emails off in Settings → Reminders.</p></div>`,
        }),
      })
      if (res.ok) sent++
    }
    if (data.users.length < 200) break
    page++
  }
  return NextResponse.json({ sent })
}
