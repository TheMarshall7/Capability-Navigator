import type { Metadata } from 'next'
import { jsonLd, siteUrl } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: 'Career personality test: find your type and careers in 10 minutes | Youbility',
  description: 'A 10-minute career test with no typing and no sign-up: your 16-type personality, Big Five, People Style, Enneagram and Interest Code, plus careers worth a closer look. Built for people changing careers.',
  alternates: { canonical: '/assessment/quick' },
  openGraph: {
    title: 'Find your personality type and careers in 10 minutes',
    description: 'Five personality tests in one, all taps, results on screen straight away.',
    url: '/assessment/quick', siteName: 'Youbility', type: 'website',
  },
  keywords: ['career test', 'career quiz', 'career personality test', 'what career suits me', 'career change test', 'personality test', 'career aptitude test UK', 'free career test'],
}

const data = {
  '@context': 'https://schema.org', '@type': 'WebApplication',
  name: 'Youbility quick career assessment',
  url: `${siteUrl()}/assessment/quick`,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Any',
  description: 'A 10-minute, tap-only career and personality assessment: 16-type personality, Big Five, People Style, Enneagram, Interest Code and matching careers.',
  isAccessibleForFree: true,
  inLanguage: 'en-GB',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />
      {children}
    </>
  )
}
