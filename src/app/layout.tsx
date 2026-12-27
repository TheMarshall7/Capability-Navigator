import type { Metadata, Viewport } from 'next'
import { Inter, Nunito, Plus_Jakarta_Sans } from 'next/font/google'
import Nav from '@/components/layout/Nav'
import AuthGuard from '@/components/layout/AuthGuard'
import { Backdrop } from '@/components/motion/Backdrop'
import { InteractionLayer } from '@/components/motion/InteractionLayer'
import { HelpCenter } from '@/components/help/HelpCenter'
import { DailyWelcome } from '@/components/welcome/DailyWelcome'
import { THEME_BOOTSTRAP, allThemesCss } from '@/lib/theme/themes'
import { ErrorWatch } from '@/components/errors/ErrorWatch'
import { ThemeSync } from '@/lib/theme/use-theme'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const nunito = Nunito({ subsets: ['latin'], variable: '--font-logo', display: 'swap', weight: ['800', '900'] })
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-display', display: 'swap', weight: ['500', '600', '700', '800'] })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: 'Youbility: Discover what you’re capable of becoming',
  description: 'Youbility reads what your CV can’t say for itself. Upload your CV, answer a few questions, and get an AI capability profile, career pathways and a step-by-step transition plan.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0B1733',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="electric-blue" suppressHydrationWarning className={`${inter.variable} ${jakarta.variable} ${nunito.variable}`}>
      <head>
        {/* Every colour theme's palette, then apply the person's saved theme before first paint */}
        <style id="yb-themes" dangerouslySetInnerHTML={{ __html: allThemesCss() }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      <body className="min-h-screen font-sans antialiased text-ink">
        <Backdrop />
        <InteractionLayer />
        <AuthGuard />
        <Nav />
        <main>{children}</main>
        <HelpCenter />
        <ThemeSync />
        <ErrorWatch />
        <DailyWelcome />
      </body>
    </html>
  )
}
