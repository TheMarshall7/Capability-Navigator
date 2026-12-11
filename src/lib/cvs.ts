// Up to three CVs per person (e.g. a current one, an old one, one for a different kind of
// job). Rows live in cv_uploads; which one is the main CV and the names people give them
// live in user_items (kind "cv-meta"), so no extra columns are needed. Safe on client and server.
import type { SupabaseClient } from '@supabase/supabase-js'

export const MAX_CVS = 3

export interface CvRow { id: string; file_name: string; file_url: string | null; created_at: string; extracted_text?: string | null }
export interface CvMeta { mainId?: string; labels?: Record<string, string> }

/** All of someone's CVs (newest first), their names and which one is the main CV. */
export async function loadCvs(supabase: SupabaseClient, userId: string, withText = true) {
  const [rows, meta] = await Promise.all([
    supabase.from('cv_uploads').select(`id, file_name, file_url, created_at${withText ? ', extracted_text' : ''}`).eq('user_id', userId).order('created_at', { ascending: false }).limit(MAX_CVS + 2),
    supabase.from('user_items').select('id, data').eq('user_id', userId).eq('kind', 'cv-meta').order('created_at', { ascending: false }).limit(1).maybeSingle(),
  ])
  const list = (rows.data ?? []) as unknown as CvRow[]
  const m = ((meta.data?.data as CvMeta | undefined) ?? {})
  const main = list.find(r => r.id === m.mainId) ?? list[0] ?? null
  return { rows: list, meta: m, metaId: (meta.data?.id as string | undefined) ?? null, main, error: rows.error }
}

/** A CV's display name: the person's own label, else the file name. */
export const cvName = (r: CvRow, meta: CvMeta) => meta.labels?.[r.id]?.trim() || r.file_name.replace(/\.(pdf|docx?|txt)$/i, '')

const usable = (t?: string | null) => !!t && t.trim().length > 40 && !/^\[(file uploaded|pdf|word)/i.test(t.trim())

/**
 * CV text for the AI: the main CV in full (up to most of the budget), then each other CV
 * labelled, so experience that only appears on an older or different CV still counts.
 */
export function cvTextForAi(rows: CvRow[], meta: CvMeta, budget = 6000): string {
  const main = rows.find(r => r.id === meta.mainId) ?? rows[0]
  if (!main) return ''
  const others = rows.filter(r => r !== main && usable(r.extracted_text))
  const mainText = (main.extracted_text ?? '').trim()
  if (!others.length) return mainText.slice(0, budget)
  const mainBudget = Math.round(budget * 0.6)
  const each = Math.floor((budget - Math.min(mainText.length, mainBudget)) / others.length) - 60
  return [
    `MAIN CV (${cvName(main, meta)}):\n${mainText.slice(0, mainBudget)}`,
    ...others.map(r => `OTHER CV (${cvName(r, meta)}, uploaded ${r.created_at.slice(0, 10)}):\n${(r.extracted_text ?? '').trim().slice(0, Math.max(300, each))}`),
  ].join('\n\n')
}
