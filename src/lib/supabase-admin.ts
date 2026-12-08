import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { getSupabaseUrl } from '@/lib/supabase-env'

/** Service-role client for trusted server routes only (bypasses RLS). Null when not configured. */
export function adminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) return null
  return createClient(getSupabaseUrl(), key, { auth: { persistSession: false } })
}
