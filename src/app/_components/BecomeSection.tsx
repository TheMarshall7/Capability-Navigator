'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { LANDING_TRANSFORMATIONS } from '@/lib/example-transitions'
import { alpha } from '@/lib/theme/alpha'

const TRANSFORMATIONS = LANDING_TRANSFORMATIONS

function OverlapRing({ value, color, size = 72 }: { value: number; color: string; size?: number }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const ran = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !ran.current) {
        ran.current = true
        const start = performance.now()
        const dur = 900
        const tick = (now: number) => {
          const p = Math.min((now - start) / dur, 1)
          setCount(Math.round((1 - Math.pow(1 - p, 3)) * value))
          if (p < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      }
    }, { threshold: 0.2 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [value])

  const r = size / 2 - 6
  const circ = 2 * Math.PI * r
  const dash = (count / 100) * circ

  return (
    <div ref={ref} style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--yb-line))" strokeWidth={5} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={5}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray .05s linear' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: 'rgb(var(--yb-ink))', lineHeight: 1 }}>{count}%</span>
        <span style={{ fontSize: 9, color: 'rgb(var(--yb-slate))', marginTop: 2, letterSpacing: .5 }}>OVERLAP</span>
      </div>
    </div>
  )
}

// Tiny blurred dots that drift behind the closing call to action.
const ORBS = [
  { t: '6%', l: '5%', s: 22, b: 3, o: .85, d: 14, dl: 0, c: 'rgb(var(--yb-300)/.95)' },
  { t: '14%', l: '22%', s: 12, b: 2.5, o: .7, d: 11, dl: -3, c: 'rgb(var(--yb-600)/.8)' },
  { t: '9%', l: '41%', s: 16, b: 3.5, o: .6, d: 16, dl: -6, c: 'rgb(var(--yb-bright)/.85)' },
  { t: '5%', l: '63%', s: 10, b: 2, o: .75, d: 12, dl: -2, c: 'rgb(var(--yb-300)/.95)' },
  { t: '16%', l: '82%', s: 26, b: 3.5, o: .8, d: 18, dl: -8, c: 'rgb(var(--yb-600)/.75)' },
  { t: '38%', l: '10%', s: 14, b: 3, o: .65, d: 13, dl: -4, c: 'rgb(var(--yb-bright)/.85)' },
  { t: '44%', l: '91%', s: 18, b: 3, o: .7, d: 15, dl: -9, c: 'rgb(var(--yb-300)/.95)' },
  { t: '60%', l: '4%', s: 28, b: 4, o: .6, d: 17, dl: -5, c: 'rgb(var(--yb-600)/.7)' },
  { t: '70%', l: '24%', s: 11, b: 2.5, o: .75, d: 10, dl: -1, c: 'rgb(var(--yb-300)/.95)' },
  { t: '78%', l: '58%', s: 15, b: 3, o: .65, d: 14, dl: -7, c: 'rgb(var(--yb-bright)/.85)' },
  { t: '66%', l: '76%', s: 20, b: 3.5, o: .75, d: 16, dl: -10, c: 'rgb(var(--yb-600)/.75)' },
  { t: '86%', l: '92%', s: 13, b: 2.5, o: .7, d: 12, dl: -3, c: 'rgb(var(--yb-300)/.95)' },
]

