'use client'
import { useMemo } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Award, BookOpen, Briefcase, CalendarCheck, Flame, LineChart, MessageSquare, NotebookPen, Target, Trophy } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageGuide } from '@/components/motion/PageGuide'
import { CountUp, ProgressRing, Stagger, StaggerItem } from '@/components/motion'
import { useItems, type Item } from '@/lib/use-items'
import type { Application, CheckIn, Contact, JournalEntry, PracticeRecord, Sprint, Story } from '@/lib/records'

const day = (iso: string) => iso.slice(0, 10)

function streak(dates: Set<string>) {
  let n = 0
  const d = new Date()
  // allow today to be empty without breaking the streak
  if (!dates.has(day(d.toISOString()))) d.setDate(d.getDate() - 1)
  while (dates.has(day(d.toISOString()))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export default function MomentumPage() {
  const apps = useItems<Application>('application')
  const practice = useItems<PracticeRecord>('practice')
  const sprints = useItems<Sprint>('sprint')
  const journal = useItems<JournalEntry>('journal')
  const checkins = useItems<CheckIn>('checkin')
  const stories = useItems<Story>('story')
  const contacts = useItems<Contact>('contact')

  const stats = useMemo(() => {
    const all: Item<object>[] = [...apps.items, ...practice.items, ...journal.items, ...checkins.items, ...stories.items, ...contacts.items, ...sprints.items]
    const dates = new Set(all.map(i => day(i.updated_at || i.created_at)))
    sprints.items.forEach(s => s.data.days.forEach(d => d.done && dates.add(day(s.updated_at))))
    const applied = apps.items.filter(a => a.data.stage !== 'saved').length
    const interviews = apps.items.filter(a => ['interviewing', 'offer'].includes(a.data.stage)).length
    const offers = apps.items.filter(a => a.data.stage === 'offer').length
    const sprintDone = sprints.items.reduce((a, s) => a + s.data.days.filter(d => d.done).length, 0)
    const avgPractice = practice.items.length ? Math.round(practice.items.reduce((a, p) => a + p.data.score, 0) / practice.items.length) : 0

    // activity heat map: last 12 weeks
    const heat: { date: string; n: number }[] = []
    const counts = new Map<string, number>()
    all.forEach(i => counts.set(day(i.created_at), (counts.get(day(i.created_at)) || 0) + 1))
    for (let i = 83; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const k = day(d.toISOString())
      heat.push({ date: k, n: counts.get(k) || 0 })
    }
    // weekly applications (8 weeks)
    const weekly = Array.from({ length: 8 }, (_, i) => {
      const end = new Date()
      end.setDate(end.getDate() - (7 - i) * 7)
      const start = new Date(end)
      start.setDate(start.getDate() - 7)
      return apps.items.filter(a => {
        const t = new Date(a.data.appliedAt || a.created_at).getTime()
        return a.data.stage !== 'saved' && t > start.getTime() && t <= end.getTime() + 7 * 864e5
      }).length
    })
    return { streak: streak(dates), applied, interviews, offers, sprintDone, avgPractice, heat, weekly, interviewRate: applied ? Math.round((interviews / applied) * 100) : 0 }
  }, [apps.items, practice.items, sprints.items, journal.items, checkins.items, stories.items, contacts.items])

  const maxWeek = Math.max(1, ...stats.weekly)
  const cards = [
    { icon: <Briefcase />, label: 'Applications sent', n: stats.applied, href: '/tracker' },
    { icon: <MessageSquare />, label: 'Interviews', n: stats.interviews, href: '/tracker' },
    { icon: <Trophy />, label: 'Offers', n: stats.offers, href: '/tracker' },
    { icon: <BookOpen />, label: 'Stories ready', n: stories.items.length, href: '/stories' },
    { icon: <CalendarCheck />, label: 'Sprint days done', n: stats.sprintDone, href: '/sprints' },
    { icon: <NotebookPen />, label: 'Journal entries', n: journal.items.length, href: '/journal' },
  ]

  return (
    <div className="page-shell">
      <PageHeader eyebrow={<><LineChart className="h-3.5 w-3.5" /> Momentum</>} title="Look how far you’ve come" subtitle="Everything you’ve done, in one place. Progress is easy to forget in a long search, this remembers for you." className="!mb-6" />
      <PageGuide
        id="momentum"
        className="mb-6"
        title="Reading your momentum"
        encouragement="Consistency beats intensity."
        steps={[
          { icon: <Flame />, title: 'Keep your streak', text: 'Do one small thing a day, a drill, a journal line, a message, to keep the flame going.' },
          { icon: <Target />, title: 'Watch your conversion', text: 'Interview rate shows how many applications turn into interviews. Tailoring raises it.' },
          { icon: <Award />, title: 'See your practice scores', text: 'Average practice score shows how your skills are growing over time.' },
        ]}
      />

      <div className="mb-6 grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <div className="relative overflow-clip rounded-3xl bg-ink-gradient p-6 text-white shadow-lift">
          <div className="flex items-center gap-5">
            <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2.4, repeat: Infinity }} className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
              <Flame className="h-10 w-10 text-amber-300" />
            </motion.div>
            <div>
              <div className="font-display text-[44px] font-extrabold leading-none"><CountUp value={stats.streak} /></div>
              <div className="text-white/80">day streak</div>
            </div>
          </div>
          <p className="mt-4 text-[14px] text-white/85">{stats.streak ? 'Keep it alive, one small action today.' : 'Start a streak today: one drill, one message or one journal line.'}</p>
        </div>
        <div className="card flex items-center justify-around gap-4 p-5">
          <ProgressRing value={stats.interviewRate} size={104} sublabel="interview rate" />
          <ProgressRing value={stats.avgPractice} size={104} color="rgb(var(--yb-sky))" sublabel="practice avg" />
        </div>
      </div>

      <Stagger className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {cards.map(c => (
          <StaggerItem key={c.label}>
            <Link href={c.href} className="no-underline">
              <div className="card card-hover p-4">
                <span className="text-brand-600 [&>svg]:h-5 [&>svg]:w-5">{c.icon}</span>
                <div className="mt-2 font-display text-[26px] font-extrabold text-ink"><CountUp value={c.n} /></div>
                <div className="text-[12px] text-slate">{c.label}</div>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 font-display text-[16px] font-bold">Applications per week</div>
          <div className="flex h-40 items-end gap-2">
            {stats.weekly.map((n, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[11px] font-semibold text-slate">{n || ''}</span>
                <motion.div className="w-full rounded-t-lg bg-gradient-to-t from-yb-600 to-yb-bright" initial={{ height: 0 }} whileInView={{ height: `${(n / maxWeek) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.05 }} style={{ minHeight: n ? 6 : 2 }} />
                <span className="text-[10px] text-slate">{i === 7 ? 'now' : `-${7 - i}w`}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <div className="mb-4 font-display text-[16px] font-bold">Activity, last 12 weeks</div>
          <div className="grid grid-flow-col grid-rows-7 gap-1">
            {stats.heat.map(h => (
              <motion.div key={h.date} title={`${h.date}: ${h.n} actions`} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} className="aspect-square rounded-[3px]" style={{ background: h.n === 0 ? 'rgb(var(--yb-slate-50))' : h.n === 1 ? 'rgb(var(--yb-200))' : h.n < 4 ? 'rgb(var(--yb-400))' : 'rgb(var(--yb-700))' }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
