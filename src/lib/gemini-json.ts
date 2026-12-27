import 'server-only'
import { ThinkingLevel } from '@google/genai'
import { getGeminiModelCandidates } from '@/lib/gemini-client'
import { recordAiCall } from '@/lib/ai-usage'
import { reportError } from '@/lib/report-error'

/** Parse JSON from Gemini — handles fences and leading/trailing prose. */
export function parseGeminiJsonContent(content: string): unknown {
  let jsonStr = content.trim()
  const fenceMatch = jsonStr.match(/^```(?:json)?\s*([\s\S]*?)```$/i)
  if (fenceMatch) jsonStr = fenceMatch[1].trim()

  if (!jsonStr.startsWith('{') && !jsonStr.startsWith('[')) {
    const start = jsonStr.indexOf('{')
    const end = jsonStr.lastIndexOf('}')
    if (start !== -1 && end > start) jsonStr = jsonStr.slice(start, end + 1)
  }

  return JSON.parse(jsonStr)
}

export type GeminiJsonConfig = {
  systemInstruction: string
  userPrompt: string
  temperature?: number
  maxOutputTokens?: number
  /** Per-attempt timeout (ms). Capped by remaining total budget when set. */
  timeoutMs?: number
  /** Wall-clock budget for all attempts combined. Prevents Vercel 504s from retry stacking. */
  totalTimeoutMs?: number
  /** Max API calls across all models. Defaults to models.length × attemptsPerModel. */
  maxAttempts?: number
  /** Which model chain to use. Defaults to "fast". */
  tier?: import('@/lib/gemini-client').ModelTier
  /** Strict JSON Schema for the output. When set, the first attempt enforces it. */
  responseSchema?: unknown
  /** Cap on the model's hidden reasoning tokens (2.5 models). */
  thinkingBudget?: number
  /** Per-attempt timeout for the first (pro) model in the chain. */
  firstModelTimeoutMs?: number
}

export type GeminiJsonFailure = 'timeout' | 'empty' | 'parse' | 'api' | 'api_key' | 'quota' | 'billing' | 'model'

export type GeminiJsonResult<T> =
  | { ok: true; data: T }
  | { ok: false; failure: GeminiJsonFailure; detail?: string }

type GeminiApiError = {
  code?: number | string
  reason?: string
  message: string
}

function parseGeminiApiError(err: unknown): GeminiApiError {
  const error = err as { name?: string; message?: string; status?: number }
  const message = error.message || 'Unknown Gemini error'

  if (error.name === 'ApiError' || typeof error.status === 'number') {
    return {
      code: error.status,
      message,
      reason: error.status === 401 || error.status === 403 ? 'API_KEY_INVALID' : undefined,
    }
  }

  try {
    const parsed = JSON.parse(message) as { error?: { code?: number; message?: string; details?: { reason?: string }[] } }
    const api = parsed?.error
    return {
      code: api?.code,
      reason: api?.details?.[0]?.reason,
      message: api?.message || message,
    }
  } catch {
    return { message }
  }
}

function isModelNotFoundError(message: string, code?: number | string): boolean {
  const lower = message.toLowerCase()
  if (code === 404) return true
  return (
    lower.includes('model') && lower.includes('not found')
  ) || (
    lower.includes('models/') && lower.includes('not found')
  ) || lower.includes('is not found for api version')
}

function classifyApiError(apiError: GeminiApiError): GeminiJsonFailure {
  if (
    apiError.reason === 'API_KEY_INVALID'
    || apiError.code === 401
    || apiError.code === 403
    || apiError.message.includes('API key not valid')
    || apiError.message.toLowerCase().includes('authentication')
  ) {
    return 'api_key'
  }
  // A 429 mentions "billing details" in its boilerplate, so a daily request limit must be recognised
  // as quota first. Otherwise a pro-model limit is misread as "out of credits" and never falls back.
  const depleted = apiError.code === 402 || /credits are depleted|prepayment|payment required/i.test(apiError.message)
  if (!depleted && (apiError.code === 429 || apiError.reason === 'RESOURCE_EXHAUSTED' || /RESOURCE_EXHAUSTED|exceeded your current quota/i.test(apiError.message))) {
    return 'quota'
  }
  if (depleted || /billing/i.test(apiError.message)) {
    return 'billing'
  }
  if (isModelNotFoundError(apiError.message, apiError.code)) {
    return 'model'
  }
  if (
    apiError.code === 429
    || apiError.reason === 'RATE_LIMIT_EXCEEDED'
    || apiError.message.toLowerCase().includes('quota')
    || apiError.message.toLowerCase().includes('rate limit')
  ) {
    return 'quota'
  }
  return 'api'
}

