import Link from 'next/link'
import dynamic from 'next/dynamic'
import { ArrowRight, Brain, Compass, FileText, Lock, Map, ShieldCheck, Upload } from 'lucide-react'
import HeroVisual from './_components/HeroVisual'
import { Logo } from '@/components/brand/Logo'
import { CountUp, Reveal, Stagger, StaggerItem } from '@/components/motion'

const BecomeSection = dynamic(() => import('./_components/BecomeSection'))
const SalaryBridgeSection = dynamic(() => import('./_components/SalaryBridgeSection'))
const TransitionsTeaserSection = dynamic(() => import('./_components/TransitionsTeaserSection'))
const OutcomesSection = dynamic(() => import('./_components/OutcomesSection'))
const PersonalitySection = dynamic(() => import('./_components/PersonalitySection'), { ssr: false })

const STEPS = [
  { icon: Upload, t: 'Upload your CV', d: 'PDF, Word or pasted text. We pull out what matters in seconds.' },
  { icon: Compass, t: 'Tell us about you', d: 'Interests, energy, side projects, goals, the things CVs miss.' },
  { icon: Brain, t: 'Get your profile', d: 'Core capabilities, hidden strengths and how you work best.' },
  { icon: Map, t: 'Move forward', d: 'Pathways, a step-by-step roadmap, a tailored CV and a coach.' },
]

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(#DCE6F5_1px,transparent_1px),linear-gradient(90deg,#DCE6F5_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-12 px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-24 xl:grid-cols-[1.05fr_1fr] xl:gap-16">
          <div className="min-w-0 text-center xl:text-left">
            <Reveal delay={0.05}>
              <h1 className="font-display text-[40px] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink sm:text-[56px]">
                Discover what <span className="text-gradient">you&apos;re able</span> to become.
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mx-auto mt-5 max-w-[540px] text-[17.5px] leading-relaxed text-slate xl:mx-0">
                Youbility reads what your CV can&apos;t say for itself, turning your experience, interests and strengths into real career pathways and a plan to get there.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-wrap justify-center gap-3 xl:justify-start">
                <Link href="/auth" className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-yb-500 to-yb-600 px-7 py-4 text-[16px] font-semibold text-white no-underline shadow-[0_10px_24px_-10px_rgb(var(--yb-600)/.8)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-12px_rgb(var(--yb-600)/.8)]">
                  Discover my abilities
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link href="/assessment/quick" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-7 py-4 text-[16px] font-semibold text-ink no-underline transition-colors hover:border-brand-200 hover:text-brand-700">
                  Find my type in 10 minutes
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-slate xl:justify-start">
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-brand-500" /> Private by default</span>
                <span className="inline-flex items-center gap-1.5"><FileText className="h-4 w-4 text-brand-500" /> 10-minute quick assessment</span>
                <span className="inline-flex items-center gap-1.5"><Lock className="h-4 w-4 text-brand-500" /> Delete anytime</span>
              </div>
            </Reveal>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* Stats */}
      <section className="relative overflow-hidden bg-brand-gradient text-white">
        <div className="absolute inset-0 opacity-[0.14] [background-image:radial-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:18px_18px]" />
        <div className="relative mx-auto grid max-w-[960px] grid-cols-1 gap-8 px-4 py-12 text-center sm:grid-cols-3">
          {[
            { n: 590, s: '+', l: 'careers matched, including lesser-known ones' },
            { n: 490, s: '+', l: 'with typical pay from official UK statistics' },
            { n: 16, s: '', l: 'personality characters, five tests in one' },
          ].map(x => (
            <Reveal key={x.l}>
              <div className="font-display text-[44px] font-extrabold tracking-tight text-white">
                <CountUp value={x.n} suffix={x.s} />
              </div>
              <div className="mx-auto mt-1 max-w-[220px] text-[13.5px] leading-snug text-white/75">{x.l}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-[1040px] scroll-mt-20 px-4 py-16 sm:py-24">
        <Reveal className="text-center">
          <span className="eyebrow">How it works</span>
          <h2 className="mt-2 font-display text-[30px] font-bold text-ink sm:text-[38px]">Four steps. About 20 minutes.</h2>
          <p className="mx-auto mt-3 max-w-[480px] text-slate">No recruiters, no scoring, no pressure. Just a clearer picture of what you can do next.</p>
        </Reveal>
        <Stagger className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="pointer-events-none absolute left-[12%] right-[12%] top-[38px] hidden h-px lg:block bg-[linear-gradient(90deg,transparent,#BCD2FD_15%,#BCD2FD_85%,transparent)]" />
          {STEPS.map(({ icon: Icon, t, d }, i) => (
            <StaggerItem key={t}>
              <div className="card card-hover relative h-full p-6 shadow-[0_26px_44px_-26px_rgb(var(--yb-ink)/.4),0_6px_14px_-8px_rgb(var(--yb-ink)/.12)]">
                <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-[0_8px_20px_-8px_rgb(var(--yb-600)/.7)]">
                  <Icon className="h-5 w-5" />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-ink text-[11px] font-bold text-white">{i + 1}</span>
                </div>
                <div className="mt-5 font-display text-[16px] font-bold text-ink">{t}</div>
                <div className="mt-1.5 text-[14px] leading-relaxed text-slate">{d}</div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <PersonalitySection />

      <OutcomesSection />

      {/* Why CVs fail */}
      <section className="border-y border-yb-line-2 bg-gradient-to-br from-yb-50 via-yb-bg to-yb-50 px-4 py-16 shadow-[inset_0_24px_40px_-30px_rgb(var(--yb-ink)/.25),inset_0_-24px_40px_-30px_rgb(var(--yb-ink)/.2)] sm:py-20">
        <div className="mx-auto grid max-w-[960px] items-center gap-10 md:grid-cols-2">
          <Reveal>
            <span className="eyebrow">Why Youbility</span>
            <h2 className="mt-2 font-display text-[30px] font-bold leading-tight text-ink sm:text-[36px]">
              CVs show what you&apos;ve done.<br />
              <span className="text-gradient">Not what you could become.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-[15.5px] leading-relaxed text-slate">
              A teacher&apos;s CV looks like a teacher&apos;s CV. Traditional hiring sorts people into existing job titles. It can&apos;t see the project manager inside the classroom, or the consultant hiding in years of unpaid expertise.
            </p>
            <p className="mt-4 text-[15.5px] font-medium leading-relaxed text-ink">
              Youbility is built on a simple idea: <span className="text-brand-700">your ability is bigger than your job title.</span>
            </p>
          </Reveal>
        </div>
      </section>

      <BecomeSection />
      <SalaryBridgeSection />
      <TransitionsTeaserSection />

      {/* Final CTA */}
      <section className="px-4 py-16 sm:py-24">
        <Reveal>
          <div className="relative mx-auto max-w-[960px] overflow-hidden rounded-[28px] bg-brand-gradient px-6 py-14 text-center text-white shadow-[0_30px_80px_-30px_rgb(var(--yb-600)/.7)] sm:px-12">
            <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,.7)_1px,transparent_1px)] [background-size:18px_18px]" />
            <div className="relative">
              <h3 className="font-display text-[28px] font-extrabold sm:text-[38px]">Your next chapter starts with you.</h3>
              <p className="mx-auto mt-3 max-w-[560px] text-[15.5px] leading-relaxed text-white/80">
                We don&apos;t sell your data or collect protected characteristics. You control your profile and can delete everything at any time. AI output is guidance, never a judgement of your worth.
              </p>
              <Link href="/auth" className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-[16px] font-semibold text-brand-700 no-underline shadow-lg transition-transform hover:-translate-y-0.5">
                Create my profile
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-3 px-4 py-8 text-[13px] text-slate sm:flex-row">
          <Logo size={28} />
          <span>© {new Date().getFullYear()} Youbility · Your ability, mapped.</span>
        </div>
      </footer>
    </div>
  )
}
