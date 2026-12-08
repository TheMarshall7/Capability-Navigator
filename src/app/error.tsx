'use client'
import { useEffect } from 'react'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('[GlobalError]', error) }, [error])

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
      <div className="text-5xl mb-4">⚠️</div>
      <h2 className="text-2xl font-semibold mb-3" style={{ fontFamily: 'var(--font-display)' }}>
        Something went wrong
      </h2>
      <p className="text-[#5B6B85] mb-6 max-w-sm leading-relaxed">
        {error.message || 'An unexpected error occurred. Please try again.'}
      </p>
      <div className="flex gap-3">
        <button onClick={reset}
          className="px-6 py-3 bg-[#0061F9] text-white rounded-xl cursor-pointer border-none font-medium">
          Try again
        </button>
        <a href="/dashboard"
          className="px-6 py-3 border border-[#DCE6F5] rounded-xl text-[#0A2257] no-underline font-medium hover:bg-[#F5F8FD] transition-colors">
          Go to dashboard
        </a>
      </div>
    </div>
  )
}
