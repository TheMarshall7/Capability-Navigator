import Link from 'next/link'
import { ArrowRight, Check, Compass, FileText, GraduationCap, Map, PoundSterling, Search, Sparkles, X } from 'lucide-react'
import { Reveal, Stagger, StaggerItem } from '@/components/motion'

/** Outcome-led feature list: what you get to do, not what the product is. Every claim here is something the app really does. */
const OUTCOMES = [
  { icon: Search, t: 'Know why, not just what', d: 'Every match shows the examples from your own work that back it up, plus what is missing. The scoring rules are published, and things we can’t tell are marked “unknown”, never as a weakness.' },
  { icon: Compass, t: 'Find careers you didn’t know existed', d: 'Nearly 600 careers, including lesser-known hybrid roles such as Creative Systems Designer or AI Audio Engineer, each with how to position yourself for it.' },
  { icon: PoundSterling, t: 'See real pay before you decide', d: 'Typical UK pay from official statistics for around 500 careers, with the source shown. When a role is too new to have official figures, we say it is a rough guide. We never let AI guess a salary.' },
  { icon: FileText, t: 'Apply with a CV and cover letter made for the job', d: 'Pick a job, or paste any advert, and get a CV and cover letter built from it, using only what is true about you.' },
  { icon: GraduationCap, t: 'Know exactly how to get qualified', d: 'For each career: apprenticeship, Skills Bootcamp, Access to HE, a short course or a portfolio route, with official links and what to check first.' },
  { icon: Map, t: 'Leave with a 30/60/90-day plan', d: 'Concrete first steps shaped around your time, pay limits and how much retraining you’re willing to do, not generic advice.' },
]

const ROWS: [string, string][] = [
  ['A personality label', 'Evidence from your own work, with the reasons shown'],
  ['A list of job titles', 'Careers matched to what you can do, including ones you’d never search for'],
  ['Salary figures you can’t check', 'Pay from official UK statistics, with the source and honest caveats'],
  ['“Update your CV”', 'A CV and cover letter written for a specific job'],
  ['Where to go next, left to you', 'The routes to get qualified and a plan for the next 90 days'],
]

export default function OutcomesSection() {
  return (
    <section className="mx-auto max-w-[1040px] px-4 py-16 sm:py-24">
      <Reveal className="text-center">
        <span className="eyebrow">Built for outcomes</span>
        <h2 className="mt-2 font-display text-[30px] font-bold leading-tight text-ink sm:text-[38px]">Not just a result.<br /><span className="text-gradient">A route to your next job.</span></h2>
        <p className="mx-auto mt-3 max-w-[560px] text-slate">A career test is only useful if it changes what you do next. Everything in Youbility is designed to get you from “who am I?” to a real application.</p>
      </Reveal>

      <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {OUTCOMES.map(({ icon: Icon, t, d }) => (
          <StaggerItem key={t}>
            <div className="card card-hover h-full p-6 shadow-[0_26px_44px_-26px_rgb(var(--yb-ink)/.4),0_6px_14px_-8px_rgb(var(--yb-ink)/.12)]">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-[0_8px_20px_-8px_rgb(var(--yb-600)/.7)]"><Icon className="h-5 w-5" /></div>
              <div className="mt-4 font-display text-[16.5px] font-bold text-ink">{t}</div>
              <div className="mt-1.5 text-[14px] leading-relaxed text-slate">{d}</div>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <Reveal delay={0.1}>
        <div className="mt-12 overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          <div className="grid grid-cols-2 bg-canvas text-[12.5px] font-bold uppercase tracking-wider">
            <div className="px-5 py-3 text-slate">Many career quizzes give you</div>
            <div className="bg-brand-50 px-5 py-3 text-brand-700">Youbility gives you</div>
          </div>
          {ROWS.map(([a, b]) => (
            <div key={a} className="grid grid-cols-2 border-t border-line text-[14px]">
              <div className="flex items-start gap-2 px-5 py-3.5 text-slate"><X className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate/60" /> {a}</div>
              <div className="flex items-start gap-2 bg-brand-50/40 px-5 py-3.5 font-medium text-ink"><Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-600" /> {b}</div>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal delay={0.15}>
        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <Link href="/assessment/quick" className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-yb-500 to-yb-600 px-7 py-4 text-[16px] font-semibold text-white no-underline shadow-[0_10px_24px_-10px_rgb(var(--yb-600)/.8)] transition-all hover:-translate-y-0.5">
            <Sparkles className="h-4 w-4" /> Try the 10-minute quick assessment
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <p className="max-w-[460px] text-[12.5px] text-slate">Ten questions, a first set of careers worth a look, and no AI guesses. Go deeper whenever you like. A career discovery tool, not a validated psychometric test.</p>
        </div>
      </Reveal>
    </section>
  )
}
