'use client'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Lightbulb, Mic, MicOff, Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react'
import { clsx } from 'clsx'
import { PageHeader } from '@/components/ui/PageHeader'
import { Btn } from '@/components/ui/Btn'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { PageGuide } from '@/components/motion/PageGuide'
import { AnimatedBar, ProgressRing } from '@/components/motion'
import { AiWorking } from '@/components/motion/AiWorking'
import { celebrate } from '@/components/motion/celebrate'
import { callAi } from '@/lib/ai-client'
import { useItems } from '@/lib/use-items'
import { useUserBasics } from '@/lib/use-user-basics'
import type { PracticeRecord } from '@/lib/records'

interface Q { q: string; type: string; tip: string }
interface Grade { score: number; verdict: string; strengths: string[]; improve: string[]; modelAnswer: string }

const FILLERS = ['um', 'uh', 'erm', 'like', 'you know', 'basically', 'sort of', 'kind of', 'actually']

type SR = { start: () => void; stop: () => void; onresult: (e: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] }) => void; onend: () => void; continuous: boolean; interimResults: boolean; lang: string }

function getRecognizer(): SR | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
  const C = w.SpeechRecognition || w.webkitSpeechRecognition
  return C ? new C() : null
}

export default function InterviewPage() {
  const basics = useUserBasics()
  const records = useItems<PracticeRecord>('practice')
  const [role, setRole] = useState('')
  const [jd, setJd] = useState('')
  const [qs, setQs] = useState<Q[]>([])
  const [idx, setIdx] = useState(0)
  const [answer, setAnswer] = useState('')
  const [grade, setGrade] = useState<Grade | null>(null)
  const [loading, setLoading] = useState('')
  const [error, setError] = useState('')
  const [listening, setListening] = useState(false)
  const [voiceOk, setVoiceOk] = useState(false)
  const [spokenSecs, setSpokenSecs] = useState(0)
  const recRef = useRef<SR | null>(null)
  const startRef = useRef(0)
  const scores = useRef<number[]>([])

  useEffect(() => { if (basics.topPathway && !role) setRole(basics.topPathway) }, [basics.topPathway]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setVoiceOk(!!getRecognizer()) }, [])

  const q = qs[idx]
  const words = answer.trim().split(/\s+/).filter(Boolean).length
  const fillerCount = FILLERS.reduce((n, f) => n + (answer.toLowerCase().match(new RegExp(`\\b${f}\\b`, 'g'))?.length || 0), 0)
  const wpm = spokenSecs > 5 ? Math.round(words / (spokenSecs / 60)) : 0

  const start = async () => {
    setLoading('q'); setError(''); setGrade(null)
    try {
      const { data } = await callAi<{ questions: Q[] }>('interview-questions', { role, jd, count: 6 })
      setQs(data.questions); setIdx(0); setAnswer(''); scores.current = []
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong') } finally { setLoading('') }
  }

  const speak = (text: string) => {
    try {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.rate = 0.98
      window.speechSynthesis.speak(u)
    } catch { /* not supported */ }
  }

  const toggleMic = () => {
    if (listening) { recRef.current?.stop(); return }
    const rec = getRecognizer()
    if (!rec) return
    rec.continuous = true
    rec.interimResults = false
    rec.lang = 'en-GB'
    const base = answer ? `${answer.trim()} ` : ''
    let finalText = ''
    rec.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) finalText += e.results[i][0].transcript + ' '
      setAnswer(base + finalText)
    }
    rec.onend = () => { setListening(false); setSpokenSecs(s => s + (Date.now() - startRef.current) / 1000) }
    recRef.current = rec
    startRef.current = Date.now()
    rec.start()
    setListening(true)
  }

  const submit = async () => {
    if (!q) return
    setLoading('g'); setError('')
    try {
      const { data } = await callAi<Grade>('grade', { task: `Interview question for a ${role} role: ${q.q}\nWhat a great answer includes: ${q.tip}`, rubric: 'Relevance; specific example (STAR); measurable result; confidence; ties back to the role', answer })
      setGrade(data)
      scores.current.push(data.score)
      await records.add({ capability: q.type, kind: 'interview', score: data.score, date: new Date().toISOString().slice(0, 10), title: q.q.slice(0, 80) })
      if (data.score >= 75) celebrate(null, 24)
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong') } finally { setLoading('') }
  }

  const next = () => { setIdx(i => i + 1); setAnswer(''); setGrade(null); setSpokenSecs(0) }
  const finished = qs.length > 0 && idx >= qs.length
  const avg = scores.current.length ? Math.round(scores.current.reduce((a, b) => a + b, 0) / scores.current.length) : 0

  return (
    <div className="page-shell-medium">
      <PageHeader eyebrow={<><Mic className="h-3.5 w-3.5" /> Interview practice</>} title="Practise out loud. Get better fast." subtitle="Real questions for your target role, including “why are you changing careers?” Speak or type, and get instant feedback." className="!mb-6" />
      <PageGuide
        id="interview"
        className="mb-6"
        title="Practising for interviews"
        encouragement="Saying it out loud three times makes it feel natural."
        steps={[
          { icon: <Play />, title: 'Start a practice round', text: 'Check the role (and paste the job advert if you have it), then press Start.' },
          { icon: <Volume2 />, title: 'Hear the question', text: 'Press the speaker to hear it read aloud, like a real interviewer.' },
          { icon: <Mic />, title: 'Answer out loud', text: 'Press the microphone and speak, your words appear as text. Or just type.' },
          { icon: <Sparkles />, title: 'Get feedback', text: 'See your score, what worked, what to add, and a strong example answer.' },
        ]}
      />

      {!qs.length && (
        <div className="card p-5" data-tour="interview-start">
          <label className="mb-1.5 block text-[14px] font-semibold">Role you’re interviewing for</label>
          <Input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Customer Success Manager" />
          <label className="mb-1.5 mt-4 block text-[14px] font-semibold">Job advert (optional)</label>
          <Textarea value={jd} onChange={e => setJd(e.target.value)} placeholder="Paste it for more realistic questions" />
          <Btn className="mt-4" onClick={start} loading={loading === 'q'} disabled={!role.trim()}><Play className="h-4 w-4" /> Start practice round</Btn>
          {!voiceOk && <p className="mt-3 text-[12.5px] text-slate">Tip: voice answers work in Chrome and Edge. You can always type instead.</p>}
        </div>
      )}
      {loading === 'q' && <div className="card mt-4 py-8 text-center"><AiWorking size={110} /><p className="mt-3 text-sm text-slate">Preparing your questions…</p></div>}
      {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {q && !finished && (
        <div>
          <div className="mb-3 flex gap-1.5">
            {qs.map((_, i) => <span key={i} className={clsx('h-1.5 flex-1 rounded-full', i < idx ? 'bg-brand-600' : i === idx ? 'bg-brand-300' : 'bg-[#DCE6F5]')} />)}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={idx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="card overflow-hidden">
              <div className="bg-ink-gradient p-5 text-white">
                <div className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-wider text-white/80"><span>Question {idx + 1} of {qs.length} · {q.type}</span>
                  <button type="button" onClick={() => speak(q.q)} className="inline-flex items-center gap-1 rounded-full border-none bg-white/15 px-3 py-1 text-[12px] font-semibold text-white cursor-pointer hover:bg-white/25"><Volume2 className="h-3.5 w-3.5" /> Read aloud</button>
                </div>
                <div className="mt-2 font-display text-[21px] font-bold leading-snug">{q.q}</div>
              </div>
              <div className="p-5">
                <div className="relative">
                  <Textarea className="min-h-[180px] pr-14" value={answer} onChange={e => setAnswer(e.target.value)} placeholder={voiceOk ? 'Press the microphone and speak, or type your answer…' : 'Type your answer…'} />
                  {voiceOk && (
                    <button type="button" onClick={toggleMic} aria-label={listening ? 'Stop recording' : 'Start recording'} className={clsx('absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border-none text-white cursor-pointer', listening ? 'bg-red-500' : 'bg-brand-gradient')}>
                      {listening && <span className="absolute inset-0 rounded-full bg-red-500 animate-ping2" />}
                      {listening ? <MicOff className="relative h-5 w-5" /> : <Mic className="relative h-5 w-5" />}
                    </button>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-3 text-[12px] text-slate">
                  <span>{words} words {words > 0 && words < 80 ? '· aim for 150 to 250' : ''}</span>
                  {fillerCount > 0 && <span className="text-amber-700">{fillerCount} filler word{fillerCount > 1 ? 's' : ''}</span>}
                  {wpm > 0 && <span className={wpm > 170 ? 'text-amber-700' : ''}>{wpm} words/min {wpm > 170 ? '· slow down a little' : '· good pace'}</span>}
                </div>
                <details className="mt-3 text-[13px]"><summary className="cursor-pointer font-semibold text-brand-700"><Lightbulb className="mr-1 inline h-4 w-4" />Hint</summary><p className="mt-1 text-slate">{q.tip}</p></details>
                <div className="mt-4 flex flex-wrap gap-2">
                  {!grade && <Btn onClick={submit} loading={loading === 'g'} disabled={words < 10}>Get feedback</Btn>}
                  {grade && <Btn onClick={next}>{idx + 1 < qs.length ? <>Next question <ArrowRight className="h-4 w-4" /></> : 'Finish round'}</Btn>}
                  {grade && <Btn variant="ghost" onClick={() => { setGrade(null); setAnswer(''); setSpokenSecs(0) }}><RotateCcw className="h-4 w-4" /> Try again</Btn>}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          {grade && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card mt-4 p-5">
              <div className="flex items-center gap-4"><ProgressRing value={grade.score} size={84} sublabel="score" /><div className="font-display text-[16px] font-bold">{grade.verdict}</div></div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-emerald-50 p-3.5"><div className="mb-1 text-[12px] font-bold uppercase text-emerald-700">Strong</div>{grade.strengths.map(s => <p key={s} className="m-0 text-[13.5px]">✓ {s}</p>)}</div>
                <div className="rounded-xl bg-amber-50 p-3.5"><div className="mb-1 text-[12px] font-bold uppercase text-amber-700">Add this</div>{grade.improve.map(s => <p key={s} className="m-0 text-[13.5px]">→ {s}</p>)}</div>
              </div>
              {grade.modelAnswer && <details className="mt-3"><summary className="cursor-pointer text-[13.5px] font-semibold text-brand-700">See a strong example answer</summary><p className="mt-2 whitespace-pre-line rounded-xl bg-canvas p-3.5 text-[13.5px]">{grade.modelAnswer}</p></details>}
            </motion.div>
          )}
        </div>
      )}

      {finished && (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="card p-8 text-center">
          <ProgressRing value={avg} size={120} sublabel="round average" />
          <div className="mt-4 font-display text-[22px] font-extrabold">Round complete!</div>
          <p className="mt-1 text-slate">{avg >= 75 ? 'Excellent, you’re interview-ready for this role.' : avg >= 55 ? 'Solid. Another round will sharpen it further.' : 'Good start. Build a few STAR stories and try again.'}</p>
          <div className="mx-auto mt-4 max-w-[320px] space-y-2">{scores.current.map((s, i) => <div key={i} className="flex items-center gap-2 text-[12px]"><span className="w-6">Q{i + 1}</span><AnimatedBar value={s} height={6} /><b className="w-7 text-right">{s}</b></div>)}</div>
          <div className="mt-5 flex justify-center gap-2"><Btn onClick={start}><RotateCcw className="h-4 w-4" /> New round</Btn><Btn variant="outline" onClick={() => { setQs([]); setIdx(0) }}>Change role</Btn></div>
        </motion.div>
      )}
    </div>
  )
}
