'use client'
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Calculator, LineChart, PiggyBank, ShieldCheck, Wallet } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageGuide } from '@/components/motion/PageGuide'
import { CountUp } from '@/components/motion'

interface Plan {
  savings: number; expenses: number; currentIncome: number; switchIn: number
  gapMonths: number; bridgeIncome: number; newIncome: number; buffer: number
}
const DEFAULT: Plan = { savings: 8000, expenses: 2200, currentIncome: 2600, switchIn: 3, gapMonths: 2, bridgeIncome: 900, newIncome: 2800, buffer: 3 }
const KEY = 'yb-runway'

function Slider({ label, value, onChange, min, max, step, prefix = '£', suffix = '', hint }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number; prefix?: string; suffix?: string; hint?: string }) {
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-[13.5px] font-semibold text-ink">{label}</span>
        <span className="font-display text-[16px] font-bold tabular-nums text-brand-700">{prefix}{value.toLocaleString()}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} className="w-full accent-yb-600" aria-label={label} />
      {hint && <div className="mt-0.5 text-[11.5px] text-slate">{hint}</div>}
    </div>
  )
}

export default function RunwayPage() {
  const [p, setP] = useState<Plan>(DEFAULT)
  useEffect(() => { try { const s = localStorage.getItem(KEY); if (s) setP({ ...DEFAULT, ...JSON.parse(s) }) } catch { /* ignore */ } }, [])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* ignore */ } }, [p])
  const set = (k: keyof Plan) => (v: number) => setP(prev => ({ ...prev, [k]: v }))

  const { series, lowest, lowestMonth, runwayIfNoIncome, safe } = useMemo(() => {
    const months = 24
    let bal = p.savings
    const series: number[] = [bal]
    for (let m = 1; m <= months; m++) {
      let income = p.currentIncome
      if (m > p.switchIn && m <= p.switchIn + p.gapMonths) income = p.bridgeIncome
      else if (m > p.switchIn + p.gapMonths) income = p.newIncome
      bal += income - p.expenses
      series.push(bal)
    }
    const lowest = Math.min(...series)
    const lowestMonth = series.indexOf(lowest)
    const runwayIfNoIncome = p.expenses ? Math.floor(p.savings / p.expenses) : 99
    const safe = lowest >= p.buffer * p.expenses
    return { series, lowest, lowestMonth, runwayIfNoIncome, safe }
  }, [p])

  const W = 640, H = 220, pad = 28
  const max = Math.max(...series, p.savings) * 1.1 || 1
  const min = Math.min(0, ...series)
  const x = (i: number) => pad + (i / (series.length - 1)) * (W - pad * 2)
  const y = (v: number) => H - pad - ((v - min) / (max - min)) * (H - pad * 2)
  const path = series.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const area = `${path} L${x(series.length - 1)},${y(min)} L${x(0)},${y(min)} Z`

  return (
    <div className="page-shell">
      <PageHeader eyebrow={<><PiggyBank className="h-3.5 w-3.5" /> Financial runway</>} title="Can you afford the switch?" subtitle="Move the sliders to see your money month by month, including any gap between jobs and a part-time bridge role." className="!mb-6" />
      <PageGuide
        id="runway"
        className="mb-6"
        title="Planning your runway"
        encouragement="Knowing the numbers turns worry into a plan."
        steps={[
          { icon: <Wallet />, title: 'Enter your money basics', text: 'Savings, what you spend a month and what you earn now. Rough numbers are fine.' },
          { icon: <Calculator />, title: 'Plan the switch', text: 'When you’d switch, how long a gap there might be, and any part-time income in between.' },
          { icon: <LineChart />, title: 'Read the chart', text: 'The line shows your savings over 2 years. Green means you stay above your safety buffer.' },
          { icon: <ShieldCheck />, title: 'Adjust until it’s safe', text: 'Try a later switch date or a bridge job to see what makes the plan comfortable.' },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="card h-fit p-5" data-tour="runway-sliders">
          <Slider label="Savings today" value={p.savings} onChange={set('savings')} min={0} max={60000} step={500} />
          <Slider label="Monthly spending" value={p.expenses} onChange={set('expenses')} min={500} max={8000} step={50} />
          <Slider label="Current take-home pay / month" value={p.currentIncome} onChange={set('currentIncome')} min={0} max={10000} step={50} />
          <Slider label="Switch in" value={p.switchIn} onChange={set('switchIn')} min={0} max={18} step={1} prefix="" suffix=" months" />
          <Slider label="Gap between jobs" value={p.gapMonths} onChange={set('gapMonths')} min={0} max={12} step={1} prefix="" suffix=" months" hint="Time with only bridge income" />
          <Slider label="Bridge income during gap / month" value={p.bridgeIncome} onChange={set('bridgeIncome')} min={0} max={5000} step={50} hint="Part-time work, freelancing, etc." />
          <Slider label="New take-home pay / month" value={p.newIncome} onChange={set('newIncome')} min={0} max={10000} step={50} />
          <Slider label="Safety buffer" value={p.buffer} onChange={set('buffer')} min={0} max={12} step={1} prefix="" suffix=" months of spending" />
        </div>
        <div>
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <div className={`rounded-2xl p-4 text-white shadow-lift ${safe ? 'bg-gradient-to-br from-emerald-500 to-emerald-600' : 'bg-gradient-to-br from-amber-500 to-orange-500'}`}>
              <div className="text-[12px] font-semibold uppercase tracking-wider text-white/85">Verdict</div>
              <div className="font-display text-[20px] font-extrabold">{safe ? 'Comfortable' : 'Tight, adjust'}</div>
              <div className="text-[12.5px] text-white/85">{safe ? 'You stay above your buffer.' : `Dips below your ${p.buffer}-month buffer.`}</div>
            </div>
            <div className="card p-4"><div className="text-[12px] font-semibold text-slate">Lowest point</div><div className="font-display text-[22px] font-extrabold">£<CountUp value={Math.round(lowest)} /></div><div className="text-[12px] text-slate">in month {lowestMonth}</div></div>
            <div className="card p-4"><div className="text-[12px] font-semibold text-slate">Runway with no income</div><div className="font-display text-[22px] font-extrabold"><CountUp value={runwayIfNoIncome} /> months</div></div>
          </div>
          <div className="card p-4">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
              <defs>
                <linearGradient id="rw" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={safe ? '#10B981' : '#F59E0B'} stopOpacity=".3" /><stop offset="1" stopColor={safe ? '#10B981' : '#F59E0B'} stopOpacity="0" /></linearGradient>
              </defs>
              <line x1={pad} x2={W - pad} y1={y(p.buffer * p.expenses)} y2={y(p.buffer * p.expenses)} stroke="rgb(var(--yb-slate-400))" strokeDasharray="4 4" />
              <text x={W - pad} y={y(p.buffer * p.expenses) - 5} textAnchor="end" fontSize="10" fill="rgb(var(--yb-slate))">safety buffer</text>
              {min < 0 && <line x1={pad} x2={W - pad} y1={y(0)} y2={y(0)} stroke="#DC2626" strokeOpacity=".4" />}
              <rect x={x(p.switchIn)} width={Math.max(0, x(p.switchIn + p.gapMonths) - x(p.switchIn))} y={pad} height={H - pad * 2} fill="rgb(var(--yb-600))" opacity=".06" />
              <motion.path key={path} d={area} fill="url(#rw)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
              <motion.path key={`l${path}`} d={path} fill="none" stroke={safe ? '#10B981' : '#F59E0B'} strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
              {[0, 6, 12, 18, 24].map(m => <text key={m} x={x(m)} y={H - 8} fontSize="10" textAnchor="middle" fill="rgb(var(--yb-slate))">{m === 0 ? 'now' : `${m}m`}</text>)}
              <circle cx={x(lowestMonth)} cy={y(lowest)} r="5" fill="#fff" stroke={safe ? '#10B981' : '#F59E0B'} strokeWidth="3" />
            </svg>
            <p className="mt-2 text-[12.5px] text-slate">Shaded area = the gap between jobs. This is a simple plan, not financial advice, check big decisions with a qualified adviser.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
