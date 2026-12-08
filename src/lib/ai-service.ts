import 'server-only'
import type { CapabilityReport, GenerateReportInput } from '@/types'
import { getGeminiClient, getGeminiModel } from '@/lib/gemini-client'
import { callGeminiJson } from '@/lib/gemini-json'
import { CAPABILITY_SYSTEM_PROMPT } from '@/lib/prompts/capability-system'
import { buildCapabilityUserPrompt } from '@/lib/prompts/capability-user'
import { getMockCapabilityReport } from '@/lib/mock-capability-report'

export async function generateCapabilityReport(
  input: GenerateReportInput
): Promise<CapabilityReport> {
  const client = getGeminiClient()

  if (!client) {
    console.log('[AI Service] No Gemini key — returning mock data')
    return getMockCapabilityReport()
  }

  const userPrompt = buildCapabilityUserPrompt(input)

  // The capability analysis is the foundation of everything else, so it runs on
  // the stronger model first and falls back to the fast chain (then demo data).
  const result = await callGeminiJson<CapabilityReport>(
    client,
    getGeminiModel(),
    {
      systemInstruction: CAPABILITY_SYSTEM_PROMPT,
      userPrompt,
      temperature: 0.6,
      maxOutputTokens: 8000,
      timeoutMs: 24_000,
      totalTimeoutMs: 57_000,
      maxAttempts: 3,
      tier: 'pro',
      firstModelTimeoutMs: 32_000,
      thinkingBudget: 1536,
    },
    raw => {
      const r = raw as Partial<CapabilityReport> | null
      return r && typeof r.capabilitySummary === 'string' && Array.isArray(r.coreCapabilities) && Array.isArray(r.careerPathways) && r.careerPathways.length
        ? (r as CapabilityReport)
        : null
    },
  )
  if (result.ok) return result.data
  console.error('[AI Service] Generation failed, falling back to demo data:', result.failure, result.detail)
  return getMockCapabilityReport()
}
