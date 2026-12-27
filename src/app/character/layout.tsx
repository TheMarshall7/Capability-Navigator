import { notFound } from 'next/navigation'
import { PERSONALITY_TYPES_ENABLED } from '@/lib/personality/enabled'

// The character editor is archived with the 16 personality types (see lib/personality/enabled.ts).
export default function Layout({ children }: { children: React.ReactNode }) {
  if (!PERSONALITY_TYPES_ENABLED) notFound()
  return children
}
