import type { Metadata } from 'next'
import { siteUrl } from '@/lib/site'
import { notFound } from 'next/navigation'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

const ARCHIVED_OFF_METADATA: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: 'The 16 personality types and the careers that suit them | Youbility',
  description: 'Meet the 16 Youbility personality characters. See what each four-letter type means at work: strengths, blind spots, how you communicate and the careers that suit how you like to work. Find your type in 10 minutes.',
  alternates: { canonical: '/personalities' },
  openGraph: {
    title: 'The 16 personality types and the careers that suit them',
    description: 'What your four-letter personality type means at work, and careers that suit it.',
    url: '/personalities', siteName: 'Youbility', type: 'website',
  },
  keywords: ['16 personality types', 'personality test for careers', 'career personality test', 'personality types at work', 'INTJ careers', 'INFJ careers', 'what career suits my personality'],
}

export const metadata: Metadata = PERSONALITY_TYPES_ENABLED ? ARCHIVED_OFF_METADATA : {}

export default function Layout({ children }: { children: React.ReactNode }) {
  if (!PERSONALITY_TYPES_ENABLED) notFound() // archived for now, see lib/personality/enabled.ts
  return children
}