/**
 * Reasoning effort. 2.5 models take a token budget; Gemini 3+ models take a
 * level, so small budgets map to LOW (fast) and larger ones keep the default.
 */
function thinkingFor(model: string, budget?: number) {
  if (budget == null) return {}
  if (model.includes('2.5')) return { thinkingConfig: { thinkingBudget: model.includes('pro') ? Math.max(128, budget) : budget } }
  if (/gemini-(3|4|pro-latest|flash-latest|flash-lite-latest)/.test(model) && budget < 1024)
    return { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
  return {}
}

async function generateStreamText(
  client: import('@google/genai').GoogleGenAI,
  model: string,
  config: GeminiJsonConfig,
  jsonMode: boolean,
  signal: AbortSignal,
): Promise<string> {
  const stream = await client.models.generateContentStream({
    model,
    contents: [
      { role: 'user', parts: [{ text: config.userPrompt }] },
    ],
    config: {
      systemInstruction: config.systemInstruction,
      temperature: config.temperature ?? 0.5,
      maxOutputTokens: config.maxOutputTokens ?? 4096,
      ...(jsonMode ? { responseMimeType: 'application/json' as const } : {}),
      ...(jsonMode && config.responseSchema ? { responseJsonSchema: config.responseSchema } : {}),
      ...thinkingFor(model, config.thinkingBudget),
      abortSignal: signal,
    },
  })

  let text = ''
  let inTok = 0
  let outTok = 0
  for await (const chunk of stream) {
    text += chunk.text ?? ''
    const u = chunk.usageMetadata
    if (u) {
      inTok = u.promptTokenCount ?? inTok
      outTok = (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0) || outTok
    }
  }
  recordAiCall(model, true, inTok, outTok)
  return text.trim()
}

function tryParse<T>(
  content: string,
  parse: (raw: unknown) => T | null,
): { data: T | null; failure?: 'empty' | 'parse' } {
  if (!content) return { data: null, failure: 'empty' }

  let parsed: unknown
  try {
    parsed = parseGeminiJsonContent(content)
  } catch (err) {
    console.error('[gemini-json] parse failed:', err, content.slice(0, 300))
    return { data: null, failure: 'parse' }
  }

  const data = parse(parsed)
  if (!data) {
    console.error('[gemini-json] validation failed:', JSON.stringify(parsed).slice(0, 500))
    return { data: null, failure: 'parse' }
  }
  return { data }
}

/**
 * When the pro model hits its daily request limit, skip it for a while so every request goes straight
 * to the fast model with the full time budget instead of wasting an attempt on a model that will refuse.
 */
let proBlockedUntil = 0
const PRO_COOLDOWN_MS = 30 * 60 * 1000

/** Asks the AI for JSON, and raises an alert when every attempt fails. */
export async function callGeminiJson<T>(...args: Parameters<typeof runGeminiJson<T>>): Promise<GeminiJsonResult<T>> {
  const result = await runGeminiJson<T>(...args)
  if (!result.ok) await reportError('AI generation', result.failure)
  return result
}

async function runGeminiJson<T>(
  client: import('@google/genai').GoogleGenAI,
  _model: string,
  config: GeminiJsonConfig,
  parse: (raw: unknown) => T | null,
  attemptsPerModel = 2,
): Promise<GeminiJsonResult<T>> {
  const proDown = config.tier === 'pro' && Date.now() < proBlockedUntil
  const tier = proDown ? 'fast' : config.tier
  const models = getGeminiModelCandidates(tier)
  const totalBudgetMs = config.totalTimeoutMs ?? Infinity
  // With no pro attempt to fall back from, one fast attempt may use nearly the whole budget.
  const perAttemptMs = proDown ? Math.max(config.timeoutMs ?? 25_000, Math.min(totalBudgetMs - 1_500, 50_000)) : (config.timeoutMs ?? 25_000)
  const maxAttempts = proDown ? Math.min(config.maxAttempts ?? 2, 2) : (config.maxAttempts ?? models.length * attemptsPerModel)
  // With a schema, enforce it first; otherwise free text first, then JSON mode.
  const modes: boolean[] = config.responseSchema ? [true, false] : [false, true]
  const startedAt = Date.now()
  let lastFailure: GeminiJsonFailure = 'api'
  let lastDetail = ''
  let apiCalls = 0

  for (const model of models) {
    const tries = tier === 'pro' && model === models[0] ? 1 : attemptsPerModel
    for (let i = 0; i < tries; i++) {
      if (apiCalls >= maxAttempts) break

      const elapsed = Date.now() - startedAt
      const remaining = totalBudgetMs - elapsed
      if (remaining < 3_000) {
        return { ok: false, failure: 'timeout', detail: 'total budget exceeded before next attempt' }
      }

      const isFirstPro = tier === 'pro' && model === models[0] && config.firstModelTimeoutMs
      const attemptTimeoutMs = Math.min(isFirstPro ? config.firstModelTimeoutMs! : perAttemptMs, remaining - 500)
      const jsonMode = modes[Math.min(i, modes.length - 1)]
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), attemptTimeoutMs)
      apiCalls++

      try {
        const content = await generateStreamText(client, model, config, jsonMode, controller.signal)
        clearTimeout(timeout)

        const result = tryParse(content, parse)
        if (result.data) return { ok: true, data: result.data }

        lastFailure = result.failure || 'parse'
        lastDetail = `model=${model}, jsonMode=${jsonMode}`
      } catch (err: unknown) {
        clearTimeout(timeout)
        recordAiCall(model, false)
        const error = err as { name?: string }
        if (error.name === 'AbortError') {
          lastFailure = 'timeout'
          lastDetail = `model=${model}`
          continue
        }

        const apiError = parseGeminiApiError(err)
        lastFailure = classifyApiError(apiError)
        lastDetail = `model=${model}, ${apiError.message}`
        console.error(`[gemini-json] stream failed (${lastDetail})`)

        if (lastFailure === 'model') break
        // Pro quotas are much smaller: drop to the fast chain instead of failing.
        if (lastFailure === 'quota' && tier === 'pro' && model === models[0]) { proBlockedUntil = Date.now() + PRO_COOLDOWN_MS; break }
        if (lastFailure === 'api_key' || lastFailure === 'quota' || lastFailure === 'billing') {
          return { ok: false, failure: lastFailure, detail: apiError.message }
        }
      }
    }
    if (apiCalls >= maxAttempts) break
  }

  return { ok: false, failure: lastFailure, detail: lastDetail }
}

function sanitizeDetail(detail: string): string {
  return detail.replace(/AIza[0-9A-Za-z_-]{10,}/g, '[redacted]').slice(0, 200)
}

export function geminiJsonFailureMessage(failure: GeminiJsonFailure, detail?: string): string {
  const hint = detail ? ` ${sanitizeDetail(detail)}` : ''

  switch (failure) {
    case 'timeout':
      return 'CV generation timed out, the AI took too long to respond. Please try again. If it keeps failing, shorten your work history or remove the job description.'
    case 'empty':
      return 'The AI returned an empty response. Please try again.'
    case 'parse':
      return 'The AI returned an invalid response. Please try again.'
    case 'api_key':
      return 'AI service unavailable, check GEMINI_API_KEY is valid and unrestricted for server use.'
    case 'quota':
      return 'AI quota exceeded. Please try again later.'
    case 'billing':
      return 'The AI service is temporarily unavailable (the account’s AI credits have run out). Please try again later.'
    case 'model':
      return `Google AI model unavailable.${hint || ' The app tried the primary model and fallbacks automatically.'}`
    case 'api':
      return `AI service error.${hint || ' Please try again in a moment.'}`
  }
}
