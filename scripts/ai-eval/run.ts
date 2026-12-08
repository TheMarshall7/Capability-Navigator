/**
 * Youbility AI eval: runs real tools for 20 fictional people and scores every
 * answer twice: automatic checks (clichés, invented figures, missing sections)
 * and an AI judge using the same quality rubric the prompts use.
 *
 *   npm run eval:ai                         # 6 personas x 4 tools
 *   npm run eval:ai -- --personas=20        # everyone
 *   npm run eval:ai -- --tools=star-story,credential-bridge --personas=3
 *
 * Writes a report to scripts/ai-eval/reports/. Compare reports before and after
 * any prompt change; the average should never drop.
 */
import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

// Load .env.local (tsx doesn't)
const envPath = join(process.cwd(), '.env.local')
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')))
const DEFAULT_TOOLS = ['credential-bridge', 'star-story', 'linkedin-makeover', 'pitch-builder']

async function main() {
  const { TOOL_MAP } = await import('../../src/lib/tools/registry')
  const { buildToolPrompts, runTool, aiJson } = await import('../../src/lib/tools/server')
  const { lintResult, expectedSectionCount, QUALITY_RUBRIC, PROMPT_VERSION } = await import('../../src/lib/ai/quality')
  const { escoSkillsForRole, escoForPrompt } = await import('../../src/lib/grounding')
  const { PERSONAS, inputsFor } = await import('./personas')
  const { getGeminiModel, getProModel } = await import('../../src/lib/gemini-client')

  if (!process.env.GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY is not set (in .env.local or the environment).')
    process.exit(1)
  }

  const tools = String(args.tools || DEFAULT_TOOLS.join(',')).split(',').map(s => s.trim()).filter(s => TOOL_MAP[s])
  const personas = PERSONAS.slice(0, Number(args.personas) || 6)
  const jobs = personas.flatMap(p => tools.map(t => ({ p, tool: TOOL_MAP[t] })))
  console.log(`Prompt version ${PROMPT_VERSION}: ${jobs.length} runs (${personas.length} people x ${tools.length} tools)\n`)

  type Row = { persona: string; tool: string; ms: number; ok: boolean; reviewed?: boolean; lint: string[]; scores?: Record<string, number>; note?: string; error?: string }
  const rows: Row[] = []
  const CRITERIA = ['specific', 'faithful', 'actionable', 'human', 'complete']

  const runOne = async ({ p, tool }: (typeof jobs)[number]) => {
    const inputs = inputsFor(tool.slug, p)
    const ctx = {
      name: p.name, role: p.role, summary: p.summary,
      capabilities: p.capabilities.map(title => ({ title })), strengths: [],
      pathways: [{ id: 'x', title: p.target, overlap: 60, missing: p.missing ? p.missing.split(',').map(s => s.trim()) : [] }],
      cvText: `${p.role}. ${p.summary}`, brain: '', country: p.country,
    }
    let live: string | undefined
    if (tool.skills) {
      const esco = await escoSkillsForRole(p.target)
      if (esco?.essential.length) live = escoForPrompt(esco, p.target)
    }
    const { system, user } = buildToolPrompts(tool, inputs, ctx, live)
    const t0 = Date.now()
    const res = await runTool(tool, system, user, user)
    const ms = Date.now() - t0
    if (!res.ok) { rows.push({ persona: p.id, tool: tool.slug, ms, ok: false, lint: [], error: res.error }); return }

    const lint = lintResult({ ...res.data }, user, expectedSectionCount(tool.instructions), { checkFigures: tool.category !== 'decisions' })
    const judge = await aiJson<{ scores: Record<string, number>; note: string }>(
      `You are a strict reviewer of AI career advice. Score the ANSWER against the rubric, 1 (poor) to 5 (excellent) per criterion. Be harsh: 5 means you could not improve it.\n${QUALITY_RUBRIC}\nReturn ONLY JSON: {"scores":{"specific":n,"faithful":n,"actionable":n,"human":n,"complete":n},"note":"one sentence on the biggest weakness"}`,
      `TASK INSTRUCTIONS:\n${tool.instructions}\n\nWHAT THE USER PROVIDED:\n${user.slice(0, 5000)}\n\nANSWER:\n${JSON.stringify(res.data).slice(0, 12000)}`,
      raw => { const o = raw as { scores?: Record<string, number>; note?: string }; return o?.scores ? { scores: o.scores, note: String(o.note || '') } : null },
      { tier: 'fast', temperature: 0, thinkingBudget: 1024, maxOutputTokens: 1500, timeoutMs: 40_000, totalTimeoutMs: 60_000, maxAttempts: 2 },
    )
    rows.push({ persona: p.id, tool: tool.slug, ms, ok: true, reviewed: res.data.reviewed, lint, scores: judge.ok ? judge.data.scores : undefined, note: judge.ok ? judge.data.note : 'judge failed' })
    const avg = judge.ok ? (CRITERIA.reduce((a, c) => a + (Number(judge.data.scores[c]) || 0), 0) / CRITERIA.length).toFixed(1) : '-'
    console.log(`  ${p.id.padEnd(20)} ${tool.slug.padEnd(20)} ${String(Math.round(ms / 1000)).padStart(3)}s  score ${avg}  lint ${lint.length}${res.data.reviewed ? '  (self-reviewed)' : ''}`)
  }

  // small concurrency to respect rate limits
  const queue = [...jobs]
  await Promise.all(Array.from({ length: Number(args.concurrency) || 3 }, async () => { while (queue.length) await runOne(queue.shift()!) }))

  const scored = rows.filter(r => r.scores)
  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
  const byCrit = Object.fromEntries(CRITERIA.map(c => [c, mean(scored.map(r => Number(r.scores![c]) || 0))]))
  const overall = mean(Object.values(byCrit))
  const byTool = tools.map(t => ({ t, s: mean(scored.filter(r => r.tool === t).map(r => mean(CRITERIA.map(c => Number(r.scores![c]) || 0)))) }))

  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')
  const lines = [
    `# Youbility AI eval, ${new Date().toLocaleString()}`,
    `Prompt version: \`${PROMPT_VERSION}\` · Fast model: \`${getGeminiModel()}\` · Pro model: \`${getProModel() ?? 'off'}\``,
    '',
    `**Overall: ${overall.toFixed(2)} / 5** · ${rows.filter(r => !r.ok).length} failures · ${rows.filter(r => r.reviewed).length} self-reviewed · median ${Math.round(rows.map(r => r.ms).sort((a, b) => a - b)[Math.floor(rows.length / 2)] / 1000)}s`,
    '',
    '| Criterion | Score |', '|---|---|', ...CRITERIA.map(c => `| ${c} | ${byCrit[c].toFixed(2)} |`),
    '',
    '| Tool | Score |', '|---|---|', ...byTool.map(x => `| ${x.t} | ${x.s.toFixed(2)} |`),
    '',
    '## Every run',
    '| Person | Tool | Secs | Avg | Lint issues | Judge note |', '|---|---|---|---|---|---|',
    ...rows.map(r => `| ${r.persona} | ${r.tool} | ${Math.round(r.ms / 1000)} | ${r.scores ? mean(CRITERIA.map(c => Number(r.scores![c]) || 0)).toFixed(1) : r.error ? 'FAIL' : '-'} | ${r.lint.join(' ').replace(/\|/g, '/').slice(0, 160)} | ${(r.note || r.error || '').replace(/\|/g, '/')} |`),
  ]
  const dir = join(process.cwd(), 'scripts', 'ai-eval', 'reports')
  mkdirSync(dir, { recursive: true })
  const file = join(dir, `${stamp}.md`)
  writeFileSync(file, lines.join('\n'))
  console.log(`\nOverall ${overall.toFixed(2)} / 5. Report: ${file}`)
}

main().catch(e => { console.error(e); process.exit(1) })
