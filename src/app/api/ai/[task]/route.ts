import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { aiJson, contextBlock, getUserContext, type UserContext } from '@/lib/tools/server'

export const maxDuration = 60

const STYLE = `You are Youbility's career-change coach: warm, honest, specific and practical. Plain English. Never invent facts about the user. Return ONLY valid JSON.`

type Body = Record<string, unknown>
type Task = {
  limit: number
  build: (body: Body, ctx: UserContext) => { system: string; user: string }
  parse: (raw: unknown) => unknown | null
  /** used when no AI key is configured */
  demo: (body: Body) => unknown
}

const s = (v: unknown, max = 4000) => String(v ?? '').slice(0, max)
const obj = (raw: unknown) => (raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null)

const TASKS: Record<string, Task> = {
  // Weekly check-in → coach reply
  checkin: {
    limit: 20,
    build: (b, ctx) => ({
      system: `${STYLE}\nThe user just did a weekly check-in (confidence and energy 1-5). If confidence <= 2 or energy <= 2, be extra gentle and shrink the plan. Return {"message": string (3-5 sentences, personal), "actions": string[] (exactly 3 small, specific actions for this week), "tone": "celebrate"|"steady"|"gentle"}.`,
      user: `CHECK-IN:\nConfidence: ${s(b.confidence)}/5\nEnergy: ${s(b.energy)}/5\nWins: ${s(b.wins)}\nBlockers: ${s(b.blockers)}\nRecent history: ${s(b.history, 1500)}\n\nPROFILE:\n${contextBlock(ctx, ['pathways', 'role'])}`,
    }),
    parse: raw => {
      const o = obj(raw)
      return o && o.message && Array.isArray(o.actions) ? { message: s(o.message), actions: (o.actions as unknown[]).map(x => s(x)).slice(0, 3), tone: s(o.tone) || 'steady' } : null
    },
    demo: () => ({ message: 'Thanks for checking in, showing up every week is what makes the difference. (Demo reply: add a GEMINI_API_KEY for personal coaching.)', actions: ['Spend 15 minutes on your current sprint task', 'Send one networking message', 'Save one job to your tracker'], tone: 'steady' }),
  },

  // 30-day sprint plan
  sprint: {
    limit: 10,
    build: (b, ctx) => ({
      system: `${STYLE}\nCreate a 30-day skill sprint: one focused task per day, 10-20 minutes each, building toward a small portfolio project. Use free resources where possible and name real, well-known ones. Return {"days":[{"day":number,"task":string,"minutes":number}] (exactly 30), "project": string (the end project, 1-2 sentences)}.`,
      user: `SKILL: ${s(b.skill)}\nTARGET ROLE: ${s(b.pathway)}\n\n${contextBlock(ctx, ['role'])}`,
    }),
    parse: raw => {
      const o = obj(raw)
      const days = Array.isArray(o?.days) ? (o!.days as unknown[]).map((d, i) => { const x = obj(d) || {}; return { day: i + 1, task: s(x.task), minutes: Math.max(5, Math.min(45, Number(x.minutes) || 15)), done: false } }).filter(d => d.task) : []
      return days.length >= 20 ? { days: days.slice(0, 30), project: s(o!.project) } : null
    },
    demo: b => ({ days: Array.from({ length: 30 }, (_, i) => ({ day: i + 1, task: `Day ${i + 1}: practise ${s(b.skill) || 'your skill'} for 15 minutes (demo plan)`, minutes: 15, done: false })), project: 'Build a small piece of work that shows the skill (demo).' }),
  },

  // "Try the job" simulation: generate a task
  'sim-task': {
    limit: 15,
    build: (b, ctx) => ({
      system: `${STYLE}\nDesign a realistic 20-30 minute work simulation for someone exploring the target role. It must be doable in a text box with no special software. Return {"title": string, "scenario": string (realistic workplace context, 80-140 words), "brief": string (exactly what to produce), "capability": string (the main capability tested), "rubric": string[] (4-5 criteria employers would use), "timeMinutes": number}.`,
      user: `TARGET ROLE: ${s(b.pathway)}\nFOCUS (optional): ${s(b.focus)}\n\n${contextBlock(ctx, ['role', 'profile']).slice(0, 2500)}`,
    }),
    parse: raw => {
      const o = obj(raw)
      return o && o.scenario && o.brief ? { title: s(o.title), scenario: s(o.scenario), brief: s(o.brief), capability: s(o.capability), rubric: Array.isArray(o.rubric) ? (o.rubric as unknown[]).map(x => s(x)) : [], timeMinutes: Number(o.timeMinutes) || 25 } : null
    },
    demo: b => ({ title: `${s(b.pathway) || 'Role'} simulation (demo)`, scenario: 'Your manager forwards an email from an unhappy client and asks you to propose a fix by end of day.', brief: 'Write a short reply to the client and a three-point plan for your manager.', capability: 'Problem solving', rubric: ['Clarity', 'Empathy', 'Practical plan', 'Professional tone'], timeMinutes: 20 }),
  },

  // Grade a simulation or drill answer
  grade: {
    limit: 30,
    build: b => ({
      system: `${STYLE}\nYou are grading a practice answer like a fair hiring manager. Score 0-100 (70+ = would impress in a real job). Return {"score": number, "verdict": string (one line), "strengths": string[] (2-3), "improve": string[] (2-3, specific), "modelAnswer": string (a strong example answer, concise), "rubricScores": [{"criterion": string, "score": number 0-100}]}.`,
      user: `TASK:\n${s(b.task, 3000)}\n\nRUBRIC: ${s(b.rubric, 800)}\n\nANSWER:\n${s(b.answer, 6000)}`,
    }),
    parse: raw => {
      const o = obj(raw)
      if (!o || o.score == null) return null
      const arr = (v: unknown) => (Array.isArray(v) ? (v as unknown[]).map(x => s(x)) : [])
      return {
        score: Math.max(0, Math.min(100, Math.round(Number(o.score)))),
        verdict: s(o.verdict),
        strengths: arr(o.strengths),
        improve: arr(o.improve),
        modelAnswer: s(o.modelAnswer),
        rubricScores: Array.isArray(o.rubricScores) ? (o.rubricScores as unknown[]).map(r => { const x = obj(r) || {}; return { criterion: s(x.criterion), score: Math.max(0, Math.min(100, Number(x.score) || 0)) } }) : [],
      }
    },
    demo: () => ({ score: 68, verdict: 'Demo feedback, add a GEMINI_API_KEY for real grading.', strengths: ['Clear structure'], improve: ['Add a specific example', 'Quantify the result'], modelAnswer: 'A strong answer would appear here.', rubricScores: [] }),
  },

  // Daily drill: 3 quick questions on a capability gap
  drill: {
    limit: 30,
    build: (b, ctx) => ({
      system: `${STYLE}\nCreate a 5-minute daily practice drill: 3 short scenario questions that build the given capability, each answerable in 2-4 sentences. Vary them. Return {"capability": string, "questions": [{"q": string, "hint": string}]}.`,
      user: `CAPABILITY TO BUILD: ${s(b.capability)}\nTARGET ROLE: ${s(b.pathway)}\n${contextBlock(ctx, ['role'])}`,
    }),
    parse: raw => {
      const o = obj(raw)
      const qs = Array.isArray(o?.questions) ? (o!.questions as unknown[]).map(q => { const x = obj(q) || {}; return { q: s(x.q), hint: s(x.hint) } }).filter(x => x.q) : []
      return qs.length ? { capability: s(o!.capability), questions: qs.slice(0, 3) } : null
    },
    demo: b => ({ capability: s(b.capability) || 'Communication', questions: [{ q: 'A colleague misunderstood your instructions. How do you fix it? (demo)', hint: 'Own it, clarify, confirm.' }, { q: 'Explain a complex idea to a beginner in three sentences. (demo)', hint: 'Analogy + example.' }, { q: 'Your plan is challenged in a meeting. What do you say? (demo)', hint: 'Acknowledge, evidence, invite.' }] }),
  },

  // Interview questions for a role
  'interview-questions': {
    limit: 15,
    build: (b, ctx) => ({
      system: `${STYLE}\nGenerate realistic interview questions for a career-changer applying to the role. Always include "Why are you changing careers?" and at least one competency question per key capability. Return {"questions": [{"q": string, "type": "motivation"|"competency"|"technical"|"scenario", "tip": string (what a great answer includes)}]} with ${Math.min(10, Math.max(3, Number(b.count) || 6))} questions.`,
      user: `ROLE: ${s(b.role)}\nJOB AD (optional): ${s(b.jd, 3000)}\n\n${contextBlock(ctx, ['profile', 'role']).slice(0, 3000)}`,
    }),
    parse: raw => {
      const o = obj(raw)
      const qs = Array.isArray(o?.questions) ? (o!.questions as unknown[]).map(q => { const x = obj(q) || {}; return { q: s(x.q), type: s(x.type) || 'competency', tip: s(x.tip) } }).filter(x => x.q) : []
      return qs.length ? { questions: qs } : null
    },
    demo: () => ({ questions: [{ q: 'Why are you changing careers? (demo)', type: 'motivation', tip: 'Pull, not push: what draws you, plus proof you can do it.' }, { q: 'Tell me about a time you handled a difficult stakeholder. (demo)', type: 'competency', tip: 'Use a STAR story with a measurable result.' }] }),
  },
}

export async function POST(req: NextRequest, { params }: { params: { task: string } }) {
  const task = TASKS[params.task]
  if (!task) return NextResponse.json({ error: 'Unknown task' }, { status: 404 })
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })
  const rl = rateLimit(`ai:${params.task}:${user.id}`, task.limit, 60 * 60 * 1000)
  if (!rl.allowed) return NextResponse.json({ error: `Limit reached for now, try again in ${Math.ceil(rl.retryAfter / 60)} minutes.` }, { status: 429 })

  let body: Body = {}
  try { body = await req.json() } catch { /* empty body */ }
  const ctx = await getUserContext(supabase, user.id)
  const { system, user: prompt } = task.build(body, ctx)
  const res = await aiJson(system, prompt, task.parse, { temperature: 0.6, maxOutputTokens: 5000 })
  if (!res.ok) {
    if (res.noKey) return NextResponse.json({ data: task.demo(body), demo: true })
    return NextResponse.json({ error: res.error }, { status: 502 })
  }
  return NextResponse.json({ data: res.data })
}
