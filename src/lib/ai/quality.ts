import 'server-only'
import type { Section, ToolResult } from '@/lib/tools/types'

/** Bump when prompts change, so feedback and evals can be compared by version. */
export const PROMPT_VERSION = '2026-12-10.usable-v4'

// ── Structured output schema (Gemini responseJsonSchema) ─────────────────────
// A strict JSON Schema with one variant per section type. Strictness matters:
// a loose "all fields optional" schema makes models pad every section with
// every field, tripling length and latency. This keeps answers tight and valid.

const S = { type: 'string' }
const SA = { type: 'array', items: S }
const N = { type: 'number' }
const obj = (props: Record<string, unknown>, required: string[]) => ({ type: 'object', properties: props, required, additionalProperties: false })
const section = (type: string, props: Record<string, unknown>, required: string[]) =>
  obj({ type: { type: 'string', const: type }, title: S, ...props }, ['type', ...required])

export const TOOL_RESULT_SCHEMA = obj({
  title: S,
  summary: S,
  sections: {
    type: 'array',
    items: {
      anyOf: [
        section('text', { body: S }, ['body']),
        section('list', { items: SA, style: { type: 'string', enum: ['check', 'bullet', 'warn', 'number'] } }, ['items']),
        section('cards', { cards: { type: 'array', items: obj({ title: S, body: S, tag: S, meta: S }, ['title', 'body']) } }, ['cards']),
        section('score', { value: N, label: S, note: S }, ['value']),
        section('meter', { bars: { type: 'array', items: obj({ label: S, value: N, note: S }, ['label', 'value']) } }, ['bars']),
        section('compare', { columns: SA, rows: { type: 'array', items: obj({ label: S, values: SA }, ['label', 'values']) } }, ['columns', 'rows']),
        section('steps', { steps: { type: 'array', items: obj({ title: S, body: S, when: S }, ['title', 'body']) } }, ['steps']),
        section('copy', { text: S }, ['text']),
        section('beforeAfter', { pairs: { type: 'array', items: obj({ before: S, after: S, why: S }, ['before', 'after']) } }, ['pairs']),
        section('chips', { items: SA }, ['items']),
        section('story', { situation: S, task: S, action: S, result: S, capability: S }, ['situation', 'task', 'action', 'result']),
      ],
    },
  },
}, ['title', 'summary', 'sections'])

// ── Quality rubric (shared by prompts, self-review and the eval judge) ───────

export const QUALITY_RUBRIC = `QUALITY BAR (check your answer against every point before returning it):
1. SPECIFIC: every point names this person's real experience, role or goal. Nothing that could be pasted into anyone else's result.
2. FAITHFUL: no invented employers, numbers, dates, qualifications, results or motives/circumstances (e.g. calling a break \"planned\"). Unknown figures become [number] or [£X]. Market figures not given in the data are labelled "estimate".
3. ACTIONABLE: every recommendation or step the user should take (not lists of phrases, facts or skills) says what to do, roughly how long it takes (e.g. "20 minutes", "2-3 weeks"), and why it matters.
4. EVIDENCED: copy-ready text leads with a strong verb and includes scale or outcome (people, money, time, volume) when the user supplied it.
5. HUMAN: plain, warm, confident English. No clichés ("passionate", "go-getter", "synergy", "results-driven", "dynamic", "leverage" as a verb, "proven track record").
6. COMPLETE: every section the task asks for is present, in order, with no empty fields.
7. USABLE, NEVER A BARE NAME: anything you tell them to make or use (a portfolio piece, document, project, template, sample, course) is spelled out so they could start today: what it is, what goes in it, the format their target field expects, how long it takes, and what it proves. "Portfolio package" or "Case study" on its own is a failure.
8. FIELD-SPECIFIC: match the conventions of their target field (e.g. architects show drawings and design process, analysts show notebooks and findings, trainers show a session plan and feedback). Use their assessment results (interests, working style, personality) to choose and frame options, never to limit them.`

// ── Automatic checks (cheap, deterministic) ──────────────────────────────────

const CLICHES = ['passionate', 'go-getter', 'synergy', 'results-driven', 'results driven', 'dynamic individual', 'proven track record', 'team player', 'hard-working', 'hardworking', 'think outside the box', 'detail-oriented', 'self-starter', 'leverage my', 'leveraging my', 'i am writing to express']

