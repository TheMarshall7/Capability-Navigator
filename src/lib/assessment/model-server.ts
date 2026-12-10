import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { applyModel } from './model'
import type { ModelState } from './learning'

let cache: { at: number; model: ModelState | null } | null = null

/** Loads the shared model (cached for 10 minutes) and applies it. Defaults stay when the table is missing. */
export async function loadModel(supabase: SupabaseClient): Promise<ModelState | null> {
  if (cache && Date.now() - cache.at < 10 * 60_000) { applyModel(cache.model); return cache.model }
  try {
    const { data } = await supabase.from('model_state').select('data, updated_at').eq('id', 'match').maybeSingle()
    const model = data ? ({ ...(data.data as ModelState), updatedAt: data.updated_at as string }) : null
    cache = { at: Date.now(), model }
    applyModel(model)
    return model
  } catch {
    cache = { at: Date.now(), model: null }
    return null
  }
}
