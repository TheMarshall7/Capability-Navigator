import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { loadModel } from '@/lib/assessment/model-server'

/** The shared learned matching model: averages only, no personal data. */
export async function GET() {
  const model = await loadModel(createClient())
  return NextResponse.json({ model }, { headers: { 'Cache-Control': 'public, max-age=300' } })
}