function sectionText(s: Section): string[] {
  switch (s.type) {
    case 'text': return [s.body]
    case 'copy': return [s.text]
    case 'list': case 'chips': return s.items
    case 'cards': return s.cards.map(c => `${c.title} ${c.body}`)
    case 'steps': return s.steps.map(c => `${c.title} ${c.body}`)
    case 'beforeAfter': return s.pairs.map(p => p.after)
    case 'story': return [s.situation, s.task, s.action, s.result]
    default: return []
  }
}

/** Text the user will copy into CVs, letters and profiles (where invention hurts most). */
function copyReadyText(r: ToolResult): string[] {
  return r.sections.flatMap(s => {
    if (s.type === 'copy') return [s.text]
    if (s.type === 'beforeAfter') return s.pairs.map(p => p.after)
    if (s.type === 'story') return [s.situation, s.action, s.result]
    return []
  })
}

const norm = (t: string) => t.toLowerCase().replace(/[,\s]/g, '')

/**
 * Finds likely problems: clichés, figures in copy-ready text that never appear in
 * what the user gave us (possible invention), and thin or empty output.
 */
export function lintResult(r: ToolResult, source: string, expectedSections?: number, opts: { checkFigures?: boolean } = {}): string[] {
  const issues: string[] = []
  const all = r.sections.flatMap(sectionText).join('\n')
  const lower = all.toLowerCase()

  const cliches = CLICHES.filter(c => lower.includes(c))
  if (cliches.length) issues.push(`Remove clichés: ${cliches.map(c => `"${c}"`).join(', ')}.`)

  const src = norm(source)
  const figures = new Set<string>()
  for (const t of opts.checkFigures === false ? [] : copyReadyText(r)) {
    for (const m of Array.from(t.matchAll(/[£$€]\s?\d[\d,.]*\s?[kKmM]?|\d[\d,.]*\s?%|\b\d{2,}[\d,.]*\b/g))) {
      const raw = m[0].trim()
      const digits = raw.replace(/[^\d.]/g, '')
      if (!digits || /^(19|20)\d\d$/.test(digits)) continue // years are usually fine
      if (!src.includes(norm(raw)) && !src.includes(digits)) figures.add(raw)
    }
  }
  if (figures.size) issues.push(`These figures in copy-ready text do not appear in the user's information and may be invented, replace each with a bracketed placeholder like [number] unless it is clearly a general estimate: ${Array.from(figures).slice(0, 8).join(', ')}.`)

  if (expectedSections && r.sections.length < Math.max(2, expectedSections - 1))
    issues.push(`Only ${r.sections.length} sections returned but the task asks for about ${expectedSections}. Add the missing ones.`)
  if (all.length < 400) issues.push('The answer is too thin. Add specific, personalised detail.')

  const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length
  const fragmentLists = r.sections.filter(s => s.type === 'list' && (s.style === 'check' || s.style === 'number') && !/skill|keyword|meet|already|missing|gap|question/i.test(s.title || '') && s.items.filter(i => words(i) < 5).length >= Math.max(1, Math.ceil(s.items.length / 2)))
  if (fragmentLists.length) issues.push(`These lists are bare names, not usable advice: ${fragmentLists.map(s => `"${s.title || 'list'}"`).join(', ')}. Turn each item into a full sentence that says what to do or make, what goes in it, how long it takes and why.`)
  const thinCards = r.sections.flatMap(s => (s.type === 'cards' ? s.cards.filter(c => words(c.body) < 12).map(c => c.title) : s.type === 'steps' ? s.steps.filter(c => words(c.body) < 10).map(c => c.title) : []))
  if (thinCards.length) issues.push(`These cards or steps are too thin to act on: ${thinCards.slice(0, 6).map(t => `"${t}"`).join(', ')}. Give each one the concrete contents, format, time and purpose.`)
  return issues
}

/** Rough count of sections a tool's instructions ask for (numbered or quoted types). */
export function expectedSectionCount(instructions: string): number {
  const numbered = instructions.match(/^\s*\d+\.\s/gm)?.length ?? 0
  if (numbered) return numbered
  return instructions.match(/"(text|list|cards|score|meter|compare|steps|copy|beforeAfter|chips|story)"/g)?.length ?? 0
}

export function refinePrompt(draft: ToolResult, issues: string[]) {
  const { title, summary, sections } = draft
  return `Here is your draft answer as JSON:\n${JSON.stringify({ title, summary, sections })}\n\nA reviewer found these problems:\n${issues.length ? issues.map(i => `- ${i}`).join('\n') : '- None found automatically. Still check it against the quality bar.'}\n\nReturn the improved answer as JSON in exactly the same shape. Keep every good part, keep the same section order and types, fix only what is weak. Do not add facts about the user that are not in their information.`
}
