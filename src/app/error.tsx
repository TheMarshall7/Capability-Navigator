'use client'
import { useEffect } from 'react'
import { trackError } from '@/lib/track-error'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('[GlobalError]', error); trackError(error, 'page') }, [error])

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
      <div className="text-5xl mb-4">⚠️</div>
      <h2 className="text-2xl font-semibold mb-3" style={{ fontFamily: 'var(--font-display)' }}>
        Something went wrong
      </h2>
      <p className="text-yb-slate mb-6 max-w-sm leading-relaxed">
        Please try again. If it keeps happening, come back a little later.
      </p>
      <div className="flex gap-3">
        <button onClick={reset}
          className="px-6 py-3 bg-yb-600 text-white rounded-xl cursor-pointer border-none font-medium">
          Try again
        </button>
        <a href="/dashboard"
          className="px-6 py-3 border border-yb-line rounded-xl text-yb-ink no-underline font-medium hover:bg-yb-surface transition-colors">
          Go to dashboard
        </a>
      </div>
    </div>
  )
}
