'use client'
// Homepage: the personality side of Youbility. Four live 3D characters (one from each
// group, each opens its own page), the tests behind them and what else is new.
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Brain, CalendarCheck, Compass, Gauge, Layers, MessageCircle, Sparkles, Zap } from 'lucide-react'
import { Reveal } from '@/components/motion'
import { CharacterCard } from '@/components/personality/CharacterCard'
import type { TypeCode } from '@/lib/personality/characters'

const SHOWCASE: TypeCode[] = ['INTJ', 'INFJ', 'ESFJ', 'ESFP']
const TESTS = [
  { t: '16-type personality', d: 'Which of the 16 characters you are, and what it really means at work.' },
  { t: 'Big Five', d: 'The most researched model of personality, as a living radar chart.' },
  { t: 'People Style', d: 'How you come across with people: interviews, managers, negotiation.' },
  { t: 'Enneagram', d: 'What drives you, and what to watch for when things get hard.' },
  { t: 'Interest Code', d: 'The kinds of work that energise you, matched to 590+ careers.' },
]
const NEW = [
  { icon: Zap, t: '10-minute quick assessment', d: 'Every test condensed, all taps, results on screen straight away.' },
  { icon: CalendarCheck, t: 'Three questions a day', d: 'Get to know yourself a little more each day. Every answer sharpens your results.' },
  { icon: Brain, t: 'A coach that knows you', d: 'Your type, style and goals shape every piece of advice.' },
  { icon: Gauge, t: 'Matches that learn', d: 'Say what’s not for you and why. Your matches adjust straight away.' },
  { icon: Layers, t: 'Already know your type?', d: 'Enter it and skip the test. It’s used everywhere.' },
  { icon: MessageCircle, t: 'A toolkit for the move', d: 'CVs, interviews, salary, portfolio pieces and more.' },
]

export default function PersonalitySection() {
  return (
    <section className="relative overflow-hidden py-16 sm:py-24" style={{ background: 'linear-gradient(180deg, #F1ECFB 0%, #E4F6F3 35%, #E7EFFC 70%, rgb(var(--yb-bg)) 100%)' }}>
      <div className="mx-auto max-w-[1120px] px-4">
        <Reveal className="text-center">
          <span className="eyebrow">Know yourself, then your next move</span>
          <h2 className="mt-2 font-display text-[30px] font-bold text-ink sm:text-[40px]">Meet your personality character</h2>
          <p className="mx-auto mt-3 max-w-[600px] text-slate">Five personality tests in one, brought to life by 16 characters. Hover over one to see it in action, or open it to find out what it really means to be that type.</p>
        </Reveal>

        <div className="mt-8 grid grid-cols-2 gap-1 md:grid-cols-4">
          {SHOWCASE.map((code, i) => <CharacterCard key={code} code={code} seed={i} />)}
        </div>

        <Reveal>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/assessment/quick" className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-yb-500 to-yb-600 px-6 py-3.5 text-[15px] font-semibold text-white no-underline shadow-[0_10px_24px_-10px_rgb(var(--yb-600)/.8)] transition-all hover:-translate-y-0.5">
              <Sparkles className="h-4 w-4" /> Find my type in 10 minutes <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/personalities" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-6 py-3.5 text-[15px] font-semibold text-ink no-underline transition-colors hover:border-brand-200">
              <Compass className="h-4 w-4" /> Explore all 16 characters
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {TESTS.map((x, i) => (
            <motion.div key={x.t} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
              className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-white backdrop-blur">
              <div className="font-display text-[15px] font-bold text-ink">{x.t}</div>
              <div className="mt-1 text-[13px] leading-relaxed text-slate">{x.d}</div>
            </motion.div>
          ))}
        </div>

        <Reveal className="mt-14 text-center">
          <h3 className="font-display text-[24px] font-bold text-ink sm:text-[30px]">New in Youbility</h3>
        </Reveal>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {NEW.map(({ icon: Icon, t, d }, i) => (
            <motion.div key={t} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} whileHover={{ y: -3 }}
              className="card flex gap-3 p-4">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white"><Icon className="h-5 w-5" /></span>
              <div><div className="font-semibold text-ink">{t}</div><div className="mt-0.5 text-[13px] leading-relaxed text-slate">{d}</div></div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
