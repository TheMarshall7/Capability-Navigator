'use client'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Heart, ListChecks, Sparkles, Wand2 } from 'lucide-react'
import { PageGuide } from '@/components/motion/PageGuide'

const ENCOURAGEMENT = [
  'Let’s start with the basics',
  'Nice, now the fun part',
  'You’re doing great',
  'This is where hidden strengths show up',
  'Over halfway there',
  'Almost done',
  'Last section, finish strong',
]
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-browser'
import { Btn } from '@/components/ui/Btn'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { ProgressBar } from '@/components/ui/ProgressBar'

const SECTIONS = [
  { title: 'Basic Career Context', qs: [
    { k: 'role', l: 'What is your current or most recent role?', t: 'text', ph: 'e.g. Secondary School Teacher' },
    { k: 'years', l: 'How many years of work experience do you have?', t: 'radio', opts: ['Less than 1 year', '1 to 3 years', '4 to 7 years', '8 to 15 years', '15+ years'] },
    { k: 'situation', l: 'Which best describes your current situation?', t: 'radio', opts: ['I am happy but curious about future options', 'I want progression in my current field', 'I want a career change', 'I am returning to work', 'I am a student or graduate', 'I am unemployed', 'I feel stuck and unsure what comes next'] },
    { k: 'city', l: 'Where are you based?', t: 'text', ph: 'City, Country' },
    { k: 'arrangements', l: 'What working arrangements would you consider?', t: 'multi', opts: ['Remote', 'Hybrid', 'Office-based', 'Flexible hours', 'Part-time', 'Full-time', 'Freelance/contract', 'I am open to anything'] },
  ]},
  { title: 'Aspiration & Direction', qs: [
    { k: 'fiveYears', l: 'If you could be doing any kind of work in 5 years, what would it be?', t: 'area', ph: 'Describe freely, no wrong answers.' },
    { k: 'curious', l: 'Are there any careers, industries or fields you are curious about?', t: 'area', ph: 'Even vague curiosity is useful.' },
    { k: 'matters', l: 'What matters most to you in your next chapter?', t: 'multi', max: 3, opts: ['Higher salary', 'Better work-life balance', 'More meaningful work', 'More creativity', 'More stability', 'More flexibility', 'More responsibility', 'More independence', 'Learning and growth', 'Leadership opportunities', 'Starting my own business', 'Escaping my current industry'] },
  ]},
  { title: 'Energy & Motivation', qs: [
    { k: 'energises', l: 'Which activities give you energy?', t: 'multi', max: 5, opts: ['Solving problems', 'Helping people', 'Teaching or explaining', 'Building things', 'Creating things', 'Leading teams', 'Organising work', 'Researching ideas', 'Analysing data', 'Selling or persuading', 'Writing', 'Designing', 'Fixing things', 'Learning new skills', 'Working with technology', 'Supporting others', 'Managing projects', 'Performing or presenting'] },
    { k: 'drains', l: 'Which activities drain your energy?', t: 'multi', max: 5, opts: ['Solving problems', 'Helping people', 'Teaching or explaining', 'Building things', 'Creating things', 'Leading teams', 'Organising work', 'Researching ideas', 'Analysing data', 'Selling or persuading', 'Writing', 'Designing', 'Fixing things', 'Learning new skills', 'Working with technology', 'Supporting others', 'Managing projects', 'Performing or presenting'] },
    { k: 'proud', l: 'At work, what are you most proud of?', t: 'area', ph: 'A project, a moment, an impact.' },
    { k: 'helpWith', l: 'What do people regularly come to you for help with?', t: 'area', ph: 'Colleagues, friends, family, what do they instinctively ask you for?' },
  ]},
  { title: 'Hobbies & Hidden Capabilities', qs: [
    { k: 'hobbies', l: 'What hobbies, interests or passions do you regularly spend time on?', t: 'area', ph: 'Be specific, the more detail the better.' },
    { k: 'projects', l: 'Have you worked on any personal, creative, or side projects outside your main job?', t: 'area', ph: 'Anything counts, no matter how informal.' },
    { k: 'volunteer', l: 'Do you volunteer, coach, mentor, organise or contribute to any communities?', t: 'area', ph: 'Any community involvement, paid or unpaid.' },
    { k: 'selfLearn', l: 'What topics do you find yourself learning about even when nobody is paying you?', t: 'area', ph: 'YouTube rabbit holes, books, podcasts, what do you seek out?' },
    { k: 'moneyNoObject', l: 'If money was not a factor, how would you spend your working week?', t: 'area', ph: "Don't filter this answer." },
  ]},
  { title: 'Work Style', qs: [
    { k: 'environment', l: 'What kind of environment suits you best?', t: 'radio', opts: ['Highly structured', 'Mostly structured', 'Balanced', 'Mostly flexible', 'Highly flexible'] },
    { k: 'workPref', l: 'How do you prefer to work?', t: 'radio', opts: ['Mostly alone', 'In a small team', 'In a large team', 'Leading others', 'A mixture'] },
    { k: 'uncertainty', l: 'How comfortable are you with uncertainty? (1 = prefer stability, 5 = enjoy ambiguity)', t: 'scale' },
    { k: 'personality', l: 'Which sounds most like you?', t: 'radio', opts: ['Planner', 'Improviser', 'A mixture of both'] },
  ]},
  { title: 'Change & Upskilling', qs: [
    { k: 'openToRetrain', l: 'How open are you to retraining or upskilling?', t: 'radio', opts: ['Not open right now', 'Slightly open', 'Open if the path is clear', 'Very open', 'I am ready to retrain seriously'] },
    { k: 'learningTime', l: 'How much time could you realistically dedicate to learning each week?', t: 'radio', opts: ['Less than 1 hour', '1 to 3 hours', '4 to 7 hours', '8 to 15 hours', '15+ hours'] },
    { k: 'salaryStep', l: 'Would you take a temporary step back in salary or seniority to move toward work you really want?', t: 'radio', opts: ['Yes', 'No', 'Maybe', 'It depends on the opportunity'] },
    { k: 'timeline', l: 'Which best describes your timeline?', t: 'radio', opts: ['I need a new job immediately', 'I can spend 3 to 6 months preparing', 'I can spend 6 to 12 months retraining', 'I am planning for the long term'] },
  ]},
  { title: 'Self-Perception', qs: [
    { k: 'betterThanMost', l: 'What do you think you are better at than most people?', t: 'area', ph: "Don't be modest, this is important." },
    { k: 'overlooked', l: 'What strength or capability do you think is most overlooked in your current or previous roles?', t: 'area', ph: 'What do you wish people noticed more?' },
    { k: 'idealFuture', l: 'If you had to describe your ideal future in one sentence, what would it be?', t: 'area', ph: 'One sentence. Don\'t overthink it.' },
  ]},
]