export default function BecomeSection() {
  const [active, setActive] = useState(0)
  const router = useRouter()
  const t = TRANSFORMATIONS[active]

  useEffect(() => {
    const timer = setInterval(() => setActive(i => (i + 1) % TRANSFORMATIONS.length), 4200)
    return () => clearInterval(timer)
  }, [])

  return (
    <div style={{ background: 'linear-gradient(180deg,rgb(var(--yb-700)) 0%,rgb(var(--yb-600)) 55%,rgb(var(--yb-700)) 100%)', padding: '100px 0 0', boxShadow: '0 30px 60px -30px rgb(var(--yb-ink-2)/.45)', position: 'relative', zIndex: 1 }}>
      {/* Header */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 32px 56px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ width: 28, height: 1, background: 'rgb(var(--yb-100))' }} />
          <span style={{ fontSize: 11, letterSpacing: 2, color: 'rgb(var(--yb-100))', fontWeight: 600 }}>REAL TRANSITIONS</span>
        </div>
        <h2 style={{ fontFamily: 'var(--font-display), serif', fontSize: 'clamp(32px,4.5vw,54px)', color: 'rgb(var(--yb-surface))', lineHeight: 1.15, marginBottom: 16 }}>
          You are capable of far more<br />
          <span style={{ background: 'linear-gradient(100deg,#FFFFFF,rgb(var(--yb-100)) 60%,rgb(var(--yb-300)))', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>than your job title says.</span>
        </h2>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,.75)', lineHeight: 1.8, maxWidth: 500 }}>
          Years in one role can hide what you can really do. These are people who moved into new roles once their capabilities were made visible. Your capability profile is the bridge to a real job and a different life.
        </p>
      </div>

      {/* Scrollable cards */}
      <div style={{ display: 'flex', gap: 16, padding: '0 clamp(16px, 4vw, 32px) 48px', overflowX: 'auto', scrollbarWidth: 'none', maxWidth: '100%', WebkitOverflowScrolling: 'touch' }}>
        {TRANSFORMATIONS.map((tr, i) => (
          <div key={i} onClick={() => setActive(i)} style={{
            background: '#FFFFFF',
            border: `1px solid ${active === i ? tr.accent : 'rgb(var(--yb-line-2))'}`,
            borderRadius: 20, padding: 24, cursor: 'pointer', transition: 'transform .3s ease, border-color .3s ease',
            transform: active === i ? 'translateY(-2px)' : 'none',
            boxShadow: active === i ? `0 30px 60px -20px ${alpha(tr.accent, 0.4)}, 0 10px 24px -12px rgba(0,0,0,.6)` : '0 18px 36px -20px rgba(0,0,0,.65)',
            minWidth: 280, flex: '0 0 280px',
          }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'rgb(var(--yb-slate))', marginBottom: 4 }}>{tr.from} →</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, color: 'rgb(var(--yb-ink))', lineHeight: 1.2 }}>{tr.to}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, color: tr.accent, fontWeight: 600, background: alpha(tr.accent, 0.125), padding: '3px 8px', borderRadius: 20 }}>{tr.salary}</span>
                    <span style={{ fontSize: 12, color: 'rgb(var(--yb-slate))' }}>{tr.time}</span>
                  </div>
                </div>
                <OverlapRing value={tr.overlap} color={tr.accent} />
              </div>
            </div>
            <blockquote style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: 'rgb(var(--yb-slate-700))', lineHeight: 1.7, fontStyle: 'italic', borderLeft: `2px solid ${alpha(tr.accent, 0.25)}`, paddingLeft: 12, margin: '0 0 12px' }}>
              "{tr.quote}"
            </blockquote>
            <div style={{ fontSize: 12, color: 'rgb(var(--yb-slate))', marginBottom: 12 }}>{tr.name}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {tr.tags.map(g => (
                <span key={g} style={{ fontSize: 11, padding: '4px 9px', background: 'rgb(var(--yb-slate-50))', border: '1px solid rgb(var(--yb-line-2))', borderRadius: 20, color: 'rgb(var(--yb-slate-700))' }}>{g}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, paddingBottom: 80 }}>
        {TRANSFORMATIONS.map((_, i) => (
          <div key={i} onClick={() => setActive(i)} style={{ width: i === active ? 24 : 6, height: 6, borderRadius: 3, background: i === active ? '#FFFFFF' : 'rgba(255,255,255,.4)', cursor: 'pointer', transition: 'all .3s' }} />
        ))}
      </div>

      {/* Active callout */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 32px 100px' }}>
        <div style={{ background: '#FFFFFF', border: `1px solid ${t.accent}`, borderRadius: 24, padding: '40px 48px', transition: 'border-color .4s', boxShadow: '0 40px 80px -40px rgba(0,0,0,.8)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontSize: 12, letterSpacing: 2, color: t.accent, fontWeight: 600, marginBottom: 12 }}>WHAT THIS LOOKS LIKE</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: 'rgb(var(--yb-slate))', marginBottom: 4 }}>{t.from} → {t.time} →</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, color: 'rgb(var(--yb-ink))', fontWeight: 600, lineHeight: 1.2, marginBottom: 16 }}>{t.to}</div>
              <p style={{ fontSize: 14, color: 'rgb(var(--yb-slate-700))', lineHeight: 1.7 }}>
                The skills were already there. The profile made them visible, to {t.name.split(' ')[0]} and to anyone reading it.
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 180 }}>
              {[['Transition time', t.time], ['Salary change', t.salary], ['Capability overlap', `${t.overlap}%`]].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgb(var(--yb-line))' }}>
                  <span style={{ fontSize: 13, color: 'rgb(var(--yb-slate))' }}>{l}</span>
                  <span style={{ fontSize: 15, fontWeight: 600, color: t.accent }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mentor section */}
      <div style={{ background: '#FFFFFF', borderTop: '1px solid rgb(var(--yb-line-2))', padding: '80px 32px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 48, alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 12, letterSpacing: 2, color: 'rgb(var(--yb-600))', fontWeight: 600, marginBottom: 20 }}>EXTERNAL VALIDATION</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(26px,3.5vw,40px)', color: 'rgb(var(--yb-ink))', lineHeight: 1.25, marginBottom: 20 }}>
              The people who already know<br /><span style={{ background: 'linear-gradient(100deg,rgb(var(--yb-300)),rgb(var(--yb-500)) 50%,rgb(var(--yb-cyan)))', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>what you could be.</span>
            </h3>
            <p style={{ fontSize: 15, color: 'rgb(var(--yb-slate-700))', lineHeight: 1.8, marginBottom: 24 }}>
              Share your profile with someone who knows your work. They see strengths your CV has never captured, and now they have a structured way to say so.
            </p>
            <blockquote style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'rgb(var(--yb-slate))', fontStyle: 'italic', lineHeight: 1.7, borderLeft: '2px solid rgb(var(--yb-200))', paddingLeft: 16 }}>
              "I knew Sarah had more in her than teaching. I just didn't have the language to explain it until I saw this profile."
            </blockquote>
            <div style={{ fontSize: 13, color: 'rgb(var(--yb-slate))', marginTop: 10 }}>Colleague, secondary school</div>
          </div>

          {/* Mock mentor card */}
          <div style={{ background: 'rgb(var(--yb-surface))', border: '1px solid rgb(var(--yb-line-2))', borderRadius: 20, overflow: 'hidden', boxShadow: '0 40px 70px -35px rgb(var(--yb-ink)/.35), 0 8px 20px -10px rgb(var(--yb-ink)/.15)' }}>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid rgb(var(--yb-line-2))', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 34, height: 34, background: 'rgb(var(--yb-sky-light))', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>◎</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'rgb(var(--yb-ink))' }}>Sarah Mitchell's profile</div>
                <div style={{ fontSize: 11, color: 'rgb(var(--yb-slate))' }}>You've been invited to validate this</div>
              </div>
              <div style={{ marginLeft: 'auto', fontSize: 11, padding: '4px 10px', background: 'rgb(var(--yb-sky-light))', color: 'rgb(var(--yb-600))', borderRadius: 20, fontWeight: 600 }}>Mentor review</div>
            </div>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid rgb(var(--yb-line-2))' }}>
              <div style={{ fontSize: 11, letterSpacing: 1, color: 'rgb(var(--yb-slate))', marginBottom: 10 }}>THE PROFILE SAYS</div>
              <p style={{ fontSize: 13, color: 'rgb(var(--yb-slate-700))', lineHeight: 1.7 }}>"An exceptional communicator and systems thinker who has spent 8 years building structured learning experiences at scale..."</p>
            </div>
            <div style={{ padding: '18px 22px' }}>
              <div style={{ fontSize: 12, color: 'rgb(var(--yb-slate-700))', marginBottom: 12 }}>Do these strengths feel accurate to you?</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                {['Strongly agree', 'Mostly agree', 'Unsure', 'Disagree'].map((o, i) => (
                  <div key={o} style={{ padding: '7px 13px', background: i === 0 ? 'rgb(var(--yb-sky-light))' : '#FFFFFF', border: `1px solid ${i === 0 ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-line-2))'}`, borderRadius: 20, fontSize: 12, color: i === 0 ? 'rgb(var(--yb-600))' : 'rgb(var(--yb-slate))', fontWeight: i === 0 ? 600 : 400 }}>{o}</div>
                ))}
              </div>
              <div style={{ fontSize: 11, color: 'rgb(var(--yb-slate))' }}>No account needed · Takes 2 minutes</div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(180deg,rgb(var(--yb-slate-50)) 0%,rgb(var(--yb-line)) 100%)', borderTop: '1px solid rgb(var(--yb-line))', padding: 'clamp(72px,10vw,120px) 24px', textAlign: 'center' }}>
        <div aria-hidden style={{ position: 'absolute', top: -140, left: '50%', width: 760, height: 380, transform: 'translateX(-50%)', borderRadius: '50%', background: 'radial-gradient(closest-side,rgb(var(--yb-600)/.16),rgb(var(--yb-600)/0))', pointerEvents: 'none' }} />
        <div aria-hidden style={{ position: 'absolute', inset: 0, opacity: .5, backgroundImage: 'radial-gradient(rgb(var(--yb-slate-300)) 1px, transparent 1px)', backgroundSize: '22px 22px', maskImage: 'radial-gradient(ellipse at center, black 10%, transparent 70%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 10%, transparent 70%)', pointerEvents: 'none' }} />
        <style>{`
          @keyframes ybFloatA { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(30px,-26px) scale(1.08) } }
          @keyframes ybFloatB { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(-34px,22px) scale(.94) } }
          @keyframes ybFloatC { 0%,100% { transform: translate(0,0) } 50% { transform: translate(18px,30px) } }
          @media (prefers-reduced-motion: reduce), (max-width: 767px) { .yb-orb { animation: none !important } }
        `}</style>
        {ORBS.map((o, i) => (
          <div key={i} aria-hidden className="yb-orb" style={{
            position: 'absolute', top: o.t, left: o.l, width: o.s, height: o.s, borderRadius: '50%',
            background: `radial-gradient(circle at 35% 30%,${o.c},rgb(var(--yb-500)/.35) 65%,rgb(var(--yb-500)/0) 78%)`,
            opacity: o.o, willChange: 'transform',
            animation: `${['ybFloatA', 'ybFloatB', 'ybFloatC'][i % 3]} ${o.d}s ease-in-out ${o.dl}s infinite`, pointerEvents: 'none',
          }} />
        ))}
        <div style={{ position: 'relative', maxWidth: 680, margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(34px,5.5vw,62px)', color: 'rgb(var(--yb-ink))', lineHeight: 1.1, marginBottom: 22 }}>
            Who do you want<br />
            <span style={{ background: 'linear-gradient(100deg,rgb(var(--yb-500)),rgb(var(--yb-600)) 50%,rgb(var(--yb-bright)))', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>to become?</span>
          </h2>
          <p style={{ fontSize: 17, color: 'rgb(var(--yb-slate-700))', lineHeight: 1.75, maxWidth: 480, margin: '0 auto 40px' }}>
            Not what skills do you have. Not what jobs are available. What do you actually want your working life to look like in three years?
          </p>
          <button onClick={() => router.push('/auth')}
            style={{ padding: '17px 40px', background: 'linear-gradient(180deg,rgb(var(--yb-500)),rgb(var(--yb-600)))', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 600, color: '#FFF', cursor: 'pointer', fontFamily: 'var(--font-body)', boxShadow: '0 14px 30px -12px rgb(var(--yb-600)/.75)' }}>
            Find out →
          </button>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 28 }}>
            {['Delete your data anytime'].map(t => (
              <span key={t} style={{ fontSize: 13, color: 'rgb(var(--yb-slate-700))', background: '#FFFFFF', border: '1px solid rgb(var(--yb-line-2))', borderRadius: 999, padding: '6px 14px' }}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
