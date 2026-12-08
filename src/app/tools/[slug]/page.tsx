'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, BookmarkPlus, Check, Download, Lightbulb, RefreshCw, Sparkles } from 'lucide-react'
import { TOOL_MAP } from '@/lib/tools/registry'
import { CATEGORY_META, type Section, type ToolResult } from '@/lib/tools/types'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { FieldInput } from '@/components/tools/ToolForm'
import { ToolOutput } from '@/components/tools/ToolOutput'
import { ToolIcon } from '@/components/tools/icons'
import { AiWorking } from '@/components/motion/AiWorking'
import { celebrate } from '@/components/motion/celebrate'
import { useItems } from '@/lib/use-items'
import { useUserBasics } from '@/lib/use-user-basics'
import { printDocument, safeFilename } from '@/lib/export/print'
import { resultToHtml } from '@/lib/export/result-html'
import type { SavedResult, Story } from '@/lib/records'
import type { BrainFact } from '@/lib/brain-types'
import { inputsToText, learnFromText } from '@/lib/brain-client'
import { FeedbackBar } from '@/components/ai/FeedbackBar'
import { BrainLearned } from '@/components/brain/BrainLearned'




export default function ToolPage({ params }: { params: { slug: string } }) {
  const tool = TOOL_MAP[params.slug]
  if (!tool) notFound()

  const basics = useUserBasics()
  const [inputs, setInputs] = useState<Record<string, unknown>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<ToolResult | null>(null)
  const [saved, setSaved] = useState(false)
  const [storySaved, setStorySaved] = useState(false)
  const [learned, setLearned] = useState<BrainFact[]>([])
  const [runId, setRunId] = useState(0)
  const library = useItems<SavedResult>('tool_result')
  const stories = useItems<Story>('story')
  const resultRef = useRef<HTMLDivElement>(null)

  // Prefill from profile once
  useEffect(() => {
    if (!basics.ready) return
    setInputs(prev => {
      const next = { ...prev }
      for (const f of tool.fields) {
        if (next[f.name] != null) continue
        if (f.prefill === 'topPathway' && basics.topPathway) next[f.name] = basics.topPathway
        if (f.prefill === 'role' && basics.role) next[f.name] = basics.role
        if (f.prefill === 'pathway2' && basics.pathways[1]) next[f.name] = basics.pathways[1].title
        if (f.prefill === 'pathway3' && basics.pathways[2]) next[f.name] = basics.pathways[2].title
      }
      return next
    })
  }, [basics.ready, basics.topPathway, basics.role, basics.pathways, tool.fields])

  const run = async () => {
    setError('')
    for (const f of tool.fields) {
      const v = inputs[f.name]
      if (f.required && (v == null || v === '' || (Array.isArray(v) && !v.length))) {
        setError(`Please fill in “${f.label}”.`)
        return
      }
    }
    setLoading(true)
    setResult(null)
    setSaved(false)
    setStorySaved(false)
    setLearned([])
    try {
      const res = await fetch(`/api/tools/${tool.slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Something went wrong. Please try again.')
      setResult(json.result)
      setRunId(n => n + 1)
      // Let the Brain learn from what the user typed (in the background)
      if (!json.result?.demo) learnFromText(tool.title, inputsToText(tool.fields, inputs)).then(setLearned)
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const save = async () => {
    if (!result) return
    await library.add({ tool: tool.slug, title: result.title, result })
    setSaved(true)
    celebrate(null, 16)
  }

  const storySection = result?.sections.find((s): s is Extract<Section, { type: 'story' }> => s.type === 'story')
  const saveStory = async () => {
    if (!storySection) return
    await stories.add({
      title: storySection.capability ? `${storySection.capability} story` : result?.title || 'Story',
      situation: storySection.situation,
      task: storySection.task,
      action: storySection.action,
      result: storySection.result,
      capability: storySection.capability,
    })
    setStorySaved(true)
    celebrate(null, 20)
  }

  return (
    <div className="page-shell-medium">
      <Link href="/tools" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate no-underline hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" /> All tools
      </Link>
      <PageHeader
        eyebrow={<><ToolIcon name={tool.icon} className="h-3.5 w-3.5" /> {CATEGORY_META[tool.category].label}</>}
        title={tool.title}
        subtitle={tool.tagline}
        className="!mb-6"
      />

      <div className="card mb-6 p-5 sm:p-6" data-tour="tool-form">
        <div className="mb-5 flex gap-3 rounded-xl bg-brand-50/70 p-3.5 text-[14px] leading-relaxed text-brand-900">
          <Lightbulb className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-600" />
          <span>{tool.howTo}</span>
        </div>
        <div className="space-y-5">
          {tool.fields.map(f => (
            <div key={f.name}>
              <label className="mb-2 block text-[14.5px] font-semibold text-ink">
                {f.label} {f.required && <span className="text-brand-600">*</span>}
              </label>
              <FieldInput f={f} value={inputs[f.name]} onChange={v => setInputs(prev => ({ ...prev, [f.name]: v }))} />
              {f.help && <p className="mt-1.5 text-[12.5px] text-slate">{f.help}</p>}
            </div>
          ))}
        </div>
        {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <div className="mt-6 flex flex-wrap gap-2">
          <Btn onClick={run} loading={loading} data-tour="tool-run">
            {!loading && <Sparkles className="h-4 w-4" />} {result ? 'Run again' : tool.cta || 'Generate'}
          </Btn>
          {result && (
            <Btn variant="ghost" onClick={() => { setResult(null); setInputs({}) }}>
              <RefreshCw className="h-4 w-4" /> Start over
            </Btn>
          )}
        </div>
      </div>

      {loading && (
        <div className="card mb-6 py-10 text-center">
          <AiWorking size={130} />
          <p className="mt-5 font-display text-[17px] font-bold">Working on it…</p>
          <p className="mt-1 text-sm text-slate">This usually takes 10 to 30 seconds.</p>
        </div>
      )}

      <div ref={resultRef} className="scroll-mt-24">
        {result && (
          <>
            <div className="mb-5 flex flex-wrap gap-2" data-tour="tool-actions">
              <Btn size="sm" onClick={save} disabled={saved}>
                {saved ? <><Check className="h-4 w-4" /> Saved to library</> : <><BookmarkPlus className="h-4 w-4" /> Save to my library</>}
              </Btn>
              <Btn size="sm" variant="outline" onClick={() => printDocument(resultToHtml(tool.title, result), safeFilename(`Youbility ${tool.title}`))}>
                <Download className="h-4 w-4" /> Download PDF
              </Btn>
              {storySection && (
                <Btn size="sm" variant="outline" onClick={saveStory} disabled={storySaved}>
                  {storySaved ? <><Check className="h-4 w-4" /> In your story bank</> : <>Add to story bank</>}
                </Btn>
              )}
              {tool.slug === 'job-tailor' && (
                <Link href="/cv-builder"><Btn size="sm" variant="outline">Open full CV Builder</Btn></Link>
              )}
            </div>
            <ToolOutput result={result} />
            <BrainLearned facts={learned} />
            {!result.demo && <FeedbackBar key={runId} tool={tool.slug} resultTitle={result.title} promptVersion={result.promptVersion} />}
          </>
        )}
      </div>
    </div>
  )
}
