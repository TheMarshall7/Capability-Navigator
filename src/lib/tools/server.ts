import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { getGeminiClient, getGeminiModel } from '@/lib/gemini-client'
import { callGeminiJson, geminiJsonFailureMessage } from '@/lib/gemini-json'
import { parseQuestionnaireRole } from '@/lib/transitions'
import type { Section, ToolContext, ToolDef, ToolResult } from './types'

export interface UserContext {
  name: string
  role: string
  summary: string
  capabilities: { title: string; explanation?: string; evidence?: string }[]
  strengths: { title: string; explanation?: string }[]
  pathways: { id: string; title: string; overlap: number; missing: string[] }[]
  cvText: string
}

export async function getUserContext(supabase: SupabaseClient, userId: string): Promise<UserContext> {
  const [{ data: user }, { data: report }, { data: pathways }, { data: cv }, { data: role }] = await Promise.all([
    supabase.from('users').select('name').eq('id', userId).maybeSingle(),
    supabase.from('capability_reports').select('summary, core_capabilities_json, hidden_strengths_json').eq('user_id', userId)
      .order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('career_pathways').select('id, title, capability_overlap, missing_skills_json').eq('user_id', userId)
      .order('capability_overlap', { ascending: false }),
    supabase.from('cv_uploads').select('extracted_text').eq('user_id', userId)
      .order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('questionnaire_answers').select('answer_value').eq('user_id', userId).eq('question_key', 'role').maybeSingle(),
  ])
  return {
    name: user?.name || '',
    role: parseQuestionnaireRole(role?.answer_value) || '',
    summary: report?.summary || '',
    capabilities: report?.core_capabilities_json || [],
    strengths: report?.hidden_strengths_json || [],
    pathways: (pathways || []).map(p => ({
      id: p.id,
      title: p.title,
      overlap: p.capability_overlap,
      missing: p.missing_skills_json || [],
    })),
    cvText: (cv?.extracted_text || '').slice(0, 6000),
  }
}

export function contextBlock(ctx: UserContext, needs: ToolContext[]): string {
  const parts: string[] = []
  if (needs.includes('role') && ctx.role) parts.push(`CURRENT/RECENT ROLE: ${ctx.role}`)
  if (needs.includes('profile')) {
    if (ctx.summary) parts.push(`CAPABILITY SUMMARY: ${ctx.summary}`)
    if (ctx.capabilities.length)
      parts.push(`CORE CAPABILITIES:\n${ctx.capabilities.map(c => `- ${c.title}: ${c.explanation || ''}${c.evidence ? ` (evidence: ${c.evidence})` : ''}`).join('\n')}`)
    if (ctx.strengths.length) parts.push(`HIDDEN STRENGTHS: ${ctx.strengths.map(s => s.title).join(', ')}`)
  }
  if (needs.includes('pathways') && ctx.pathways.length)
    parts.push(`CAREER PATHWAYS:\n${ctx.pathways.map(p => `- ${p.title} (${p.overlap}% overlap; gaps: ${p.missing.join(', ') || 'none listed'})`).join('\n')}`)
  if (needs.includes('cv') && ctx.cvText) parts.push(`CV TEXT (truncated):\n${ctx.cvText}`)
  return parts.length ? parts.join('\n\n') : 'No profile data yet, work only from the inputs and say where more information would help.'
}

const BASE_SYSTEM = `You are Youbility's career-change specialist: a warm, honest, highly practical mentor for people moving into new careers.
Rules:
- Plain English a non-specialist understands. Short sentences. No jargon without explanation.
- Empowering, never judgemental. Never rank a person's worth.
- NEVER invent facts about the user (employers, numbers, qualifications). Use placeholders like [number] when needed.
- Label any market figure you are not given as an estimate.
- Use UK English unless the user's location suggests otherwise.
- Never ask for or reference protected characteristics.`

