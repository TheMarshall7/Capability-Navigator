'use client'
import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error) }, [error])
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
      <div className="text-5xl mb-4">⚠️</div>
      <h2 className="text-2xl font-semibold mb-3" style={{ fontFamily: 'var(--font-display)' }}>Something went wrong</h2>
      <p className="text-yb-slate mb-6 max-w-sm leading-relaxed">
        {error.message || 'This page failed to load. Please try again.'}
      </p>
      <div className="flex gap-3">
        <button onClick={reset} className="px-5 py-2.5 bg-yb-600 text-white rounded-xl cursor-pointer border-none font-medium text-sm">Try again</button>
        <Link href="/dashboard" className="px-5 py-2.5 border border-yb-line rounded-xl text-yb-ink no-underline font-medium text-sm hover:bg-yb-surface transition-colors">Dashboard</Link>
      </div>
    </div>
  )
}
