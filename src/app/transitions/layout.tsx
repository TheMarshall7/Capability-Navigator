import type { Metadata } from 'next'
import { siteUrl } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: 'Real career change stories and timelines | Youbility',
  description: 'Anonymised career changes logged by real people: what they moved from and to, how long it took and what happened to their pay.',
  alternates: { canonical: '/transitions' },
  keywords: ['career change stories', 'career change at 30', 'career change at 40', 'how long does a career change take', 'changing careers'],
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