const OUTPUT_SPEC = `Return ONLY valid JSON (no markdown) of this exact shape:
{"title": string, "summary": string (1-2 sentences), "sections": Section[]}
Section is one of:
{"type":"text","title"?:string,"body":string}
{"type":"list","title"?:string,"items":string[],"style"?:"check"|"bullet"|"warn"|"number"}
{"type":"cards","title"?:string,"cards":[{"title":string,"body":string,"tag"?:string,"meta"?:string}]}
{"type":"score","title"?:string,"value":number(0-100),"label"?:string,"note"?:string}
{"type":"meter","title"?:string,"bars":[{"label":string,"value":number(0-100),"note"?:string}]}
{"type":"compare","title"?:string,"columns":string[],"rows":[{"label":string,"values":string[]}]}
{"type":"steps","title"?:string,"steps":[{"title":string,"body":string,"when"?:string}]}
{"type":"copy","title"?:string,"text":string}
{"type":"beforeAfter","title"?:string,"pairs":[{"before":string,"after":string,"why"?:string}]}
{"type":"chips","title"?:string,"items":string[]}
{"type":"story","title"?:string,"situation":string,"task":string,"action":string,"result":string,"capability"?:string}
In "compare", each row's values array has exactly one entry per column.`

export function buildToolPrompts(tool: ToolDef, inputs: Record<string, unknown>, ctx: UserContext, live?: string) {
  const inputText = tool.fields
    .map(f => {
      const v = inputs[f.name]
      if (v == null || v === '' || (Array.isArray(v) && !v.length)) return null
      if (f.type === 'ratedList' && Array.isArray(v))
        return `${f.label}:\n${(v as { label: string; score: number }[]).map(r => `- ${r.label}: ${r.score > 0 ? '+' : ''}${r.score}`).join('\n')}`
      return `${f.label}: ${Array.isArray(v) ? v.join(', ') : String(v).slice(0, 8000)}`
    })
    .filter(Boolean)
    .join('\n')
  return {
    system: `${BASE_SYSTEM}\n\nTASK, ${tool.title}:\n${tool.instructions}\n\n${OUTPUT_SPEC}`,
    user: `USER INPUTS:\n${inputText || '(none)'}\n\nUSER CONTEXT:\n${contextBlock(ctx, tool.context)}${live ? `\n\n${live}` : ''}`,
  }
}

const clamp = (n: unknown) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)))
const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v))
const strs = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : [])

