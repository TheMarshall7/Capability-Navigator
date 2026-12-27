'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, useScroll, useSpring } from 'framer-motion'
import { Compass, Drama, KanbanSquare, LayoutDashboard, LayoutGrid, LogOut, Menu, MessageCircle, Settings, Sparkles, Users, X } from 'lucide-react'
import { clsx } from 'clsx'
import type { User } from '@supabase/supabase-js'
import type { ReactNode } from 'react'
import { createClient } from '@/lib/supabase-browser'
import { Logo } from '@/components/brand/Logo'
import { isProtected } from '@/lib/routes'
import { NudgeBell } from '@/components/layout/NudgeBell'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'


function NavLink({
  href,
  icon,
  children,
  onNavigate,
}: {
  href: string
  icon?: ReactNode
  children: ReactNode
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const active = pathname === href || (href !== '/' && pathname?.startsWith(href + '/'))
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={clsx(
        'relative flex items-center gap-2 min-h-[44px] w-full lg:w-auto text-[14px] font-medium px-3 py-2 no-underline lg:min-h-0 rounded-lg transition-colors',
        active ? 'text-brand-700' : 'text-slate hover:text-brand-700 hover:bg-brand-50/70',
      )}
    >
      {active && (
        <motion.span
          layoutId="nav-active"
          className="absolute inset-0 rounded-lg bg-brand-50 ring-1 ring-brand-100"
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        />
      )}
      <span className="relative flex items-center gap-2 [&>svg]:h-4 [&>svg]:w-4">{icon}{children}</span>
    </Link>
  )
}

export default function Nav() {
  const [user, setUser] = useState<User | null>(null)
  const [name, setName] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const isAuth = isProtected(pathname)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, mass: 0.3 })

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) {
        supabase.from('users').select('name').eq('id', user.id).single()
          .then(({ data }) => { if (data?.name) setName(data.name) })
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const signOut = async () => {
    setMenuOpen(false)
    await supabase.auth.signOut()
    router.push('/')
  }

  const closeMenu = () => setMenuOpen(false)

  const authLinks = user && isAuth ? (
    <>
      <NavLink href="/dashboard" icon={<LayoutDashboard />} onNavigate={closeMenu}>Dashboard</NavLink>
      <NavLink href="/pathways" icon={<Compass />} onNavigate={closeMenu}>Pathways</NavLink>
      <NavLink href="/tools" icon={<LayoutGrid />} onNavigate={closeMenu}>Toolkit</NavLink>
      <NavLink href="/tracker" icon={<KanbanSquare />} onNavigate={closeMenu}>Tracker</NavLink>
      <NavLink href="/coach" icon={<MessageCircle />} onNavigate={closeMenu}>Coach</NavLink>
      {PERSONALITY_TYPES_ENABLED && <NavLink href="/personalities" icon={<Drama />} onNavigate={closeMenu}>Characters</NavLink>}
      <NavLink href="/settings" icon={<Settings />} onNavigate={closeMenu}>Settings</NavLink>
      <button
        onClick={signOut}
        className="flex items-center gap-2 min-h-[44px] w-full lg:w-auto text-[14px] font-medium text-slate hover:text-brand-700 hover:bg-brand-50/70 rounded-lg px-3 py-2 bg-transparent border-none cursor-pointer text-left lg:min-h-0"
      >
        <LogOut className="h-4 w-4" /> <span className="lg:hidden">Sign out</span>
      </button>
      <span className="hidden lg:block"><NudgeBell /></span>
      <div className="hidden lg:flex w-9 h-9 ml-1 rounded-full bg-gradient-to-br from-yb-300 to-yb-600 items-center justify-center text-white text-sm font-semibold flex-shrink-0 ring-2 ring-white shadow-[0_4px_14px_-4px_rgb(var(--yb-600)/.6)]">
        {(name || user.email || '?')[0].toUpperCase()}
      </div>
    </>
  ) : (
    <>
      <NavLink href="/assessment/quick" icon={<Sparkles />} onNavigate={closeMenu}>Career test</NavLink>
      {PERSONALITY_TYPES_ENABLED && <NavLink href="/personalities" icon={<Drama />} onNavigate={closeMenu}>Characters</NavLink>}
      <NavLink href="/toolkit" icon={<LayoutGrid />} onNavigate={closeMenu}>Toolkit</NavLink>
      <NavLink href="/transitions" icon={<Users />} onNavigate={closeMenu}>Transition stories</NavLink>
      <div className="flex flex-col lg:flex-row gap-2 w-full lg:w-auto px-3 lg:px-0 lg:ml-2">
        <button
          onClick={() => { closeMenu(); router.push('/auth') }}
          className="rounded-xl border border-line bg-white px-4 py-2 text-[13px] font-semibold text-ink transition-colors hover:border-brand-200 hover:text-brand-700 cursor-pointer"
        >
          Log in
        </button>
        <button
          data-magnetic
          onClick={() => { closeMenu(); router.push('/auth') }}
          className="rounded-xl border-none bg-brand-gradient px-4 py-2 text-[13px] font-semibold text-white shadow-[0_6px_18px_-6px_rgb(var(--yb-600)/.7)] transition-transform hover:-translate-y-px cursor-pointer"
        >
          Get started
        </button>
      </div>
    </>
  )

  return (
    <nav className="sticky top-0 z-50 border-b border-brand-100/70 bg-white/95 lg:bg-white/80 lg:backdrop-blur-xl shadow-[0_6px_24px_-14px_rgb(var(--yb-600)/.35)]">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 left-1/4 hidden h-40 w-96 rounded-full bg-yb-cyan/10 blur-3xl lg:block" />
      </div>
      <div className="px-4 sm:px-6 flex items-center justify-between h-16">
        <Link href={isAuth ? '/dashboard' : '/'} className="flex items-center gap-2.5 no-underline shrink-0">
          <Logo />
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          {authLinks}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="lg:hidden flex items-center justify-center w-11 h-11 rounded-lg border border-line bg-white cursor-pointer text-ink"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(o => !o)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="lg:hidden border-t border-line bg-white px-2 py-2 flex flex-col overflow-hidden"
        >
          {authLinks}
        </motion.div>
      )}

      {/* Scroll progress */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-yb-600 via-yb-bright to-yb-glow"
        style={{ scaleX: progress }}
      />
    </nav>
  )
}
