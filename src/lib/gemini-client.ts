import 'server-only'
import { GoogleGenAI } from '@google/genai'

// Pinned so quality is reproducible (and eval reports comparable); the
// "-latest" aliases are fallbacks in case a pinned model is retired.
// Note: "gemini-2.5-flash" is now served by a Flash-Lite model, so it is last.
const DEFAULT_MODEL = 'gemini-3.8-flash'

const FALLBACK_MODELS = [
  'gemini-3.8-flash',
  'gemini-flash-latest',
  'gemini-2.5-flash',
  'gemini-flash-lite-latest',
]

export function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) return null
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
}

function normalizeModelName(model: string): string {
  return model.trim().replace(/^models\//, '')
}

/** Whether GEMINI_MODEL is explicitly set in the environment. */
export function isGeminiModelConfigured(): boolean {
  return Boolean(process.env.GEMINI_MODEL?.trim())
}

/** Primary model from env, defaulting to gemini-3.8-flash. */
export function getGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim()
  return normalizeModelName(configured || DEFAULT_MODEL)
}

/**
 * Model tiers. "pro" is used for high-stakes work (capability analysis, CVs,
 * credentials, negotiation) and falls back to the fast chain if it is slow or
 * unavailable. Set GEMINI_MODEL_PRO=off to use the fast model everywhere.
 */
export type ModelTier = 'pro' | 'fast'
const DEFAULT_PRO_MODEL = 'gemini-3.1-pro-preview'

export function getProModel(): string | null {
  const configured = process.env.GEMINI_MODEL_PRO?.trim()
  if (configured && configured.toLowerCase() === 'off') return null
  return normalizeModelName(configured || DEFAULT_PRO_MODEL)
}

/** Models to try in order when the primary model fails. */
export function getGeminiModelCandidates(tier: ModelTier = 'fast'): string[] {
  const primary = getGeminiModel()
  const fast = [primary, ...FALLBACK_MODELS.filter(m => m !== primary)]
  if (tier !== 'pro') return fast
  const pro = getProModel()
  return pro ? [pro, ...fast.filter(m => m !== pro)] : fast
}