export function sanitizeSection(raw: unknown): Section | null {
  if (!raw || typeof raw !== 'object') return null
  const s = raw as Record<string, unknown>
  const title = s.title ? str(s.title) : undefined
  switch (s.type) {
    case 'text': return s.body ? { type: 'text', title, body: str(s.body) } : null
    case 'list': {
      const style = ['check', 'bullet', 'warn', 'number'].includes(str(s.style)) ? (s.style as 'check') : 'bullet'
      const items = strs(s.items)
      return items.length ? { type: 'list', title, items, style } : null
    }
    case 'cards': {
      const cards = (Array.isArray(s.cards) ? s.cards : []).map(c => {
        const o = (c || {}) as Record<string, unknown>
        return { title: str(o.title), body: str(o.body), tag: o.tag ? str(o.tag) : undefined, meta: o.meta ? str(o.meta) : undefined }
      }).filter(c => c.title || c.body)
      return cards.length ? { type: 'cards', title, cards } : null
    }
    case 'score': return { type: 'score', title, value: clamp(s.value), label: s.label ? str(s.label) : undefined, note: s.note ? str(s.note) : undefined }
    case 'meter': {
      const bars = (Array.isArray(s.bars) ? s.bars : []).map(b => {
        const o = (b || {}) as Record<string, unknown>
        return { label: str(o.label), value: clamp(o.value), note: o.note ? str(o.note) : undefined }
      }).filter(b => b.label)
      return bars.length ? { type: 'meter', title, bars } : null
    }
    case 'compare': {
      const columns = strs(s.columns)
      const rows = (Array.isArray(s.rows) ? s.rows : []).map(r => {
        const o = (r || {}) as Record<string, unknown>
        const values = strs(o.values)
        return { label: str(o.label), values: columns.map((_, i) => values[i] ?? '') }
      }).filter(r => r.label)
      return columns.length && rows.length ? { type: 'compare', title, columns, rows } : null
    }
    case 'steps': {
      const steps = (Array.isArray(s.steps) ? s.steps : []).map(x => {
        const o = (x || {}) as Record<string, unknown>
        return { title: str(o.title), body: str(o.body), when: o.when ? str(o.when) : undefined }
      }).filter(x => x.title || x.body)
      return steps.length ? { type: 'steps', title, steps } : null
    }
    case 'copy': return s.text ? { type: 'copy', title, text: str(s.text) } : null
    case 'beforeAfter': {
      const pairs = (Array.isArray(s.pairs) ? s.pairs : []).map(x => {
        const o = (x || {}) as Record<string, unknown>
        return { before: str(o.before), after: str(o.after), why: o.why ? str(o.why) : undefined }
      }).filter(p => p.after)
      return pairs.length ? { type: 'beforeAfter', title, pairs } : null
    }
    case 'chips': { const items = strs(s.items); return items.length ? { type: 'chips', title, items } : null }
    case 'story':
      return s.situation || s.action
        ? { type: 'story', title, situation: str(s.situation), task: str(s.task), action: str(s.action), result: str(s.result), capability: s.capability ? str(s.capability) : undefined }
        : null
    default: return null
  }
}

export function sanitizeResult(raw: unknown): ToolResult | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const sections = (Array.isArray(r.sections) ? r.sections : []).map(sanitizeSection).filter(Boolean) as Section[]
  if (!sections.length) return null
  return { title: str(r.title) || 'Your result', summary: str(r.summary), sections }
}

/** Shown when no AI key is configured, so the UI is still explorable. */
export function demoResult(tool: ToolDef): ToolResult {
  return {
    demo: true,
    title: `${tool.title}, demo preview`,
    summary: 'This is a preview of the layout. Add a GEMINI_API_KEY to your environment to get real, personalised results.',
    sections: [
      { type: 'score', title: 'Example score', value: 72, label: 'Example', note: 'Your real score appears here.' },
      { type: 'list', title: 'What you’ll get', style: 'check', items: [tool.tagline, 'Personalised to your capability profile and pathways', 'Copy-ready wording you can use straight away'] },
      { type: 'copy', title: 'Example copy-ready text', text: 'Your personalised wording will appear here, ready to copy into your CV, LinkedIn or emails.' },
    ],
  }
}

export type AiOk<T> = { ok: true; data: T }
export type AiErr = { ok: false; error: string; noKey?: boolean }

/** Generic JSON call used by every AI feature. */
export async function aiJson<T>(
  system: string,
  user: string,
  parse: (raw: unknown) => T | null,
  opts: { temperature?: number; maxOutputTokens?: number; timeoutMs?: number } = {},
): Promise<AiOk<T> | AiErr> {
  const client = getGeminiClient()
  if (!client) return { ok: false, error: 'AI is not configured (GEMINI_API_KEY missing).', noKey: true }
  const res = await callGeminiJson<T>(
    client,
    getGeminiModel(),
    {
      systemInstruction: system,
      userPrompt: user,
      temperature: opts.temperature ?? 0.6,
      maxOutputTokens: opts.maxOutputTokens ?? 6000,
      timeoutMs: opts.timeoutMs ?? 45_000,
      totalTimeoutMs: 55_000,
      maxAttempts: 3,
    },
    parse,
  )
  if (res.ok) return { ok: true, data: res.data }
  return { ok: false, error: geminiJsonFailureMessage(res.failure, res.detail).replace('CV generation', 'This request') }
}
