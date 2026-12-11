'use client'
import { motion } from 'framer-motion'
import { ArrowRight, Brain, Compass, MailCheck, Map, ShieldCheck } from 'lucide-react'
import { Logo, LogoMark } from '@/components/brand/Logo'
import { Stagger, StaggerItem } from '@/components/motion'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-browser'
import { Btn } from '@/components/ui/Btn'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

export default function AuthPage() {
  const [mode, setMode] = useState<'signup' | 'login'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const router = useRouter()
  // where to go after signing in (e.g. a toolkit page's "Try it"); only this site's own pages
  const nextPath = () => { try { const n = new URLSearchParams(window.location.search).get('next') || ''; return /^\/(?!\/)[\w\-/?=&%.]*$/.test(n) ? n : '/dashboard' } catch { return '/dashboard' } }
  const supabase = createClient()
  // Carry over the name and email left on the quick start (same device only)
  useEffect(() => {
    try {
      const l = JSON.parse(sessionStorage.getItem('yb-lead') || 'null')
      if (l) { setName(n => n || l.name || ''); setEmail(e => e || l.email || '') }
    } catch { /* ignore */ }
  }, [])

  const handleAuth = async () => {
    if (!email || !password) { setError('Please fill in all fields.'); return }
    if (mode === 'signup' && !name) { setError('Please enter your name.'); return }
    setLoading(true)
    setError('')

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email, password,
          options: {
            data: { name },
            emailRedirectTo: `${window.location.origin}/api/auth/callback${nextPath() !== '/dashboard' ? `?next=${encodeURIComponent(nextPath())}` : ''}`,
          },
        })
        if (signUpError) throw signUpError
        // The database trigger (handle_new_user) creates the users row automatically.
        // If email confirmation is disabled in Supabase dashboard, session is
        // returned immediately. Otherwise show the "check your email" screen.
        if (data.session) {
          router.push(nextPath())
        } else {
          setConfirmed(true)
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
        if (signInError) throw signInError
        router.push(nextPath())
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (confirmed) return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card text-center max-w-sm p-8">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-[0_12px_28px_-10px_rgb(var(--yb-600)/.8)] animate-float"><MailCheck className="h-8 w-8" /></div>
        <h2 className="font-display text-2xl font-bold mb-3">Check your email</h2>
        <p className="text-slate leading-relaxed mb-6">
          We sent a confirmation link to <strong className="text-ink">{email}</strong>. Click it to activate your account.
        </p>
        <p className="text-sm text-slate">
          No email?{' '}
          <button onClick={() => setConfirmed(false)} className="text-brand-600 font-semibold cursor-pointer bg-transparent border-none underline">
            Try again
          </button>
        </p>
      </motion.div>
    </div>
  )

  return (
    <div className="min-h-[calc(100vh-64px)] grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-ink-gradient p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:18px_18px]" />
        <Logo light className="relative" />
        <div className="relative max-w-[420px]">
          <h2 className="font-display text-[36px] font-extrabold leading-tight tracking-tight">
            Your ability is bigger than your job title.
          </h2>
          <Stagger className="mt-8 space-y-3">
            {[
              { i: <Brain className="h-4 w-4" />, t: 'A capability profile that sees past your CV' },
              { i: <Compass className="h-4 w-4" />, t: 'Realistic pathways with real overlap scores' },
              { i: <Map className="h-4 w-4" />, t: 'A step-by-step roadmap and tailored CV' },
              { i: <ShieldCheck className="h-4 w-4" />, t: 'Private by default, delete anytime' },
            ].map(x => (
              <StaggerItem key={x.t}>
                <div className="flex items-center gap-3 rounded-xl bg-white/[0.07] px-4 py-3 ring-1 ring-white/10">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-brand-200">{x.i}</span>
                  <span className="text-[14.5px] text-white/90">{x.t}</span>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        <p className="relative text-[13px] text-white/50">“This understands me better than my CV.”, the feeling we design for.</p>
      </div>

      <div className="flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-[420px]">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex justify-center"><LogoMark size={48} /></div>
          <h1 className="page-title mb-2">
            {mode === 'signup' ? 'Create your profile' : 'Welcome back'}
          </h1>
          <p className="text-slate">
            {mode === 'signup' ? 'Start discovering what you’re able to become.' : 'Pick up where you left off.'}
          </p>
        </div>

        <Card className="!p-7">
          {/* Tab switcher */}
          <div className="flex bg-yb-slate-50 rounded-xl p-1 mb-6">
            {(['signup', 'login'] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setError('') }}
                className="relative flex-1 py-2.5 rounded-lg text-sm font-semibold cursor-pointer border-none bg-transparent transition-colors"
                style={{ color: mode === m ? 'rgb(var(--yb-ink))' : 'rgb(var(--yb-slate))' }}>
                {mode === m && <motion.span layoutId="auth-mode" className="absolute inset-0 rounded-lg bg-white shadow-card" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">{m === 'signup' ? 'Sign up' : 'Log in'}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {mode === 'signup' && (
              <Input placeholder="Full name" value={name} onChange={e => setName(e.target.value)} />
            )}
            <Input placeholder="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAuth()} />
            <Input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAuth()} />

            {error && (
              <div className="text-sm text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            <Btn className="w-full justify-center mt-1" size="lg" onClick={handleAuth} loading={loading}>
              {mode === 'signup' ? 'Create my profile' : 'Log in'} <ArrowRight className="h-4 w-4" />
            </Btn>
          </div>

          <p className="text-xs text-slate text-center mt-4 leading-relaxed">
            By continuing you agree to our terms. We do not sell personal data. You can delete your account at any time.
          </p>
        </Card>
      </motion.div>
      </div>
    </div>
  )
}
