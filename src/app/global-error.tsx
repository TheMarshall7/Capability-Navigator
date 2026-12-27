'use client'
// Last resort, shown if the page frame itself breaks. Styles are inline because the app's
// stylesheet may not have loaded.
import { useEffect } from 'react'
import { trackError } from '@/lib/track-error'

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('[global-error]', error); trackError(error, 'global') }, [error])
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: '80px 24px', color: '#0A2257' }}>
        <h1>Something went wrong</h1>
        <p>Please try again. Your saved work is safe.</p>
        <button onClick={reset} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: '#0061F9', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Try again</button>
      </body>
    </html>
  )
}