type Answers = Record<string, string | string[] | number>

function Field({ q, val, onChange }: { q: typeof SECTIONS[0]['qs'][0]; val: any; onChange: (v: any) => void }) {
  if (q.t === 'text') return <Input placeholder={'ph' in q ? q.ph : undefined} value={val || ''} onChange={e => onChange(e.target.value)} />
  if (q.t === 'area') return <Textarea placeholder={'ph' in q ? q.ph : undefined} value={val || ''} onChange={e => onChange(e.target.value)} />
  if (q.t === 'radio') return (
    <div className="flex flex-col gap-2">
      {q.opts!.map(o => (
        <label key={o} onClick={() => onChange(o)}
          className="flex items-center gap-3 px-4 py-3 border rounded-xl cursor-pointer transition-all"
          style={{ borderColor: val === o ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-line))', background: val === o ? 'rgb(var(--yb-50))' : '#fff' }}>
          <input type="radio" checked={val === o} onChange={() => {}} style={{ accentColor: 'rgb(var(--yb-600))' }} />
          <span className="text-[15px]">{o}</span>
        </label>
      ))}
    </div>
  )
  if (q.t === 'multi') {
    const vs: string[] = val || []
    const toggle = (o: string) => {
      const next = vs.includes(o) ? vs.filter(x => x !== o) : [...vs, o]
      if (!(q as any).max || next.length <= (q as any).max) onChange(next)
    }
    return (
      <div className="flex flex-wrap gap-2">
        {q.opts!.map(o => {
          const sel = vs.includes(o)
          return <div key={o} onClick={() => toggle(o)}
            className="px-4 py-2 rounded-full cursor-pointer text-sm transition-all"
            style={{ border: `1.5px solid ${sel ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-line))'}`, background: sel ? 'rgb(var(--yb-50))' : '#fff', color: sel ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-slate))', fontWeight: sel ? 600 : 400 }}>{o}</div>
        })}
      </div>
    )
  }
  if (q.t === 'scale') {
    const v = val || 3
    return (
      <div>
        <div className="flex gap-3 mb-2">
          {[1, 2, 3, 4, 5].map(n => (
            <div key={n} onClick={() => onChange(n)}
              className="w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer font-semibold transition-all"
              style={{ border: `1.5px solid ${v === n ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-line))'}`, background: v === n ? 'rgb(var(--yb-600))' : '#fff', color: v === n ? '#fff' : 'rgb(var(--yb-slate))' }}>
              {n}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-yb-slate"><span>Prefer stability</span><span>Enjoy ambiguity</span></div>
      </div>
    )
  }
  return null
}

export default function QuestionnairePage() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  // Load existing answers
  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data } = await supabase.from('questionnaire_answers').select('question_key, answer_value').eq('user_id', user.id)
      if (data?.length) {
        const loaded: Answers = {}
        data.forEach(r => {
          try { loaded[r.question_key] = JSON.parse(r.answer_value) }
          catch { loaded[r.question_key] = r.answer_value }
        })
        setAnswers(loaded)
      }
    })
  }, [])

  const saveSection = async (nextStep: number | null) => {
    setSaving(true)
    setError('')
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const section = SECTIONS[step]
      const rows = section.qs
        .filter(q => answers[q.k] !== undefined && answers[q.k] !== '')
        .map(q => ({
          user_id: user.id,
          question_key: q.k,
          answer_value: JSON.stringify(answers[q.k]),
        }))

      if (rows.length) {
        // Upsert answers using question_key as conflict target
        for (const row of rows) {
          await supabase.from('questionnaire_answers').upsert(row, { onConflict: 'user_id,question_key' })
        }
      }

      if (nextStep === null) {
        router.push('/generating')
      } else {
        setStep(nextStep)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } catch (err: any) {
      setError('Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const section = SECTIONS[step]
  const answeredInSection = section.qs.filter(q => {
    const v = answers[q.k]
    return v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)
  }).length
  const cheer = ENCOURAGEMENT[step % ENCOURAGEMENT.length]

  return (
    <div className="page-shell-narrow">
      {step === 0 && (
        <PageGuide
          id="questionnaire"
          className="mb-7"
          title="The questions your CV can’t answer"
          encouragement="About 20 minutes, your progress saves each section."
          steps={[
            { icon: <ListChecks />, title: 'Seven short sections', text: 'Career context, goals, energy, hobbies, work style, change and self-perception.' },
            { icon: <Heart />, title: 'Answer honestly, not perfectly', text: 'There are no right answers. Gut reactions often reveal the most.' },
            { icon: <Sparkles />, title: 'Hobbies count', text: 'Side projects and interests are real evidence of capability, don’t skip them.' },
            { icon: <Wand2 />, title: 'Generate your profile', text: 'At the end, Youbility builds your capability profile and pathways in about 30 seconds.' },
          ]}
        />
      )}

      <div className="relative mb-8 overflow-hidden rounded-2xl bg-ink-gradient p-5 text-white shadow-[0_20px_50px_-28px_rgb(var(--yb-ink)/.7)]">
        <div className="absolute inset-0 opacity-[0.1] [background-image:radial-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="relative mb-3 flex items-center justify-between">
          <span className="text-[13px] font-semibold">Section {step + 1} of {SECTIONS.length}</span>
          <span className="text-[13px] font-semibold text-brand-200">{Math.round((step / SECTIONS.length) * 100)}% complete</span>
        </div>
        <div className="relative flex gap-1.5">
          {SECTIONS.map((_, i) => (
            <div key={i} className="h-2 flex-1 overflow-hidden rounded-full bg-white/15">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-yb-300 to-yb-cyan"
                initial={false}
                animate={{ width: i < step ? '100%' : i === step ? `${Math.max(8, (answeredInSection / section.qs.length) * 100)}%` : '0%' }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="eyebrow">{cheer}</div>
          <h2 className="mt-2 mb-7 font-display text-[26px] font-bold tracking-tight">{section.title}</h2>

          <div className="flex flex-col gap-5">
            {section.qs.map((q, qi) => {
              const v = answers[q.k]
              const done = v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)
              return (
                <motion.div
                  key={q.k}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * qi, duration: 0.4 }}
                  className={`card p-5 transition-shadow ${done ? 'ring-1 ring-brand-100' : ''}`}
                >
                  <label className="mb-3 flex items-start justify-between gap-3 text-[15px] font-semibold leading-snug">
                    <span>
                      {q.l}
                      {(q as any).max && <span className="text-slate font-normal text-sm"> (choose up to {(q as any).max})</span>}
                    </span>
                    <motion.span
                      initial={false}
                      animate={{ scale: done ? 1 : 0.5, opacity: done ? 1 : 0 }}
                      className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </motion.span>
                  </label>
                  <Field q={q} val={answers[q.k]} onChange={v => setAnswers(a => ({ ...a, [q.k]: v }))} />
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {error && <div className="mt-4 text-sm text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3">{error}</div>}

      <div className="sticky bottom-0 -mx-4 mt-8 flex justify-between border-t border-line bg-white/85 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none">
        <Btn variant="outline" onClick={() => step > 0 ? setStep(s => s - 1) : router.push('/cv-upload')}><ArrowLeft className="h-4 w-4" /> Back</Btn>
        <Btn onClick={() => saveSection(step < SECTIONS.length - 1 ? step + 1 : null)} loading={saving}>
          {step < SECTIONS.length - 1 ? <>Next section <ArrowRight className="h-4 w-4" /></> : <>Generate my profile <Wand2 className="h-4 w-4" /></>}
        </Btn>
      </div>
    </div>
  )
}
